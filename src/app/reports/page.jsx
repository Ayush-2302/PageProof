'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { WorkspaceOnboarding } from '@/components/shared/WorkspaceOnboarding.jsx';
import { Card, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { BillingStatusBadge, ScanStatusBadge } from '@/components/shared/StatusBadges.jsx';
import { ReportClipboardIllustration } from '@/components/illustrations/PageProofIllustrations.jsx';
import { formatDateTime } from '@/lib/utils.js';

const PAGE_SIZE = 10;

function computeAutomatedScore(summary) {
  if (!summary) return null;
  const penalty =
    (summary.critical || 0) * 18 +
    (summary.serious || 0) * 10 +
    (summary.moderate || 0) * 4 +
    (summary.minor || 0) * 1;
  return Math.max(0, 100 - penalty);
}

function ReportsContent() {
  const { workspace, loading, refreshWorkspace } = useWorkspace();
  const searchParams = useSearchParams();
  const scanJobId = searchParams.get('scanJobId');
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!workspace) return;
    let active = true;
    (async () => {
      const qs = new URLSearchParams();
      if (scanJobId) qs.set('scanJobId', scanJobId);
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      const res = await fetch(`/api/reports?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 401) {
        await refreshWorkspace();
        return;
      }
      if (res.ok && active) {
        setReports(data.reports || []);
        setPage(1);
      }
    })();
    return () => {
      active = false;
    };
  }, [workspace, scanJobId, statusFilter, refreshWorkspace]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        (r.pageUrl || '').toLowerCase().includes(q) ||
        (r.pageTitle || '').toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (loading) return null;
  if (!workspace) return <WorkspaceOnboarding />;

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <CardTitle>Persisted accessibility reports ({filtered.length})</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-48 sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by URL or title..."
              className="h-7 pl-8 text-[12px]"
              aria-label="Filter reports"
            />
          </div>
          <div className="flex items-center gap-1">
            {['all', 'completed', 'failed'].map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                variant={statusFilter === status ? 'default' : 'outline'}
                onClick={() => setStatusFilter(status)}
                className="capitalize"
              >
                {status}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      {paged.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <div className="w-[180px]">
            <ReportClipboardIllustration />
          </div>
          <div className="space-y-1">
            <div className="text-[13.5px] font-semibold text-foreground">
              No reports match this view
            </div>
            <p className="max-w-sm text-[12px] text-muted-foreground">
              Completed and failed scans are stored here with full DOM evidence and deterministic billing records.
            </p>
          </div>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page URL</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Axe Score</TableHead>
                <TableHead>Critical</TableHead>
                <TableHead>Serious</TableHead>
                <TableHead>Moderate</TableHead>
                <TableHead>Minor</TableHead>
                <TableHead>Billing</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((rep) => {
                const score =
                  rep.status === 'completed' ? computeAutomatedScore(rep.summary) : null;
                return (
                  <TableRow key={rep.id}>
                    <TableCell className="max-w-[230px]">
                      <div className="truncate font-medium text-foreground">
                        {rep.pageUrl}
                      </div>
                      {rep.pageTitle && (
                        <div className="truncate text-[11px] text-muted-foreground">
                          {rep.pageTitle}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <ScanStatusBadge status={rep.status} />
                    </TableCell>
                    <TableCell className="tabular-nums font-semibold">
                      {score !== null ? (
                        <span
                          className={
                            score >= 85
                              ? 'text-[#0E9F6E]'
                              : score >= 60
                              ? 'text-[#D97706]'
                              : 'text-[#DC4C4C]'
                          }
                        >
                          {score}/100
                        </span>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums font-medium text-[#DC4C4C]">
                      {rep.summary?.critical ?? 0}
                    </TableCell>
                    <TableCell className="tabular-nums font-medium text-[#D97706]">
                      {rep.summary?.serious ?? 0}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {rep.summary?.moderate ?? 0}
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {rep.summary?.minor ?? 0}
                    </TableCell>
                    <TableCell>
                      <BillingStatusBadge status={rep.usageBilling?.status} />
                    </TableCell>
                    <TableCell className="text-[12px] text-muted-foreground whitespace-nowrap">
                      {formatDateTime(rep.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/reports/${rep.id}`}>Inspect</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[12px] text-muted-foreground">
              <span className="tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}

export default function ReportsPage() {
  return (
    <DashboardShell
      title="Reports"
      subtitle="Evidence-based accessibility findings persisted in MongoDB."
    >
      <Suspense fallback={<div className="h-40 rounded-lg border border-border bg-white animate-pulse" />}>
        <ReportsContent />
      </Suspense>
    </DashboardShell>
  );
}
