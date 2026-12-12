'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ExternalLink, Sparkles, Info } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import {
  BillingStatusBadge,
  ImpactBadge,
  ScanStatusBadge,
} from '@/components/shared/StatusBadges.jsx';
import {
  ScanWarningIllustration,
  ViolationExplainerIllustration,
} from '@/components/illustrations/PageProofIllustrations.jsx';
import { formatDateTime } from '@/lib/utils.js';

function computeAutomatedScore(summary) {
  if (!summary) return 100;
  const penalty =
    (summary.critical || 0) * 18 +
    (summary.serious || 0) * 10 +
    (summary.moderate || 0) * 4 +
    (summary.minor || 0) * 1;
  return Math.max(0, 100 - penalty);
}

export default function ReportDetailPage() {
  const { id } = useParams();
  const { workspace, refreshWorkspace } = useWorkspace();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!workspace || !id) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/reports/${id}`, { cache: 'no-store' });
        const data = await res.json();
        if (res.status === 401) {
          await refreshWorkspace();
          return;
        }
        if (!res.ok) throw new Error(data.error || 'Failed to load report.');
        if (active) setReport(data.report);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [workspace, id, refreshWorkspace]);

  let hostLabel = 'Report Detail';
  try {
    if (report?.pageUrl) {
      hostLabel = new URL(report.pageUrl).hostname;
    }
  } catch {
    hostLabel = 'Report Detail';
  }

  const score = report?.status === 'completed' ? computeAutomatedScore(report.summary) : null;

  return (
    <DashboardShell
      title="Accessibility Report"
      breadcrumbs={[
        { label: 'Reports', href: '/reports' },
        { label: hostLabel },
      ]}
      subtitle="Detailed Axe-core evidence, affected selectors, and optional Ollama remediation guidance."
      actions={
        <Button asChild size="sm" variant="outline">
          <Link href="/reports">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to reports
          </Link>
        </Button>
      }
    >
      {loading ? (
        <div className="h-48 rounded-lg border border-border bg-white animate-pulse" />
      ) : error ? (
        <Alert variant="destructive">{error}</Alert>
      ) : !report ? (
        <Alert variant="warning">Report not found.</Alert>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ScanStatusBadge status={report.status} />
                  <BillingStatusBadge status={report.usageBilling?.status} />
                  {report.aiRemediationStatus === 'generated' && (
                    <Badge variant="default">
                      <Sparkles className="h-3 w-3" />
                      Ollama remediation{report.aiModel ? ` · ${report.aiModel}` : ''}
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-[15px] break-all pt-1">
                  {report.finalUrl || report.pageUrl}
                </CardTitle>
                <CardDescription>
                  {report.pageTitle || 'Untitled page'} · Scanned {formatDateTime(report.createdAt)} · {report.durationMs} ms
                </CardDescription>
              </div>
              <div className="text-right space-y-1 text-[11.5px] text-muted-foreground">
                <div>Meter idempotency key</div>
                <code className="inline-block rounded border border-border bg-muted px-2 py-0.5 font-mono text-[11px] text-foreground">
                  {report.meterEventIdempotencyKey}
                </code>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 grid-cols-2 sm:grid-cols-6">
              <div className="rounded-md border border-border bg-background p-2.5">
                <div className="text-[11px] font-medium text-muted-foreground">Axe Health Score</div>
                <div
                  className={`text-[18px] font-semibold tabular-nums ${
                    score === null
                      ? 'text-muted-foreground'
                      : score >= 85
                      ? 'text-[#0E9F6E]'
                      : score >= 60
                      ? 'text-[#D97706]'
                      : 'text-[#DC4C4C]'
                  }`}
                >
                  {score !== null ? `${score}/100` : '—'}
                </div>
              </div>
              <div className="rounded-md border border-red-200 bg-red-50/50 p-2.5">
                <div className="text-[11px] font-medium text-[#B91C1C]">Critical</div>
                <div className="text-[18px] font-semibold tabular-nums text-foreground">
                  {report.summary?.critical ?? 0}
                </div>
              </div>
              <div className="rounded-md border border-amber-200 bg-amber-50/50 p-2.5">
                <div className="text-[11px] font-medium text-[#B45309]">Serious</div>
                <div className="text-[18px] font-semibold tabular-nums text-foreground">
                  {report.summary?.serious ?? 0}
                </div>
              </div>
              <div className="rounded-md border border-indigo-200 bg-indigo-50/50 p-2.5">
                <div className="text-[11px] font-medium text-[#4B40D6]">Moderate</div>
                <div className="text-[18px] font-semibold tabular-nums text-foreground">
                  {report.summary?.moderate ?? 0}
                </div>
              </div>
              <div className="rounded-md border border-border bg-muted/40 p-2.5">
                <div className="text-[11px] font-medium text-muted-foreground">Minor</div>
                <div className="text-[18px] font-semibold tabular-nums text-foreground">
                  {report.summary?.minor ?? 0}
                </div>
              </div>
              <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-2.5">
                <div className="text-[11px] font-medium text-[#0A7A54]">Passed checks</div>
                <div className="text-[18px] font-semibold tabular-nums text-foreground">
                  {report.summary?.passes ?? 0}
                </div>
              </div>
            </CardContent>
          </Card>

          {report.status === 'failed' ? (
            <Card>
              <CardContent className="flex flex-col sm:flex-row items-center gap-4 p-5">
                <div className="w-[150px] shrink-0">
                  <ScanWarningIllustration />
                </div>
                <div className="space-y-1.5">
                  <div className="text-[14px] font-semibold text-[#DC4C4C]">
                    Scan failed ({report.error?.code || 'ERROR'}) — $0.00 billed
                  </div>
                  <p className="text-[12.5px] text-muted-foreground">
                    {report.error?.message}
                  </p>
                  <p className="text-[11.5px] text-muted-foreground">
                    Zero Stripe Billing Meter events were emitted for this failed run.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (report.violations || []).length === 0 ? (
            <Alert variant="success">
              Axe-core detected 0 violations for the tested WCAG 2.0/2.1 A &amp; AA rules on this page.
            </Alert>
          ) : (
            <div className="space-y-3">
              {report.violations.map((v, idx) => (
                <Card key={`${v.ruleId}-${idx}`}>
                  <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <ImpactBadge impact={v.impact} />
                      <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[12px] font-semibold text-foreground">
                        {v.ruleId}
                      </code>
                      <span className="text-[13px] font-medium text-foreground">
                        {v.help}
                      </span>
                    </div>
                    {v.helpUrl && (
                      <a
                        href={v.helpUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-primary hover:underline"
                      >
                        Axe docs
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-[12.5px] text-muted-foreground">{v.description}</p>

                    {v.remediation?.summary && (
                      <div className="rounded-md border border-[#DCD9FF] bg-[#EEF0FF]/45 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {idx === 0 && (
                              <div className="w-10 shrink-0 hidden sm:block">
                                <ViolationExplainerIllustration />
                              </div>
                            )}
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                              <Sparkles className="h-3.5 w-3.5 text-primary" />
                              AI-assisted remediation suggestion
                            </span>
                          </div>
                          {v.remediation.wcagCriteria && (
                            <span className="text-[11px] font-medium text-primary">
                              {v.remediation.wcagCriteria}
                            </span>
                          )}
                        </div>
                        <p className="text-[12.5px] text-foreground">
                          {v.remediation.summary}
                        </p>
                        {v.remediation.steps?.length > 0 && (
                          <ul className="list-disc pl-4 space-y-0.5 text-[12px] text-muted-foreground">
                            {v.remediation.steps.map((step, sIdx) => (
                              <li key={sIdx}>{step}</li>
                            ))}
                          </ul>
                        )}
                        {v.remediation.codeExample && (
                          <pre
                            tabIndex={0}
                            aria-label="Remediation code example"
                            className="overflow-x-auto rounded border border-border bg-white p-2.5 font-mono text-[11.5px] text-foreground"
                          >
                            {v.remediation.codeExample}
                          </pre>
                        )}
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Affected elements &amp; evidence ({v.nodes?.length || 0})
                      </div>
                      {(v.nodes || []).map((node, nIdx) => (
                        <div
                          key={nIdx}
                          className="rounded-md border border-border bg-muted/40 p-2.5 space-y-1.5"
                        >
                          <div className="font-mono text-[11.5px] text-foreground break-all">
                            <span className="text-muted-foreground">Selector: </span>
                            {node.target?.join(', ') || '—'}
                          </div>
                          {node.html && (
                            <pre
                              tabIndex={0}
                              aria-label="Affected element HTML evidence"
                              className="overflow-x-auto rounded border border-border bg-white p-2 font-mono text-[11px] text-foreground"
                            >
                              {node.html}
                            </pre>
                          )}
                          {node.failureSummary && (
                            <div className="text-[11.5px] text-muted-foreground whitespace-pre-line">
                              {node.failureSummary}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Alert variant="default" className="flex items-start gap-2 text-[11.5px] text-muted-foreground">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {report.disclaimer ||
                'Automated accessibility checks detect technical patterns and do not constitute legal accessibility compliance certification.'}
            </span>
          </Alert>
        </div>
      )}
    </DashboardShell>
  );
}
