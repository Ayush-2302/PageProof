'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Globe,
  ScanSearch,
  FileText,
  Receipt,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils.js';
import { useWorkspace } from '@/components/providers/WorkspaceProvider.jsx';
import { SubscriptionBadge } from '@/components/shared/StatusBadges.jsx';
import { Button } from '@/components/ui/button.jsx';
import { PageProofLogo } from '@/components/illustrations/PageProofIllustrations.jsx';

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/websites', label: 'Websites', icon: Globe },
  { href: '/scans', label: 'Accessibility Scans', icon: ScanSearch },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/billing', label: 'Usage & Billing', icon: Receipt },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({ title, subtitle, breadcrumbs, actions, children }) {
  const pathname = usePathname();
  const { workspace, signOutWorkspace } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-border">
      <div>
        <div className="flex h-12 items-center gap-2 border-b border-border px-3.5">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <PageProofLogo className="h-6 w-6 shrink-0" />
            <span className="text-[13.5px] font-semibold tracking-tight text-foreground truncate">
              PageProof
            </span>
          </Link>
          <span className="ml-auto rounded border border-[#DFDBFE] bg-[#F0EEFF] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-foreground">
            Sandbox
          </span>
        </div>

        <div className="px-2.5 py-3">
          <div className="mb-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </div>
          <nav className="space-y-0.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-medium transition-colors',
                    active
                      ? 'bg-[#F0EEFF] text-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#8B83F6]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      active ? 'text-[#8B83F6]' : 'text-muted-foreground'
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-border p-3 space-y-2.5">
        {workspace ? (
          <>
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#DFDBFE] bg-[#F0EEFF] text-[11px] font-semibold uppercase text-foreground">
                {(workspace.name || workspace.email || 'W').slice(0, 1)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium text-foreground">
                  {workspace.name}
                </div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {workspace.email}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-0.5">
              <SubscriptionBadge status={workspace.subscriptionStatus} />
              <button
                type="button"
                onClick={signOutWorkspace}
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                title="Switch workspace"
              >
                <LogOut className="h-3 w-3" />
                Switch
              </button>
            </div>
          </>
        ) : (
          <div className="text-[11.5px] text-muted-foreground">
            No workspace connected
          </div>
        )}

        <Link
          href="/welcome"
          className="flex items-center justify-between rounded border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>Product overview</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );

  const crumbItems = breadcrumbs || [{ label: title }];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop compact left sidebar */}
      <aside className="hidden md:block md:w-[224px] md:shrink-0 md:sticky md:top-0 md:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#384152]/20"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[240px] h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="relative z-10 m-2 h-8 w-8 rounded-md bg-white flex items-center justify-center border border-border shadow-sm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main content surface */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-border bg-white px-4 md:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="md:hidden h-7 w-7"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-3.5 w-3.5" />
            </Button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-[13px]">
              <Link
                href="/"
                className="hidden sm:inline text-muted-foreground hover:text-foreground transition-colors"
              >
                PageProof
              </Link>
              {crumbItems.map((crumb, idx) => (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="truncate text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <h1 className="truncate font-semibold text-foreground">
                      {crumb.label}
                    </h1>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {actions}
            {workspace && (
              <div className="hidden sm:flex items-center gap-2 border-l border-border pl-2.5">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  Starter
                </span>
                <SubscriptionBadge status={workspace.subscriptionStatus} />
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-5 md:px-6 max-w-6xl w-full mx-auto space-y-5">
          {subtitle && (
            <p className="text-[12.5px] text-muted-foreground -mt-1">{subtitle}</p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
