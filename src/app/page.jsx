'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { PublicHomepage } from '@/components/marketing/PublicHomepage.jsx';
import { WorkspaceOnboarding } from '@/components/shared/WorkspaceOnboarding.jsx';
import { ScanRunnerCard } from '@/components/shared/ScanRunnerCard.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { BillingStatusBadge, ScanStatusBadge } from '@/components/shared/StatusBadges.jsx';
import { formatDateTime, formatUsdFromCents } from '@/lib/utils.js';

export default function OverviewPage() {
  const { workspace, stats, loading } = useWorkspace();
  const [recentReports, setRecentReports] = useState([]);

  const loadRecentReports = useCallback(async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/reports', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        setRecentReports((data.reports || []).slice(0, 6));
      }
    } catch {
      // Ignore transient UI fetch errors
    }
  }, [workspace]);

  useEffect(() => {
    if (!workspace) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/reports', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && active) {
          setRecentReports((data.reports || []).slice(0, 6));
        }
      } catch {
        // Ignore transient UI fetch errors
      }
    })();
    return () => {
      active = false;
    };
  }, [workspace]);

  // Show Stripe Payments-inspired public marketing homepage when signed out
  if (!loading && !workspace) {
    return <PublicHomepage />;
  }

  const issueTotals = stats?.issueTotals || { critical: 0, serious: 0, moderate: 0, minor: 0 };
  const totalIssues =
    issueTotals.critical + issueTotals.serious + issueTotals.moderate + issueTotals.minor;

  return (
    <DashboardShell
      title="Overview"
      subtitle="Verified usage accessibility scanning for agencies and SaaS teams."
      actions={
        workspace && !workspace.isActive ? (
          <Button asChild size="sm">
            <Link href="/billing">Complete Stripe Checkout</Link>
          </Button>
        ) : workspace ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/billing">View usage &amp; billing</Link>
          </Button>
        ) : null
      }
    >
      {loading ? (
        <div className="h-24 rounded-lg border border-border bg-white animate-pulse" />
      ) : !workspace.isActive ? (
        <WorkspaceOnboarding />
      ) : (
        <>
          {/* Unified Stripe-style KPI strip (single bordered container, tabular numerals) */}
          <Card>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
              <div className="p-4 space-y-1">
                <div className="text-[11.5px] font-medium text-muted-foreground">
                  Completed pages
                </div>
                <div className="text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
                  {stats?.completedReports ?? 0}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Persisted in MongoDB
                </div>
              </div>

              <div className="p-4 space-y-1">
                <div className="text-[11.5px] font-medium text-muted-foreground">
                  Verified meter events
                </div>
                <div className="text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
                  {stats?.recordedUsageEvents ?? 0}
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  {formatUsdFromCents(stats?.usageAmountCents ?? 0)} metered usage
                </div>
              </div>

              <div className="p-4 space-y-1">
                <div className="text-[11.5px] font-medium text-muted-foreground">
                  Failed scans (unbilled)
                </div>
                <div className="text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
                  {stats?.failedReports ?? 0}
                </div>
                <div className="text-[11px] text-[#1F5E3B] font-medium">
                  $0.00 charged for failures
                </div>
              </div>

              <div className="p-4 space-y-1">
                <div className="text-[11.5px] font-medium text-muted-foreground">
                  Estimated cycle total
                </div>
                <div className="text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
                  {formatUsdFromCents(500 + (stats?.usageAmountCents ?? 0))}
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  $5.00 base + {stats?.recordedUsageEvents ?? 0} × $0.05
                </div>
              </div>
            </div>
          </Card>

          {/* Real Severity Distribution Bar (soft pastel palette) */}
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Issue severity distribution (latest 20 completed reports)</CardTitle>
              <span className="text-[12px] text-muted-foreground tabular-nums">
                {totalIssues} total issues
              </span>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-secondary border border-border">
                {totalIssues > 0 && (
                  <>
                    <div
                      style={{ width: `${(issueTotals.critical / totalIssues) * 100}%` }}
                      className="bg-[#F2B8B8]"
                      title={`Critical: ${issueTotals.critical}`}
                    />
                    <div
                      style={{ width: `${(issueTotals.serious / totalIssues) * 100}%` }}
                      className="bg-[#F5D99B]"
                      title={`Serious: ${issueTotals.serious}`}
                    />
                    <div
                      style={{ width: `${(issueTotals.moderate / totalIssues) * 100}%` }}
                      className="bg-[#8B83F6]"
                      title={`Moderate: ${issueTotals.moderate}`}
                    />
                    <div
                      style={{ width: `${(issueTotals.minor / totalIssues) * 100}%` }}
                      className="bg-[#9EE0E0]"
                      title={`Minor: ${issueTotals.minor}`}
                    />
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-muted-foreground tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F2B8B8] border border-[#E59E9E]" />
                  Critical: <strong className="text-foreground">{issueTotals.critical}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F5D99B] border border-[#E5C27A]" />
                  Serious: <strong className="text-foreground">{issueTotals.serious}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8B83F6]" />
                  Moderate: <strong className="text-foreground">{issueTotals.moderate}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#9EE0E0] border border-[#7DCCCC]" />
                  Minor: <strong className="text-foreground">{issueTotals.minor}</strong>
                </span>
              </div>
            </CardContent>
          </Card>

          <ScanRunnerCard onScanCompleted={loadRecentReports} />

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Recent accessibility reports</CardTitle>
              <Button asChild size="sm" variant="ghost">
                <Link href="/reports">
                  All reports
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Page URL</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Issues (C / S / M / Mi)</TableHead>
                  <TableHead>Usage billing</TableHead>
                  <TableHead>Scanned</TableHead>
                  <TableHead className="text-right">Report</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No scans yet. Enter a public website URL above to run your first Playwright &amp; Axe audit.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentReports.map((rep) => (
                    <TableRow key={rep.id}>
                      <TableCell className="font-medium max-w-[260px] truncate">
                        {rep.pageUrl}
                      </TableCell>
                      <TableCell>
                        <ScanStatusBadge status={rep.status} />
                      </TableCell>
                      <TableCell className="tabular-nums text-[12px] text-muted-foreground">
                        {rep.status === 'completed'
                          ? `${rep.summary?.critical || 0} / ${rep.summary?.serious || 0} / ${rep.summary?.moderate || 0} / ${rep.summary?.minor || 0}`
                          : '—'}
                      </TableCell>
                      <TableCell>
                        <BillingStatusBadge status={rep.usageBilling?.status} />
                      </TableCell>
                      <TableCell className="text-[12px] text-muted-foreground whitespace-nowrap">
                        {formatDateTime(rep.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/reports/${rep.id}`}>Open</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </DashboardShell>
  );
}
