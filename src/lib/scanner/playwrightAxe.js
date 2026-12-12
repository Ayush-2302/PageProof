import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {
  SsrfValidationError,
  validateSafePublicUrl,
} from '@/lib/security/ssrf.js';

const DEFAULT_TIMEOUT_MS = Number(process.env.SCAN_TIMEOUT_MS || 30000);

function normalizeAxeViolations(violations = []) {
  const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  const normalized = [];

  for (const v of violations) {
    const impact = ['critical', 'serious', 'moderate', 'minor'].includes(v.impact)
      ? v.impact
      : 'minor';
    counts[impact] += 1;

    normalized.push({
      ruleId: v.id,
      impact,
      description: v.description || '',
      help: v.help || '',
      helpUrl: v.helpUrl || '',
      tags: Array.isArray(v.tags) ? v.tags.slice(0, 12) : [],
      nodes: (v.nodes || []).slice(0, 10).map((node) => ({
        target: Array.isArray(node.target)
          ? node.target.map((t) => (Array.isArray(t) ? t.join(' >> ') : String(t)))
          : [],
        html: String(node.html || '').slice(0, 600),
        failureSummary: String(node.failureSummary || '').slice(0, 600),
      })),
      remediation: {
        summary: null,
        steps: [],
        codeExample: null,
        wcagCriteria: null,
      },
    });
  }

  return {
    summary: {
      ...counts,
      totalViolations: normalized.length,
    },
    violations: normalized,
  };
}

function classifyScanError(err) {
  if (err instanceof SsrfValidationError || err?.code === 'SSRF_BLOCKED') {
    return {
      code: err.code || 'SSRF_BLOCKED',
      message: err.message,
    };
  }
  const msg = String(err?.message || 'Unknown scanner error');
  if (/timeout/i.test(msg)) {
    return {
      code: 'SCAN_TIMEOUT',
      message: 'The website took too long to load and exceeded the scan timeout.',
    };
  }
  if (/ERR_NAME_NOT_RESOLVED/i.test(msg)) {
    return {
      code: 'DNS_RESOLUTION_FAILED',
      message: 'Could not resolve the website domain name.',
    };
  }
  if (/ERR_CONNECTION_REFUSED|ERR_CONNECTION_RESET|ERR_ABORTED|ERR_ACCESS_DENIED/i.test(msg)) {
    return {
      code: 'CONNECTION_BLOCKED',
      message: `Connection failed or was blocked by SSRF policy (${msg}).`,
    };
  }
  return {
    code: 'SCAN_FAILED',
    message: msg,
  };
}

async function discoverSameOriginLinks(page, baseOrigin, maxLinks) {
  if (maxLinks <= 0) return [];
  try {
    const hrefs = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href]'));
      return anchors.map((a) => a.href).slice(0, 60);
    });

    const seen = new Set();
    const candidates = [];
    for (const raw of hrefs) {
      if (candidates.length >= maxLinks) break;
      try {
        const u = new URL(raw);
        if (u.origin !== baseOrigin) continue;
        if (u.protocol !== 'http:' && u.protocol !== 'https:') continue;
        u.hash = '';
        const clean = u.toString();
        if (/\.(pdf|png|jpe?g|gif|svg|webp|zip|mp4|mp3|xml|json)$/i.test(u.pathname)) {
          continue;
        }
        if (!seen.has(clean)) {
          seen.add(clean);
          candidates.push(clean);
        }
      } catch {
        // Ignore malformed links on the scanned page
      }
    }
    return candidates;
  } catch {
    return [];
  }
}

