'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge.jsx';

export function SubscriptionBadge({ status }) {
  switch (status) {
    case 'active':
    case 'trialing':
      return <Badge variant="success">Active</Badge>;
    case 'pending_checkout':
      return <Badge variant="warning">Pending webhook</Badge>;
    case 'past_due':
      return <Badge variant="destructive">Past due</Badge>;
    case 'canceled':
      return <Badge variant="destructive">Canceled</Badge>;
    default:
      return <Badge variant="outline">Inactive</Badge>;
  }
}

export function ScanStatusBadge({ status }) {
  switch (status) {
    case 'completed':
      return <Badge variant="success">Completed</Badge>;
    case 'running':
      return <Badge variant="default">Running</Badge>;
    case 'partial':
      return <Badge variant="warning">Partial</Badge>;
    case 'failed':
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="outline">Not scanned</Badge>;
  }
}

export function BillingStatusBadge({ status }) {
  switch (status) {
    case 'recorded':
      return <Badge variant="success">Billed · $0.05</Badge>;
    case 'pending':
      return <Badge variant="warning">Pending meter</Badge>;
    case 'failed':
      return <Badge variant="destructive">Meter error</Badge>;
    default:
      return <Badge variant="outline">Unbilled · $0.00</Badge>;
  }
}

export function ImpactBadge({ impact }) {
  switch (impact) {
    case 'critical':
      return <Badge variant="destructive">Critical</Badge>;
    case 'serious':
      return <Badge variant="warning">Serious</Badge>;
    case 'moderate':
      return <Badge variant="default">Moderate</Badge>;
    default:
      return <Badge variant="secondary">Minor</Badge>;
  }
}
