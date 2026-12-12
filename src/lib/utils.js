import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function buildMeterEventIdentifier(scanJobId, pageIndex = 0) {
  return `pp_scan_${String(scanJobId)}_${Number(pageIndex)}`;
}

export function formatUsdFromCents(cents) {
  const amount = Number(cents || 0) / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function getAppBaseUrl(request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (request) {
    const proto = request.headers.get('x-forwarded-proto') || 'http';
    const host =
      request.headers.get('x-forwarded-host') || request.headers.get('host');
    if (host) return `${proto}://${host}`;
  }
  return 'http://localhost:3000';
}

export function isWorkspaceSubscriptionActive(workspace) {
  if (!workspace) return false;
  return (
    workspace.subscriptionStatus === 'active' ||
    workspace.subscriptionStatus === 'trialing'
  );
}

export function serializeWorkspace(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    email: doc.email,
    name: doc.name,
    plan: doc.plan || 'starter',
    subscriptionStatus: doc.subscriptionStatus || 'inactive',
    isActive: isWorkspaceSubscriptionActive(doc),
    stripeCustomerId: doc.stripeCustomerId || null,
    stripeSubscriptionId: doc.stripeSubscriptionId || null,
    currentPeriodStart: doc.currentPeriodStart || null,
    currentPeriodEnd: doc.currentPeriodEnd || null,
    aiRemediationEnabled: doc.aiRemediationEnabled !== false,
    maxPagesPerJob: doc.maxPagesPerJob || 1,
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  };
}
