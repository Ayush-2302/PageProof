'use client';

import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Mail, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Input, Label } from '@/components/ui/input.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { SubscriptionBadge } from '@/components/shared/StatusBadges.jsx';
import { OnboardingGuideIllustration } from '@/components/illustrations/PageProofIllustrations.jsx';

export function WorkspaceOnboarding() {
  const { workspace, signInWorkspace } = useWorkspace();
  const [email, setEmail] = useState(workspace?.email || '');
  const [name, setName] = useState(workspace?.name || '');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleWorkspaceSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWorkspace({ email, name });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStartCheckout() {
    setError(null);
    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/billing/checkout', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not start Stripe Checkout.');
      }
      if (!data.url) {
        throw new Error('Stripe Checkout did not return a redirect URL.');
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setCheckoutLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive" className="text-[12.5px]">
          {error}
        </Alert>
      )}

      {/* Compact setup progress banner */}
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace Setup
          </div>
          <h2 className="text-[15px] font-semibold text-foreground">
            {workspace
              ? 'Activate your Starter subscription to unlock verified scans'
              : 'Connect your workspace email and activate Starter billing'}
          </h2>
          <p className="text-[12.5px] text-muted-foreground">
            Billing activates strictly after Stripe Sandbox webhook verification ($5.00/mo + $0.05/completed page).
          </p>
        </div>
        <div className="w-[150px] shrink-0 hidden sm:block">
          <OnboardingGuideIllustration />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded border border-[#DFDBFE] bg-[#F0EEFF] text-[11px] font-semibold text-foreground">
                  1
                </span>
                <CardTitle>Workspace identification</CardTitle>
              </div>
              {workspace && (
                <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#1F5E3B]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Connected
                </span>
              )}
            </div>
            <CardDescription>
              Enter your agency or company email to create or resume a PageProof workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleWorkspaceSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="workspace-email">Workspace email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    id="workspace-email"
                    type="email"
                    required
                    placeholder="team@youragency.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="workspace-name">Workspace name (optional)</Label>
                <Input
                  id="workspace-name"
                  type="text"
                  placeholder="Northstar Digital Agency"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <Button type="submit" variant={workspace ? 'outline' : 'default'} disabled={submitting} className="w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving workspace...
                  </>
                ) : workspace ? (
                  'Update workspace email'
                ) : (
                  'Continue with workspace email'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded border border-[#DFDBFE] bg-[#F0EEFF] text-[11px] font-semibold text-foreground">
                  2
                </span>
                <CardTitle>Starter Plan · Verified Usage Billing</CardTitle>
              </div>
              {workspace && <SubscriptionBadge status={workspace.subscriptionStatus} />}
            </div>
            <CardDescription>
              Activate via Stripe Sandbox Checkout. Usage charges apply only to completed, persisted scans.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="rounded-md border border-border bg-secondary p-3 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-semibold text-foreground">Starter Plan</span>
                <div className="text-right tabular-nums">
                  <span className="text-[16px] font-semibold text-foreground">$5.00</span>
                  <span className="text-[11.5px] text-muted-foreground"> / month</span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-[12px]">
                <span className="text-muted-foreground">Metered page scan</span>
                <span className="font-medium text-foreground tabular-nums">$0.05 / completed page</span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-muted-foreground">Failed or timed-out scans</span>
                <span className="font-medium text-[#1F5E3B] tabular-nums">$0.00 (never billed)</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11.5px] text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B83F6]" />
              <span>
                Subscription activates strictly after verified Stripe webhook processing. Failed scans emit zero meter events.
              </span>
            </div>

            <Button
              type="button"
              onClick={handleStartCheckout}
              disabled={!workspace || workspace.isActive || checkoutLoading}
              className="w-full"
            >
              {checkoutLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Redirecting to Stripe Checkout...
                </>
              ) : workspace?.isActive ? (
                'Starter Plan Active'
              ) : (
                <>
                  <CreditCard className="h-3.5 w-3.5" />
                  Activate Starter Plan with Stripe
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