async function scanSinglePage({ context, url, pageIndex, timeoutMs, lookupFn }) {
  const startedAt = Date.now();
  const page = await context.newPage();
  let navigationSecurityError = null;
  const validatedHostCache = new Map();

  try {
    await page.route('**/*', async (route) => {
      const req = route.request();
      const reqUrl = req.url();

      if (reqUrl.startsWith('data:') || reqUrl.startsWith('blob:') || reqUrl === 'about:blank') {
        if (req.isNavigationRequest()) {
          navigationSecurityError = new SsrfValidationError(
            'Navigation to non-HTTP schemes is not permitted.',
            'INVALID_REDIRECT_SCHEME'
          );
          return route.abort('accessdenied');
        }
        return route.continue();
      }

      try {
        const parsed = new URL(reqUrl);
        const cacheKey = `${parsed.protocol}//${parsed.host}`;
        if (!validatedHostCache.has(cacheKey)) {
          await validateSafePublicUrl(reqUrl, { lookupFn });
          validatedHostCache.set(cacheKey, true);
        }
        return route.continue();
      } catch (err) {
        if (req.isNavigationRequest()) {
          navigationSecurityError =
            err instanceof SsrfValidationError
              ? err
              : new SsrfValidationError(
                  `Blocked unsafe redirect or target URL: ${err?.message || reqUrl}`,
                  'SSRF_REDIRECT_BLOCKED'
                );
        }
        return route.abort('accessdenied');
      }
    });

    const response = await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: timeoutMs,
    });

    if (navigationSecurityError) {
      throw navigationSecurityError;
    }

    // Give SPAs/client scripts a brief window to settle without hanging on long-polling
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});

    const finalUrl = page.url();
    await validateSafePublicUrl(finalUrl, { lookupFn });

    if (response && response.status() >= 400) {
      return {
        pageIndex,
        pageUrl: url,
        finalUrl,
        pageTitle: await page.title().catch(() => ''),
        status: 'failed',
        durationMs: Date.now() - startedAt,
        summary: {
          critical: 0,
          serious: 0,
          moderate: 0,
          minor: 0,
          totalViolations: 0,
          passes: 0,
          incomplete: 0,
        },
        violations: [],
        error: {
          code: `HTTP_${response.status()}`,
          message: `Target URL returned HTTP ${response.status()} ${response.statusText() || ''}`.trim(),
        },
      };
    }

    const pageTitle = await page.title().catch(() => '');
    const axeResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();

    const { summary, violations } = normalizeAxeViolations(axeResults.violations);

    return {
      pageIndex,
      pageUrl: url,
      finalUrl,
      pageTitle,
      status: 'completed',
      durationMs: Date.now() - startedAt,
      summary: {
        ...summary,
        passes: (axeResults.passes || []).length,
        incomplete: (axeResults.incomplete || []).length,
      },
      violations,
      error: null,
      _discoveredLinksPage: page, // caller extracts links before closing if needed
    };
  } catch (err) {
    const finalErr = navigationSecurityError || err;
    return {
      pageIndex,
      pageUrl: url,
      finalUrl: null,
      pageTitle: '',
      status: 'failed',
      durationMs: Date.now() - startedAt,
      summary: {
        critical: 0,
        serious: 0,
        moderate: 0,
        minor: 0,
        totalViolations: 0,
        passes: 0,
        incomplete: 0,
      },
      violations: [],
      error: classifyScanError(finalErr),
    };
  }
}

export async function scanUrlWithPlaywrightAxe({
  url,
  maxPages = 1,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  lookupFn = undefined,
}) {
  const safeMaxPages = Math.min(Math.max(Number(maxPages) || 1, 1), 3);

  // Pre-flight SSRF & DNS validation
  const validated = await validateSafePublicUrl(url, { lookupFn });

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  const context = await browser.newContext({
    userAgent:
      'PageProofBot/1.0 (+https://pageproof.dev; Accessibility Scanner)',
    viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: false,
  });

  const pageResults = [];

  try {
    const firstResult = await scanSinglePage({
      context,
      url: validated.url,
      pageIndex: 0,
      timeoutMs,
      lookupFn,
    });

    const firstPageHandle = firstResult._discoveredLinksPage;
    delete firstResult._discoveredLinksPage;
    pageResults.push(firstResult);

    if (
      safeMaxPages > 1 &&
      firstResult.status === 'completed' &&
      firstPageHandle
    ) {
      const origin = new URL(firstResult.finalUrl || validated.url).origin;
      const discovered = await discoverSameOriginLinks(
        firstPageHandle,
        origin,
        safeMaxPages - 1 + 3
      );
      await firstPageHandle.close().catch(() => {});

      const seenUrls = new Set([validated.url, firstResult.finalUrl]);
      const extraTargets = [];
      for (const candidate of discovered) {
        if (extraTargets.length >= safeMaxPages - 1) break;
        if (seenUrls.has(candidate)) continue;
        try {
          await validateSafePublicUrl(candidate, { lookupFn });
          seenUrls.add(candidate);
          extraTargets.push(candidate);
        } catch {
          // Skip unsafe or unresolvable discovered links
        }
      }

      for (let i = 0; i < extraTargets.length; i += 1) {
        const res = await scanSinglePage({
          context,
          url: extraTargets[i],
          pageIndex: i + 1,
          timeoutMs,
          lookupFn,
        });
        if (res._discoveredLinksPage) {
          await res._discoveredLinksPage.close().catch(() => {});
          delete res._discoveredLinksPage;
        }
        pageResults.push(res);
      }
    } else if (firstPageHandle) {
      await firstPageHandle.close().catch(() => {});
    }

    return pageResults;
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}
