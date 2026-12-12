'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CreditCard, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { WorkspaceOnboarding } from '@/components/shared/WorkspaceOnboarding.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { SubscriptionBadge } from '@/components/shared/StatusBadges.jsx';
import { ChecklistCharacterIllustration } from '@/components/illustrations/PageProofIllustrations.jsx';
import { formatDateTime, formatUsdFromCents } from '@/lib/utils.js';

const LEDGER_PAGE_SIZE = 10;

function BillingContent() {
  const { workspace, loading, refreshWorkspace } = useWorkspace();
  const searchParams = useSearchParams();
  const checkoutState = searchParams.get('checkout');
  const [billing, setBilling] = useState(null);
  const [startingCheckout, setStartingCheckout] = useState(false);
  const [error, setError] = useState(null);
  const [ledgerPage, setLedgerPage] = useState(1);

  const loadBilling = useCallback(async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/billing/usage', { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 401) {
        await refreshWorkspace();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to load billing.');
      setBilling(data);
    } catch (err) {
      setError(err.message);
    }
  }, [workspace, refreshWorkspace]);

  useEffect(() => {
    if (!workspace) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/billing/usage', { cache: 'no-store' });
        const data = await res.json();
        if (res.status === 401) {
          await refreshWorkspace();
          return;
        }
        if (!res.ok) throw new Error(data.error || 'Failed to load billing.');
        if (active) setBilling(data);
      } catch (err) {
        if (active) setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [workspace, refreshWorkspace]);

  // After Stripe Checkout redirect, poll strictly for real webhook activation
  useEffect(() => {
    if (checkoutState !== 'success' || !workspace || workspace.isActive) return;

    let attempts = 0;
    const timer = setInterval(async () => {
      attempts += 1;
      const updated = await refreshWorkspace();
      if (updated?.workspace?.isActive || attempts >= 15) {
        clearInterval(timer);
        await loadBilling();
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [checkoutState, workspace, refreshWorkspace, loadBilling]);

  async function handleCheckout() {
    setError(null);
    setStartingCheckout(true);
    try {
      const res = await fetch('/api/billing/checkout', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to launch Stripe Checkout.');
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setStartingCheckout(false);
    }
  }

  if (loading) return null;
  if (!workspace) return <WorkspaceOnboarding />;

  const summary = billing?.summary;
  const usageEvents = billing?.usageEvents || [];
  const totalLedgerPages = Math.max(1, Math.ceil(usageEvents.length / LEDGER_PAGE_SIZE));
  const currentLedgerPage = Math.min(ledgerPage, totalLedgerPages);
  const pagedEvents = usageEvents.slice(
    (currentLedgerPage - 1) * LEDGER_PAGE_SIZE,
    currentLedgerPage * LEDGER_PAGE_SIZE
  );

  return (
    <div className="space-y-4">
      {error && <Alert variant="destructive">{error}</Alert>}

      {checkoutState === 'success' && !workspace.isActive && (
        <Alert variant="info" className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>
              Checkout completed in Stripe. Waiting for verified Stripe webhook confirmation before activating workspace...
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await refreshWorkspace();
              await loadBilling();
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Check status
          </Button>
        </Alert>
      )}

      {checkoutState === 'success' && workspace.isActive && (
        <Alert variant="success">
          Starter subscription confirmed and activated by Stripe webhook.
        </Alert>
      )}

      {checkoutState === 'canceled' && (
        <Alert variant="warning">
          Stripe Checkout was canceled. Complete payment to activate verified scanning.
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Starter Plan · Current Cycle Breakdown</CardTitle>
              <CardDescription>
                {workspace.currentPeriodStart && workspace.currentPeriodEnd
                  ? `Billing period: ${formatDateTime(workspace.currentPeriodStart)} — ${formatDateTime(workspace.currentPeriodEnd)}`
                  : '$5.00/month base subscription + $0.05 per completed page scan.'}
              </CardDescription>
            </div>
            <SubscriptionBadge status={workspace.subscriptionStatus} />
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Line-item invoice breakdown table */}
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full text-[12.5px]">
                <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Line item</th>
                    <th className="px-3 py-2 text-right font-semibold">Quantity</th>
                    <th className="px-3 py-2 text-right font-semibold">Unit price</th>
                    <th className="px-3 py-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  <tr>
                    <td className="px-3 py-2 font-medium text-foreground">
                      PageProof Starter Subscription (monthly)
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {workspace.isActive ? 1 : 0}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">$5.00</td>
                    <td className="px-3 py-2 text-right tabular-nums font-medium">
                      {formatUsdFromCents(summary?.baseFeeCents ?? 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-foreground">
                      Verified Completed Page Scans
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {summary?.recordedEventsCount ?? 0}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">$0.05</td>
                    <td className="px-3 py-2 text-right tabular-nums font-medium">
                      {formatUsdFromCents(summary?.meteredUsageCents ?? 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-muted-foreground">
                      Failed / Timed-out Scans (unbilled)
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                      {summary?.failedUnbilledCount ?? 0}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">$0.00</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[#1F5E3B] font-medium">
                      $0.00
                    </td>
                  </tr>
                  <tr className="bg-[#F0EEFF] font-semibold">
                    <td colSpan={3} className="px-3 py-2.5 text-foreground">
                      Estimated current cycle total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-foreground text-[14px]">
                      {formatUsdFromCents(summary?.totalEstimatedCents ?? 0)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
              <div className="space-y-0.5 text-muted-foreground">
                <div>
                  Stripe Customer:{' '}
                  <code className="font-mono text-foreground">
                    {workspace.stripeCustomerId || 'Created at checkout'}
                  </code>
                </div>
                <div>
                  Subscription ID:{' '}
                  <code className="font-mono text-foreground">
                    {workspace.stripeSubscriptionId || 'Pending webhook'}
                  </code>
                </div>
              </div>

              {!workspace.isActive && (
                <Button onClick={handleCheckout} disabled={startingCheckout}>
                  {startingCheckout ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Opening Stripe Checkout...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-3.5 w-3.5" />
                      Subscribe via Stripe Checkout
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Billing Meter Telemetry</CardTitle>
            <CardDescription>Stripe Billing Meter v2 sync</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Meter event name</span>
              <code className="font-mono text-[11.5px]">
                {billing?.pricing?.meterEventName || 'page_scan_completed'}
              </code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Completed reports</span>
              <span className="font-medium tabular-nums">
                {summary?.completedReportsCount ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Failed scans unbilled</span>
              <span className="font-medium text-[#1F5E3B] tabular-nums">
                {summary?.failedUnbilledCount ?? 0} ($0.00)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Stripe meter sum</span>
              <span className="font-semibold tabular-nums">
                {billing?.stripeMeterSummary?.aggregatedValue !== null &&
                billing?.stripeMeterSummary?.aggregatedValue !== undefined
                  ? `${billing.stripeMeterSummary.aggregatedValue} units`
                  : 'Ledger synced'}
              </span>
            </div>
            <div className="flex items-start gap-2 rounded border border-[#DFDBFE] bg-[#F0EEFF] p-2.5 text-[11px] text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#8B83F6]" />
              <span>
                Every completed page emits a deterministic idempotency key so retries never double-bill.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Verified usage event ledger ({usageEvents.length})</CardTitle>
          <Button size="sm" variant="outline" onClick={loadBilling}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </CardHeader>

        {usageEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
            <div className="w-[180px]">
              <ChecklistCharacterIllustration />
            </div>
            <div className="space-y-1">
              <div className="text-[13.5px] font-semibold text-foreground">
                No billable meter events yet
              </div>
              <p className="max-w-sm text-[12px] text-muted-foreground">
                Once a scan completes and its report is persisted in MongoDB, its deterministic Stripe meter event appears here.
              </p>
            </div>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Idempotency identifier</TableHead>
                  <TableHead>Event name</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Recorded at</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedEvents.map((ev) => (
                  <TableRow key={ev.id}>
                    <TableCell className="font-mono text-[11.5px]">
                      {ev.identifier}
                    </TableCell>
                    <TableCell className="font-mono text-[11.5px] text-muted-foreground">
                      {ev.eventName}
                    </TableCell>
                    <TableCell className="tabular-nums">{ev.quantity}</TableCell>
                    <TableCell className="tabular-nums font-medium">
                      {formatUsdFromCents(ev.unitAmountCents)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={ev.status === 'recorded' ? 'success' : 'destructive'}>
                        {ev.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[12px] text-muted-foreground whitespace-nowrap">
                      {formatDateTime(ev.stripeResponseTimestamp || ev.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalLedgerPages > 1 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[12px] text-muted-foreground">
                <span className="tabular-nums">
                  Page {currentLedgerPage} of {totalLedgerPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={currentLedgerPage <= 1}
                    onClick={() => setLedgerPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={currentLedgerPage >= totalLedgerPages}
                    onClick={() => setLedgerPage((p) => Math.min(totalLedgerPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

export default function BillingPage() {
  return (
    <DashboardShell
      title="Usage & Billing"
      subtitle="Stripe Sandbox subscription status and verified meter event ledger."
    >
      <Suspense fallback={<div className="h-48 rounded-lg border border-border bg-white animate-pulse" />}>
        <BillingContent />
      </Suspense>
    </DashboardShell>
  );
}
