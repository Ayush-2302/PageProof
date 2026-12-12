'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Loader2, Save } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { WorkspaceOnboarding } from '@/components/shared/WorkspaceOnboarding.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Input, Label } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Switch } from '@/components/ui/switch.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { SubscriptionBadge } from '@/components/shared/StatusBadges.jsx';

function SettingsForm({ workspace, refreshWorkspace, signOutWorkspace }) {
  const [name, setName] = useState(workspace.name || '');
  const [aiEnabled, setAiEnabled] = useState(workspace.aiRemediationEnabled !== false);
  const [maxPages, setMaxPages] = useState(workspace.maxPagesPerJob || 1);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        const data = await res.json();
        if (active) setHealth(data);
      } catch {
        // Ignore transient health check failure
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/workspace', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          aiRemediationEnabled: aiEnabled,
          maxPagesPerJob: Number(maxPages),
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        await refreshWorkspace();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.');
      await refreshWorkspace();
      setNotice('Workspace settings saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        {error && <Alert variant="destructive">{error}</Alert>}
        {notice && <Alert variant="success">{notice}</Alert>}

        <Card>
          <CardHeader>
            <CardTitle>Workspace configuration</CardTitle>
            <CardDescription>Signed in as {workspace.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="settings-name">Workspace name</Label>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="settings-pages">Default pages per scan job</Label>
                <select
                  id="settings-pages"
                  value={maxPages}
                  onChange={(e) => setMaxPages(Number(e.target.value))}
                  className="flex h-8 w-full rounded-md border border-input bg-white px-2.5 text-[13px] text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value={1}>1 page (default)</option>
                  <option value={2}>Up to 2 pages</option>
                  <option value={3}>Up to 3 pages (max)</option>
                </select>
              </div>

              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="space-y-0.5 pr-4">
                  <div className="text-[13px] font-medium text-foreground">
                    Ollama AI remediation suggestions
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">
                    Optionally generate code-level remediation guidance for top Axe findings when OLLAMA_BASE_URL is configured.
                  </div>
                </div>
                <Switch
                  checked={aiEnabled}
                  onCheckedChange={setAiEnabled}
                  aria-label="Enable Ollama AI remediation suggestions"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={signOutWorkspace}>
                  Switch workspace email
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      Save settings
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
            <CardDescription>Starter Plan · Verified Billing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <SubscriptionBadge status={workspace.subscriptionStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Pricing</span>
              <span className="font-medium tabular-nums">$5.00/mo + $0.05/page</span>
            </div>
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link href="/billing">
                Manage billing &amp; usage
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integrations</CardTitle>
            <CardDescription>Runtime service readiness</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">MongoDB Atlas</span>
              <Badge variant={health?.db === 'connected' ? 'success' : 'outline'}>
                {health?.db || 'checking...'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Stripe Sandbox</span>
              <Badge variant={health?.stripeConfigured ? 'success' : 'outline'}>
                {health?.stripeConfigured ? 'configured' : 'missing'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Ollama AI</span>
              <Badge variant={health?.ollamaConfigured ? 'success' : 'secondary'}>
                {health?.ollamaConfigured ? 'configured' : 'optional (off)'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { workspace, loading, refreshWorkspace, signOutWorkspace } = useWorkspace();

  return (
    <DashboardShell
      title="Settings"
      subtitle="Configure workspace preferences, AI remediation, and integration readiness."
    >
      {loading ? null : !workspace ? (
        <WorkspaceOnboarding />
      ) : (
        <SettingsForm
          key={workspace.id}
          workspace={workspace}
          refreshWorkspace={refreshWorkspace}
          signOutWorkspace={signOutWorkspace}
        />
      )}
    </DashboardShell>
  );
}
