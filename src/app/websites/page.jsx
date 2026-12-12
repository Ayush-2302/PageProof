'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, Plus, Play, Loader2, ExternalLink } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell.jsx';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { WorkspaceOnboarding } from '@/components/shared/WorkspaceOnboarding.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Input, Label } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { ScanStatusBadge } from '@/components/shared/StatusBadges.jsx';
import { InspectorMagnifierIllustration } from '@/components/illustrations/PageProofIllustrations.jsx';
import { formatDateTime } from '@/lib/utils.js';

export default function WebsitesPage() {
  const { workspace, loading, refreshWorkspace } = useWorkspace();
  const [websites, setWebsites] = useState([]);
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [adding, setAdding] = useState(false);
  const [scanningId, setScanningId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const loadWebsites = useCallback(async () => {
    if (!workspace) return;
    const res = await fetch('/api/websites', { cache: 'no-store' });
    const data = await res.json();
    if (res.status === 401) {
      await refreshWorkspace();
      return;
    }
    if (res.ok) setWebsites(data.websites || []);
  }, [workspace, refreshWorkspace]);

  useEffect(() => {
    if (!workspace) return;
    let active = true;
    (async () => {
      const res = await fetch('/api/websites', { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 401) {
        await refreshWorkspace();
        return;
      }
      if (res.ok && active) setWebsites(data.websites || []);
    })();
    return () => {
      active = false;
    };
  }, [workspace, refreshWorkspace]);

  async function handleAddWebsite(e) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setAdding(true);
    try {
      const res = await fetch('/api/websites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), label: label.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add website.');
      setUrl('');
      setLabel('');
      setNotice(`Verified & saved ${data.website.url}.`);
      await loadWebsites();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleQuickScan(site) {
    setError(null);
    setNotice(null);
    setScanningId(site.id);
    try {
      const key = crypto.randomUUID();
      const res = await fetch('/api/scans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': key,
        },
        body: JSON.stringify({ url: site.url, maxPages: 1 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed.');
      setNotice(
        `Scanned ${site.url}: ${data.scanJob?.completedPages || 0} completed page(s), ${data.scanJob?.billableEventsRecorded || 0} meter event(s).`
      );
      await Promise.all([loadWebsites(), refreshWorkspace()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setScanningId(null);
    }
  }

  return (
    <DashboardShell
      title="Websites"
      subtitle="Validated public domains registered in your workspace."
    >
      {loading ? null : !workspace ? (
        <WorkspaceOnboarding />
      ) : (
        <>
          {error && <Alert variant="destructive">{error}</Alert>}
          {notice && <Alert variant="success">{notice}</Alert>}

          <Card>
            <CardHeader>
              <CardTitle>Add public website</CardTitle>
              <CardDescription>
                URLs are validated against SSRF policies (blocking localhost, private IPs, and internal hosts) before saving.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleAddWebsite}
                className="grid gap-3 sm:grid-cols-[1fr_200px_auto] items-end"
              >
                <div className="space-y-1">
                  <Label htmlFor="site-url">Website URL</Label>
                  <div className="relative">
                    <Globe className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      id="site-url"
                      type="url"
                      required
                      placeholder="https://example.com"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="site-label">Label (optional)</Label>
                  <Input
                    id="site-label"
                    type="text"
                    placeholder="Client Marketing Site"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={adding}>
                  {adding ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Validating...
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Add website
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Monitored websites ({websites.length})</CardTitle>
              {!workspace.isActive && (
                <Button asChild size="sm" variant="outline">
                  <Link href="/billing">Activate plan to scan</Link>
                </Button>
              )}
            </CardHeader>
            {websites.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                <div className="w-[180px]">
                  <InspectorMagnifierIllustration />
                </div>
                <div className="space-y-1">
                  <div className="text-[13.5px] font-semibold text-foreground">
                    No websites registered yet
                  </div>
                  <p className="max-w-sm text-[12px] text-muted-foreground">
                    Add a public client URL above to validate DNS/SSRF safety and keep one-click accessibility audits ready.
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Website</TableHead>
                    <TableHead>Hostname</TableHead>
                    <TableHead>Last status</TableHead>
                    <TableHead>Total scans</TableHead>
                    <TableHead>Last scanned</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {websites.map((site) => (
                    <TableRow key={site.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{site.label}</div>
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground"
                        >
                          {site.url}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </TableCell>
                      <TableCell className="font-mono text-[12px] text-muted-foreground">
                        {site.hostname}
                      </TableCell>
                      <TableCell>
                        <ScanStatusBadge status={site.lastStatus} />
                      </TableCell>
                      <TableCell className="tabular-nums">{site.totalScans}</TableCell>
                      <TableCell className="text-[12px] text-muted-foreground whitespace-nowrap">
                        {formatDateTime(site.lastScannedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!workspace.isActive || scanningId === site.id}
                          onClick={() => handleQuickScan(site)}
                        >
                          {scanningId === site.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Play className="h-3 w-3" />
                          )}
                          Scan now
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
