'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { WorkspaceOnboarding } from '@/components/shared/WorkspaceOnboarding.jsx';
import { ScanRunnerCard } from '@/components/shared/ScanRunnerCard.jsx';
import { Card, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { ScanStatusBadge } from '@/components/shared/StatusBadges.jsx';
import { ScanDetectiveIllustration } from '@/components/illustrations/PageProofIllustrations.jsx';
import { formatDateTime } from '@/lib/utils.js';

export default function ScansPage() {
  const { workspace, loading, refreshWorkspace } = useWorkspace();
  const [scans, setScans] = useState([]);

  const loadScans = useCallback(async () => {
    if (!workspace) return;
    const res = await fetch('/api/scans', { cache: 'no-store' });
    const data = await res.json();
    if (res.status === 401) {
      await refreshWorkspace();
      return;
    }
    if (res.ok) setScans(data.scans || []);
  }, [workspace, refreshWorkspace]);

  useEffect(() => {
    if (!workspace) return;
    let active = true;
    (async () => {
      const res = await fetch('/api/scans', { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 401) {
        await refreshWorkspace();
        return;
      }
      if (res.ok && active) setScans(data.scans || []);
    })();
    return () => {
      active = false;
    };
  }, [workspace, refreshWorkspace]);

  return (
    <DashboardShell
      title="Accessibility Scans"
      subtitle="Launch Playwright & Axe jobs (1–3 pages) and verify Stripe meter event emission."
    >
      {loading ? null : !workspace ? (
        <WorkspaceOnboarding />
      ) : (
        <>
          <ScanRunnerCard onScanCompleted={loadScans} />

          <Card>
            <CardHeader>
              <CardTitle>Scan job history ({scans.length})</CardTitle>
            </CardHeader>
            {scans.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                <div className="w-[180px]">
                  <ScanDetectiveIllustration />
                </div>
                <div className="space-y-1">
                  <div className="text-[13.5px] font-semibold text-foreground">
                    No scan jobs executed yet
                  </div>
                  <p className="max-w-sm text-[12px] text-muted-foreground">
                    Submit a public website URL above to inspect DOM accessibility and persist your first report.
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Target URL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Pages (Completed / Failed)</TableHead>
                    <TableHead>Meter events</TableHead>
                    <TableHead>Error</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead className="text-right">Reports</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scans.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium max-w-[240px] truncate">
                        {job.targetUrl}
                      </TableCell>
                      <TableCell>
                        <ScanStatusBadge status={job.status} />
                      </TableCell>
                      <TableCell className="tabular-nums text-[12px]">
                        {job.completedPages} / {job.failedPages} (req {job.requestedPages})
                      </TableCell>
                      <TableCell className="tabular-nums font-medium">
                        {job.billableEventsRecorded}
                      </TableCell>
                      <TableCell className="max-w-[220px] truncate text-[11.5px] text-[#DC4C4C]">
                        {job.errorMessage || '—'}
                      </TableCell>
                      <TableCell className="text-[12px] text-muted-foreground whitespace-nowrap">
                        {formatDateTime(job.startedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/reports?scanJobId=${job.id}`}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </>
      )}
    </DashboardShell>
  );
}
