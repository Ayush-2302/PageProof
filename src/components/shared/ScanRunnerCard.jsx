'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Globe, Play, Loader2, ShieldAlert, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Input, Label } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { BillingStatusBadge, ScanStatusBadge } from '@/components/shared/StatusBadges.jsx';
import {
  ScanSuccessIllustration,
  ScanWarningIllustration,
} from '@/components/illustrations/PageProofIllustrations.jsx';

export function ScanRunnerCard({ defaultUrl = '', onScanCompleted }) {
  const { workspace, refreshWorkspace } = useWorkspace();
  const [url, setUrl] = useState(defaultUrl);
  const [maxPages, setMaxPages] = useState(workspace?.maxPagesPerJob || 1);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const submitKeyRef = useRef(null);

  function resetKey() {
    submitKeyRef.current = null;
  }

  async function handleRunScan(e) {
    e.preventDefault();
    setError(null);

    if (!submitKeyRef.current) {
      submitKeyRef.current =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `scan_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    setRunning(true);
    try {
      const res = await fetch('/api/scans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': submitKeyRef.current,
        },
        body: JSON.stringify({
          url: url.trim(),
          maxPages: Number(maxPages),
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        await refreshWorkspace();
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || 'Scan request failed.');
      }

      setResult(data);
      submitKeyRef.current = null;
      await refreshWorkspace();
      if (onScanCompleted) {
        await onScanCompleted(data);
      }
    } catch (err) {
      setError(err.message);
      submitKeyRef.current = null;
    } finally {
      setRunning(false);
    }
  }

  const isActive = Boolean(workspace?.isActive);
  const jobFailed = result?.scanJob?.status === 'failed';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>Run accessibility scan</CardTitle>
            <CardDescription>
              Playwright renders the public page and runs Axe-core checks. Only completed, persisted reports create a $0.05 Stripe meter event.
            </CardDescription>
          </div>
          <span className="hidden sm:inline-flex items-center rounded border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            $0.05 / completed page
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3.5">
        {!isActive && (
          <Alert variant="warning" className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                Activate your Starter plan via Stripe Checkout before running verified scans.
              </span>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/billing">Go to billing</Link>
            </Button>
          </Alert>
        )}

        {error && <Alert variant="destructive">{error}</Alert>}

        <form onSubmit={handleRunScan} className="grid gap-3 sm:grid-cols-[1fr_140px_auto] items-end">
          <div className="space-y-1">
            <Label htmlFor="scan-url">Public website URL</Label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                id="scan-url"
                type="url"
                required
                placeholder="https://example.com"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  resetKey();
                }}
                className="pl-8"
                disabled={!isActive || running}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="scan-pages">Pages per job</Label>
            <select
              id="scan-pages"
              value={maxPages}
              onChange={(e) => {
                setMaxPages(Number(e.target.value));
                resetKey();
              }}
              disabled={!isActive || running}
              className="flex h-8 w-full rounded-md border border-input bg-white px-2.5 text-[13px] text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <option value={1}>1 page ($0.05)</option>
              <option value={2}>Up to 2 pages</option>
              <option value={3}>Up to 3 pages</option>
            </select>
          </div>

          <Button type="submit" disabled={!isActive || running}>
            {running ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Run scan
              </>
            )}
          </Button>
        </form>

        {running && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-[11.5px] text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            <span>
              Executing pipeline: SSRF &amp; DNS check → Playwright Chromium → Axe-core analysis → MongoDB persistence → Stripe meter event
            </span>
          </div>
        )}

        <p className="text-[11px] text-muted-foreground">
          SSRF protection blocks localhost, private IP ranges, metadata endpoints, and unsafe redirects.
        </p>

        {result && (
          <div className="rounded-md border border-border bg-background p-3 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="w-16 shrink-0 hidden sm:block">
                  {jobFailed ? <ScanWarningIllustration /> : <ScanSuccessIllustration />}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CheckCircle2 className={jobFailed ? 'h-4 w-4 text-[#DC4C4C]' : 'h-4 w-4 text-[#0E9F6E]'} />
                    <span className="text-[12.5px] font-semibold text-foreground">
                      Scan job {result.scanJob?.status}
                    </span>
                    <ScanStatusBadge status={result.scanJob?.status} />
                    {result.deduplicated && (
                      <span className="text-[11px] text-muted-foreground">
                        (Idempotent replay · 0 duplicate events)
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-muted-foreground tabular-nums">
                    {result.scanJob?.completedPages || 0} completed ·{' '}
                    {result.scanJob?.failedPages || 0} failed ·{' '}
                    {result.scanJob?.billableEventsRecorded || 0} meter event(s) emitted
                  </div>
                </div>
              </div>
            </div>

            <div className="divide-y divide-border rounded border border-border bg-white">
              {(result.reports || []).map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12px]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {rep.pageUrl}
                    </div>
                    {rep.status === 'completed' ? (
                      <div className="text-[11px] text-muted-foreground tabular-nums">
                        {rep.summary?.critical || 0} critical ·{' '}
                        {rep.summary?.serious || 0} serious ·{' '}
                        {rep.summary?.moderate || 0} moderate ·{' '}
                        {rep.summary?.minor || 0} minor
                      </div>
                    ) : (
                      <div className="text-[11px] text-[#DC4C4C]">
                        {rep.error?.message || 'Scan failed ($0.00 billed)'}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <BillingStatusBadge status={rep.usageBilling?.status} />
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/reports/${rep.id}`}>
                        Inspect
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
