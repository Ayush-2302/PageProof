'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Lock,
  Mail,
  Receipt,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import {
  ChecklistCharacterIllustration,
  InspectorMagnifierIllustration,
  PageProofLogo,
  ScanSuccessIllustration,
  ViolationExplainerIllustration,
} from '@/components/illustrations/PageProofIllustrations.jsx';

const FAQS = [
  {
    q: 'When am I billed the $0.05 per-page fee?',
    a: 'Only after Playwright completes the page audit, Axe returns valid results, and the full Report document is persisted in MongoDB. Timeouts, HTTP 4xx/5xx pages, and SSRF rejections emit zero Stripe meter events.',
  },
  {
    q: 'What happens if a scan request is retried or double-clicked?',
    a: 'Every scan submission carries a deterministic idempotency key and every completed page maps to a unique meter event identifier (pp_scan_<jobId>_<pageIndex>). Retries never create duplicate usage charges.',
  },
  {
    q: 'Is Ollama AI remediation required for scanning?',
    a: 'No. Ollama remediation is optional and non-blocking. If Ollama is unreachable or disabled in Settings, Axe findings and evidence still persist and generate reports normally.',
  },
  {
    q: 'Does PageProof certify legal WCAG or ADA compliance?',
    a: 'No. Automated Playwright and Axe checks detect technical accessibility issues with DOM evidence, but do not constitute legal accessibility certification.',
  },
];

