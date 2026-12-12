import { Website } from '@/lib/db/models/Website.js';
import { ScanJob } from '@/lib/db/models/ScanJob.js';
import { Report } from '@/lib/db/models/Report.js';
import { validateSafePublicUrl, SsrfValidationError } from '@/lib/security/ssrf.js';
import { scanUrlWithPlaywrightAxe } from '@/lib/scanner/playwrightAxe.js';
import { generateRemediationSuggestions } from '@/lib/ai/ollama.js';
import { recordVerifiedPageUsage } from '@/lib/stripe/billing.js';
import {
  buildMeterEventIdentifier,
  isWorkspaceSubscriptionActive,
} from '@/lib/utils.js';

export class ScanRequestError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST') {
    super(message);
    this.name = 'ScanRequestError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function attachRemediations(violations, byRuleId) {
  if (!byRuleId || typeof byRuleId !== 'object') return violations;
  return violations.map((v) => {
    const suggestion = byRuleId[v.ruleId];
    if (!suggestion) return v;
    return {
      ...v,
      remediation: suggestion,
    };
  });
}

export async function executeVerifiedScanJob({
  workspace,
  rawUrl,
  maxPages = 1,
  requestKey = null,
  scannerFn = scanUrlWithPlaywrightAxe,
  remediationFn = generateRemediationSuggestions,
  usageRecorderFn = recordVerifiedPageUsage,
}) {
  if (!workspace || !workspace._id) {
    throw new ScanRequestError('Workspace session is required.', 401, 'UNAUTHORIZED');
  }

  if (!isWorkspaceSubscriptionActive(workspace)) {
    throw new ScanRequestError(
      'An active Starter subscription is required before running accessibility scans. Please complete Stripe Checkout first.',
      402,
      'SUBSCRIPTION_REQUIRED'
    );
  }

  let validated;
  try {
    validated = await validateSafePublicUrl(rawUrl);
  } catch (err) {
    if (err instanceof SsrfValidationError) {
      throw new ScanRequestError(err.message, 400, err.code);
    }
    throw new ScanRequestError(err?.message || 'Invalid URL.', 400, 'INVALID_URL');
  }

  const safeMaxPages = Math.min(Math.max(Number(maxPages) || 1, 1), 3);

  // Deduplicate repeated requests carrying the same idempotency/requestKey
  if (requestKey) {
    const existingJob = await ScanJob.findOne({
      workspaceId: workspace._id,
      requestKey: String(requestKey),
    }).lean();

    if (existingJob) {
      const existingReports = await Report.find({ scanJobId: existingJob._id })
        .sort({ pageIndex: 1 })
        .lean();
      return {
        scanJob: existingJob,
        reports: existingReports,
        deduplicated: true,
      };
    }
  }

  // Block concurrent duplicate in-flight scans for the exact same URL,
  // while expiring stale locks (> 5 min) left behind by process crashes.
  const runningJob = await ScanJob.findOne({
    workspaceId: workspace._id,
    targetUrl: validated.url,
    status: 'running',
  }).lean();

  if (runningJob) {
    const staleThresholdMs = 5 * 60 * 1000;
    const ageMs = Date.now() - new Date(runningJob.startedAt || runningJob.createdAt || 0).getTime();
    if (ageMs > staleThresholdMs) {
      await ScanJob.updateOne(
        { _id: runningJob._id, status: 'running' },
        {
          $set: {
            status: 'failed',
            errorCode: 'SCAN_INTERRUPTED',
            errorMessage: 'Previous scan did not finish and was marked interrupted.',
            finishedAt: new Date(),
          },
        }
      );
    } else {
      const runningReports = await Report.find({ scanJobId: runningJob._id })
        .sort({ pageIndex: 1 })
        .lean();
      return {
        scanJob: runningJob,
        reports: runningReports,
        deduplicated: true,
      };
    }
  }

  const website = await Website.findOneAndUpdate(
    { workspaceId: workspace._id, url: validated.url },
    {
      $setOnInsert: {
        workspaceId: workspace._id,
        url: validated.url,
        hostname: validated.hostname,
        label: validated.hostname,
      },
      $set: {
        lastStatus: 'running',
      },
    },
    { upsert: true, new: true }
  );

  let scanJob;
  try {
    scanJob = await ScanJob.create({
      workspaceId: workspace._id,
      websiteId: website._id,
      targetUrl: validated.url,
      requestedPages: safeMaxPages,
      ...(requestKey ? { requestKey: String(requestKey) } : {}),
      status: 'running',
      startedAt: new Date(),
    });
  } catch (err) {
    // Handle race condition on unique { workspaceId, requestKey }
    if (err?.code === 11000 && requestKey) {
      const existingJob = await ScanJob.findOne({
        workspaceId: workspace._id,
        requestKey: String(requestKey),
      }).lean();
      if (existingJob) {
        const existingReports = await Report.find({ scanJobId: existingJob._id })
          .sort({ pageIndex: 1 })
          .lean();
        return {
          scanJob: existingJob,
          reports: existingReports,
          deduplicated: true,
        };
      }
    }
    throw err;
  }

  let pageResults = [];
  let topLevelError = null;

  try {
    pageResults = await scannerFn({
      url: validated.url,
      maxPages: safeMaxPages,
    });
  } catch (err) {
    topLevelError = {
      code: err?.code || 'SCAN_ENGINE_ERROR',
      message: err?.message || 'Scanner failed before completing any page.',
    };
  }

  if (topLevelError || !Array.isArray(pageResults) || pageResults.length === 0) {
    const errPayload = topLevelError || {
      code: 'NO_PAGES_SCANNED',
      message: 'Scanner did not return any page results.',
    };

    const failedReport = await Report.create({
      workspaceId: workspace._id,
      websiteId: website._id,
      scanJobId: scanJob._id,
      pageIndex: 0,
      pageUrl: validated.url,
      status: 'failed',
      error: errPayload,
      meterEventIdempotencyKey: buildMeterEventIdentifier(scanJob._id, 0),
      usageBilling: {
        status: 'not_applicable',
        amountCents: 0,
      },
    });

    scanJob.status = 'failed';
    scanJob.failedPages = 1;
    scanJob.completedPages = 0;
    scanJob.billableEventsRecorded = 0;
    scanJob.errorCode = errPayload.code;
    scanJob.errorMessage = errPayload.message;
    scanJob.finishedAt = new Date();
    await scanJob.save();

    await Website.updateOne(
      { _id: website._id },
      {
        $set: {
          lastScanJobId: scanJob._id,
          lastScannedAt: scanJob.finishedAt,
          lastStatus: 'failed',
        },
        $inc: { totalScans: 1 },
      }
    );

    return {
      scanJob: scanJob.toObject(),
      reports: [failedReport.toObject()],
      deduplicated: false,
    };
  }

  const persistedReports = [];
  let completedCount = 0;
  let failedCount = 0;
  let billedCount = 0;

  for (const pageResult of pageResults) {
    const meterEventKey = buildMeterEventIdentifier(
      scanJob._id,
      pageResult.pageIndex
    );

    if (pageResult.status !== 'completed') {
      failedCount += 1;
      const failedDoc = await Report.create({
        workspaceId: workspace._id,
        websiteId: website._id,
        scanJobId: scanJob._id,
        pageIndex: pageResult.pageIndex,
        pageUrl: pageResult.pageUrl || validated.url,
        finalUrl: pageResult.finalUrl || null,
        pageTitle: pageResult.pageTitle || '',
        status: 'failed',
        durationMs: pageResult.durationMs || 0,
        summary: pageResult.summary,
        violations: [],
        error: pageResult.error || {
          code: 'SCAN_FAILED',
          message: 'Page scan did not complete.',
        },
        meterEventIdempotencyKey: meterEventKey,
        usageBilling: {
          status: 'not_applicable',
          amountCents: 0,
        },
      });
      persistedReports.push(failedDoc.toObject());
      continue;
    }

    completedCount += 1;

    // Optional AI remediation (never fails the scan)
    const aiResult = await remediationFn({
      pageUrl: pageResult.finalUrl || pageResult.pageUrl,
      violations: pageResult.violations,
      enabled: workspace.aiRemediationEnabled !== false,
    });

    const enrichedViolations = attachRemediations(
      pageResult.violations,
      aiResult.byRuleId
    );

    // CRITICAL INVARIANT: Persist the completed Report in MongoDB BEFORE emitting Stripe usage.
    const reportDoc = await Report.create({
      workspaceId: workspace._id,
      websiteId: website._id,
      scanJobId: scanJob._id,
      pageIndex: pageResult.pageIndex,
      pageUrl: pageResult.pageUrl,
      finalUrl: pageResult.finalUrl,
      pageTitle: pageResult.pageTitle || '',
      status: 'completed',
      durationMs: pageResult.durationMs || 0,
      summary: pageResult.summary,
      violations: enrichedViolations,
      aiRemediationStatus: aiResult.status,
      aiModel: aiResult.model || null,
      meterEventIdempotencyKey: meterEventKey,
      usageBilling: {
        status: 'pending',
        stripeMeterEventIdentifier: meterEventKey,
        amountCents: 0,
      },
    });

    // Only emit Stripe meter event AFTER Report persistence succeeded
    try {
      const billingRes = await usageRecorderFn({
        report: reportDoc,
        workspace,
      });
      if (billingRes?.recorded) {
        billedCount += 1;
      }
    } catch (err) {
      console.error(
        `[PageProof Billing] Meter event failed for report ${reportDoc._id}:`,
        err?.message || err
      );
    }

    const updatedReport = await Report.findById(reportDoc._id).lean();
    persistedReports.push(updatedReport);
  }

  let finalJobStatus = 'completed';
  if (completedCount === 0) {
    finalJobStatus = 'failed';
  } else if (failedCount > 0) {
    finalJobStatus = 'partial';
  }

  scanJob.status = finalJobStatus;
  scanJob.completedPages = completedCount;
  scanJob.failedPages = failedCount;
  scanJob.billableEventsRecorded = billedCount;
  if (finalJobStatus === 'failed') {
    const firstErr = persistedReports.find((r) => r.error?.message)?.error;
    scanJob.errorCode = firstErr?.code || 'SCAN_FAILED';
    scanJob.errorMessage = firstErr?.message || 'All requested page scans failed.';
  }
  scanJob.finishedAt = new Date();
  await scanJob.save();

  await Website.updateOne(
    { _id: website._id },
    {
      $set: {
        lastScanJobId: scanJob._id,
        lastScannedAt: scanJob.finishedAt,
        lastStatus: finalJobStatus,
      },
      $inc: { totalScans: 1 },
    }
  );

  return {
    scanJob: scanJob.toObject(),
    reports: persistedReports,
    deduplicated: false,
  };
}
