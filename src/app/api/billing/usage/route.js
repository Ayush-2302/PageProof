import { NextResponse } from 'next/server';
import { getActiveSessionWorkspace } from '@/lib/auth/session.js';
import { UsageEvent } from '@/lib/db/models/UsageEvent.js';
import { Report } from '@/lib/db/models/Report.js';
import {
  fetchStripeMeterSummaryForWorkspace,
  reconcilePendingUsageForWorkspace,
} from '@/lib/stripe/billing.js';
import { getStripePricingConfig } from '@/lib/stripe/client.js';
import { isWorkspaceSubscriptionActive, serializeWorkspace } from '@/lib/utils.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const pricing = getStripePricingConfig();

    if (isWorkspaceSubscriptionActive(workspace)) {
      await reconcilePendingUsageForWorkspace(workspace).catch(() => {});
    }

    const [usageEvents, failedScansCount, completedReportsCount, stripeMeterSummary] =
      await Promise.all([
        UsageEvent.find({ workspaceId: workspace._id })
          .sort({ createdAt: -1 })
          .limit(100)
          .lean(),
        Report.countDocuments({ workspaceId: workspace._id, status: 'failed' }),
        Report.countDocuments({ workspaceId: workspace._id, status: 'completed' }),
        isWorkspaceSubscriptionActive(workspace)
          ? fetchStripeMeterSummaryForWorkspace(workspace)
          : Promise.resolve(null),
      ]);

    const recordedEventsCount = usageEvents.filter((e) => e.status === 'recorded').length;
    const meteredUsageCents = recordedEventsCount * pricing.perPageCents;
    const baseFeeCents = isWorkspaceSubscriptionActive(workspace)
      ? pricing.basePriceCents
      : 0;

    return NextResponse.json({
      workspace: serializeWorkspace(workspace),
      pricing: {
        planName: 'Starter',
        baseMonthlyPriceCents: pricing.basePriceCents,
        perCompletedPageCents: pricing.perPageCents,
        meterEventName: pricing.meterEventName,
        meterId: pricing.meterId || null,
      },
      summary: {
        baseFeeCents,
        meteredUsageCents,
        totalEstimatedCents: baseFeeCents + meteredUsageCents,
        completedReportsCount,
        recordedEventsCount,
        failedUnbilledCount: failedScansCount,
      },
      stripeMeterSummary,
      usageEvents: usageEvents.map((e) => ({
        id: String(e._id),
        scanJobId: String(e.scanJobId),
        reportId: String(e.reportId),
        identifier: e.identifier,
        eventName: e.eventName,
        stripeCustomerId: e.stripeCustomerId,
        quantity: e.quantity,
        unitAmountCents: e.unitAmountCents,
        status: e.status,
        stripeResponseTimestamp: e.stripeResponseTimestamp,
        createdAt: e.createdAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load usage and billing data.' },
      { status: 500 }
    );
  }
}