export function PublicHomepage() {
  const { workspace, signInWorkspace } = useWorkspace();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleQuickStart(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWorkspace({ email });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCFCFE] text-[#384152]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E9EAF1] bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <PageProofLogo className="h-7 w-7" />
            <span className="text-[15px] font-semibold tracking-tight text-[#384152]">
              PageProof
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#5C6577]">
            <a href="#product" className="hover:text-[#384152] transition-colors">
              Product
            </a>
            <a href="#how-it-works" className="hover:text-[#384152] transition-colors">
              How it works
            </a>
            <a href="#verified-billing" className="hover:text-[#384152] transition-colors">
              Verified billing
            </a>
            <a href="#pricing" className="hover:text-[#384152] transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[#384152] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {workspace ? (
              <Button asChild size="sm">
                <Link href="/">
                  Open workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <a href="#get-started">Sign in</a>
                </Button>
                <Button asChild size="sm">
                  <a href="#get-started">
                    Start scanning
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Hero Section (Asymmetric Stripe Payments composition) */}
      <section className="border-b border-[#E9EAF1] bg-[#F6F7FC]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DFDBFE] bg-[#F0EEFF] px-3 py-1 text-[11.5px] font-medium text-[#384152]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8B83F6]" />
              Verified Usage Billing · Stripe Billing Meters
            </div>

            <h1 className="text-[28px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#384152] sm:text-[36px]">
              Accessibility audits you only pay for when reports succeed.
            </h1>

            <p className="max-w-xl text-[14.5px] leading-6 text-[#5C6577]">
              PageProof runs real Playwright and Axe checks across client websites, stores evidence-backed violation reports in MongoDB, and emits a Stripe meter event only after persistence succeeds.
            </p>

            {error && (
              <Alert variant="destructive" className="max-w-md">
                {error}
              </Alert>
            )}

            {workspace ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/">
                    Go to workspace ({workspace.email})
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ) : (
              <form
                id="get-started"
                onSubmit={handleQuickStart}
                className="flex max-w-md flex-col gap-2 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#5C6577]" />
                  <Input
                    type="email"
                    required
                    placeholder="team@youragency.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 bg-white pl-9 text-[13px]"
                    aria-label="Workspace email address"
                  />
                </div>
                <Button type="submit" size="lg" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Start with email
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              </form>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[12px] text-[#5C6577]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                $5/mo base + $0.05/page
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                $0.00 for failed scans
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                SSRF-hardened scanner
              </span>
            </div>
          </div>

          {/* 2. Product UI Preview alongside Hero */}
          <div id="product" className="lg:col-span-6 min-w-0">
            <div className="rounded-lg border border-[#E9EAF1] bg-white shadow-[0_1px_3px_rgba(56,65,82,0.04)] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E9EAF1] bg-[#FCFCFE] px-4 py-2.5">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#384152]">
                  <ScanSearch className="h-3.5 w-3.5 text-[#8B83F6]" />
                  <span>Scan Report · acme-saas.io</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-[#C2E8D2] bg-[#DFF4E8] px-2 py-0.5 text-[11px] font-medium text-[#1F5E3B]">
                  <CheckCircle2 className="h-3 w-3" />
                  1 Meter Event · $0.05
                </span>
              </div>

              <div className="p-4 space-y-3.5">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-md border border-[#F4CECE] bg-[#FCE8E8] px-2 py-2">
                    <div className="text-[10.5px] font-medium text-[#8F2D2D]">Critical</div>
                    <div className="text-[16px] font-semibold tabular-nums text-[#384152]">1</div>
                  </div>
                  <div className="rounded-md border border-[#F2DFB6] bg-[#FFF3D9] px-2 py-2">
                    <div className="text-[10.5px] font-medium text-[#7A4E0B]">Serious</div>
                    <div className="text-[16px] font-semibold tabular-nums text-[#384152]">3</div>
                  </div>
                  <div className="rounded-md border border-[#DFDBFE] bg-[#F0EEFF] px-2 py-2">
                    <div className="text-[10.5px] font-medium text-[#384152]">Moderate</div>
                    <div className="text-[16px] font-semibold tabular-nums text-[#384152]">4</div>
                  </div>
                  <div className="rounded-md border border-[#C2E8D2] bg-[#DFF4E8] px-2 py-2">
                    <div className="text-[10.5px] font-medium text-[#1F5E3B]">Passed</div>
                    <div className="text-[16px] font-semibold tabular-nums text-[#384152]">42</div>
                  </div>
                </div>

                <div className="rounded-md border border-[#E9EAF1] bg-[#F6F7FC] p-3 space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-[#F4CECE] bg-[#FCE8E8] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#8F2D2D]">
                        Critical
                      </span>
                      <code className="font-mono text-[11.5px] font-semibold text-[#384152]">
                        button-name
                      </code>
                    </div>
                    <span className="font-mono text-[11px] text-[#5C6577]">
                      WCAG 4.1.2
                    </span>
                  </div>
                  <div className="rounded border border-[#E9EAF1] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#5C6577]">
                    Selector: header &gt; button.nav-toggle
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#5C6577]">
                    <span>Idempotency key:</span>
                    <code className="font-mono text-[#384152]">pp_scan_67a9f_0</code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How PageProof Works */}
      <section id="how-it-works" className="border-b border-[#E9EAF1] bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
              How PageProof works
            </div>
            <h2 className="text-[21px] font-semibold tracking-tight text-[#384152]">
              Three deterministic steps from URL to verified invoice line item.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="min-w-0 rounded-lg border border-[#E9EAF1] bg-[#FCFCFE] p-5 space-y-4">
              <div className="max-w-[175px]">
                <ChecklistCharacterIllustration />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
                  Step 01 · Activate
                </div>
                <h3 className="text-[14.5px] font-semibold text-[#384152]">
                  Subscribe via Stripe Checkout
                </h3>
                <p className="text-[12.5px] text-[#5C6577]">
                  Enter your workspace email and complete the Starter Plan checkout. Signed Stripe webhooks activate scanning access.
                </p>
              </div>
            </div>

            <div className="min-w-0 rounded-lg border border-[#E9EAF1] bg-[#FCFCFE] p-5 space-y-4">
              <div className="max-w-[175px]">
                <InspectorMagnifierIllustration />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
                  Step 02 · Audit &amp; Persist
                </div>
                <h3 className="text-[14.5px] font-semibold text-[#384152]">
                  Playwright + Axe checks
                </h3>
                <p className="text-[12.5px] text-[#5C6577]">
                  Headless Chromium validates redirects against SSRF, runs Axe-core WCAG checks, and persists full DOM evidence in MongoDB.
                </p>
              </div>
            </div>

            <div className="min-w-0 rounded-lg border border-[#E9EAF1] bg-[#FCFCFE] p-5 space-y-4">
              <div className="max-w-[175px]">
                <ScanSuccessIllustration />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
                  Step 03 · Meter &amp; Explain
                </div>
                <h3 className="text-[14.5px] font-semibold text-[#384152]">
                  1 verified meter event emitted
                </h3>
                <p className="text-[12.5px] text-[#5C6577]">
                  Only after MongoDB confirms persistence does PageProof emit one idempotent Stripe Billing Meter event ($0.05).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 & 5. Accessibility Detection + Ollama AI Remediation */}
      <section className="border-b border-[#E9EAF1] bg-[#F6F7FC] py-14">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div className="min-w-0 space-y-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
              Evidence &amp; AI Remediation
            </div>
            <h2 className="text-[21px] font-semibold tracking-tight text-[#384152]">
              Actionable DOM evidence paired with optional Ollama code fixes.
            </h2>
            <p className="text-[13.5px] leading-6 text-[#5C6577]">
              Every finding captures the exact Axe rule ID, severity impact, CSS selector path, and raw HTML snippet. When Ollama is enabled, PageProof appends structured remediation steps and code examples without ever blocking a scan.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E9EAF1] bg-white p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#384152]">
                  <Code2 className="h-4 w-4 text-[#8B83F6]" />
                  Exact selectors &amp; HTML
                </div>
                <p className="text-[12px] text-[#5C6577]">
                  Pinpoints offending elements across WCAG 2.0/2.1 A &amp; AA rules.
                </p>
              </div>
              <div className="rounded-lg border border-[#E9EAF1] bg-white p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#384152]">
                  <Sparkles className="h-4 w-4 text-[#8B83F6]" />
                  Optional Ollama fixes
                </div>
                <p className="text-[12px] text-[#5C6577]">
                  Generates drop-in HTML/ARIA fixes using your configured Ollama model.
                </p>
              </div>
              <div className="rounded-lg border border-[#E9EAF1] bg-white p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#384152]">
                  <Lock className="h-4 w-4 text-[#1F5E3B]" />
                  SSRF redirect guard
                </div>
                <p className="text-[12px] text-[#5C6577]">
                  Blocks localhost, RFC1918, metadata IPs, and unsafe redirects in-flight.
                </p>
              </div>
              <div className="rounded-lg border border-[#E9EAF1] bg-white p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#384152]">
                  <ShieldCheck className="h-4 w-4 text-[#1F5E3B]" />
                  Up to 3 pages per job
                </div>
                <p className="text-[12px] text-[#5C6577]">
                  Audit a single landing page or follow same-origin links up to 3 pages.
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-[#E9EAF1] bg-white p-5 space-y-4">
            <div className="max-w-[200px]">
              <ViolationExplainerIllustration />
            </div>
            <div className="rounded-md border border-[#E9EAF1] bg-[#FCFCFE] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[#384152]">
                  Ollama Remediation · image-alt
                </span>
                <span className="rounded border border-[#DFDBFE] bg-[#F0EEFF] px-1.5 py-0.5 text-[11px] font-medium text-[#384152]">
                  WCAG 1.1.1
                </span>
              </div>
              <p className="text-[12px] text-[#5C6577]">
                Add descriptive alternative text so screen readers convey image purpose.
              </p>
              <pre
                tabIndex={0}
                aria-label="Example accessible image markup"
                className="overflow-x-auto rounded border border-[#E9EAF1] bg-white p-2.5 font-mono text-[11.5px] text-[#384152]"
              >
                {`<img src="/hero.png" alt="Agency accessibility dashboard preview" />`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* 6 & 7. Verified Usage Billing & Pricing */}
      <section id="verified-billing" className="border-b border-[#E9EAF1] bg-white py-14">
        <div id="pricing" className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
                Verified Usage Billing
              </div>
              <h2 className="text-[21px] font-semibold tracking-tight text-[#384152]">
                Simple, transparent metering with zero charge for failures.
              </h2>
              <p className="text-[13.5px] leading-6 text-[#5C6577]">
                Unlike legacy crawlers that charge upfront credits regardless of timeouts or crashes, PageProof ties every Stripe Billing Meter event directly to a persisted report record.
              </p>

              <div className="overflow-x-auto rounded-lg border border-[#E9EAF1]">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="border-b border-[#E9EAF1] bg-[#F6F7FC] text-[11px] uppercase tracking-wider text-[#5C6577]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Outcome</th>
                      <th className="px-4 py-2.5 font-semibold">Report Saved</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Stripe Meter Charge</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9EAF1]">
                    <tr>
                      <td className="px-4 py-2.5 font-medium text-[#384152]">Completed page scan</td>
                      <td className="px-4 py-2.5 text-[#1F5E3B]">Persisted in MongoDB</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-[#384152]">
                        $0.05 (1 event)
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium text-[#384152]">Timeout / HTTP 500 / SSRF block</td>
                      <td className="px-4 py-2.5 text-[#8F2D2D]">Marked failed</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#1F5E3B]">
                        $0.00 (0 events)
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium text-[#384152]">Duplicate retry (same key)</td>
                      <td className="px-4 py-2.5 text-[#5C6577]">Reuses original report</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#1F5E3B]">
                        $0.00 (deduplicated)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0 rounded-lg border border-[#E9EAF1] bg-[#FCFCFE] p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center rounded border border-[#DFDBFE] bg-[#F0EEFF] px-2 py-0.5 text-[11px] font-semibold text-[#384152]">
                    Starter Plan
                  </span>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-[28px] font-semibold tracking-tight tabular-nums text-[#384152]">
                      $5.00
                    </span>
                    <span className="text-[13px] text-[#5C6577]">/ month</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-[#5C6577]">
                    Plus <strong className="text-[#384152] tabular-nums">$0.05</strong> per completed page scan
                  </p>
                </div>
                <Receipt className="h-5 w-5 text-[#8B83F6]" />
              </div>

              <ul className="space-y-2 border-t border-[#E9EAF1] pt-4 text-[12.5px] text-[#5C6577]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                  Stripe-hosted Sandbox Checkout &amp; verified webhooks
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                  Full Playwright + Axe WCAG 2.0/2.1 A &amp; AA evidence
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                  Optional Ollama AI remediation suggestions
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#1F5E3B]" />
                  Deterministic idempotent billing ledger
                </li>
              </ul>

              <Button asChild className="w-full" size="lg">
                <a href="#get-started">
                  Enter workspace email to subscribe
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="border-b border-[#E9EAF1] bg-[#F6F7FC] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6577]">
              FAQ
            </div>
            <h2 className="text-[21px] font-semibold tracking-tight text-[#384152]">
              Common questions
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-lg border border-[#E9EAF1] bg-white p-4 space-y-1.5"
              >
                <h3 className="text-[13.5px] font-semibold text-[#384152]">{item.q}</h3>
                <p className="text-[12.5px] leading-5 text-[#5C6577]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Final CTA & Footer */}
      <footer className="bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <PageProofLogo className="h-5 w-5" />
              <span className="text-[14px] font-semibold text-[#384152]">PageProof</span>
            </div>
            <p className="text-[12px] text-[#5C6577]">
              Automated accessibility checks detect technical patterns and do not constitute legal accessibility certification.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild size="sm">
              <a href="#get-started">
                Launch PageProof
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
