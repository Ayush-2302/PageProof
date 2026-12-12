import { Report } from '@/lib/db/models/Report.js';
import { UsageEvent } from '@/lib/db/models/UsageEvent.js';
import { getStripeClient, getStripePricingConfig } from '@/lib/stripe/client.js';
import { isWorkspaceSubscriptionActive } from '@/lib/utils.js';

/**
 * Emits exactly one Stripe Billing Meter event for a persisted, completed Report.
 * Uses a deterministic idempotency identifier and MongoDB unique ledger constraints
 * so retries, timeouts, and duplicate requests never double-bill.
 */
export async function recordVerifiedPageUsage({
  report,
  workspace,
  stripeClient = null,
}) {
  if (!report || !report._id) {
    throw new Error('Cannot record usage without a persisted Report document.');
  }

  if (report.status !== 'completed') {
    return {
      recorded: false,
      skipped: true,
      reason: 'Failed scans are never billed.',
    };
  }

  if (!workspace?.stripeCustomerId || !isWorkspaceSubscriptionActive(workspace)) {
    throw new Error(
      'Workspace does not have an active Stripe subscription and customer ID.'
    );
  }

  const identifier = report.meterEventIdempotencyKey;
  if (!identifier) {
    throw new Error('Report is missing deterministic meterEventIdempotencyKey.');
  }

  // Check local ledger first for idempotent replay
  const existingLedger = await UsageEvent.findOne({
    $or: [{ reportId: report._id }, { identifier }],
  }).lean();

  if (existingLedger && existingLedger.status === 'recorded') {
    if (report.usageBilling?.status !== 'recorded') {
      await Report.updateOne(
        { _id: report._id },
        {
          $set: {
            'usageBilling.status': 'recorded',
            'usageBilling.stripeMeterEventIdentifier': existingLedger.identifier,
            'usageBilling.recordedAt':
              existingLedger.stripeResponseTimestamp || existingLedger.createdAt,
            'usageBilling.amountCents': existingLedger.unitAmountCents || 5,
            'usageBilling.error': null,
          },
        }
      );
    }
    return {
      recorded: true,
      deduplicated: true,
      identifier: existingLedger.identifier,
      usageEvent: existingLedger,
    };
  }

  const client = stripeClient || getStripeClient();
  const { meterEventName, perPageCents } = getStripePricingConfig();
  const eventTimestamp = Math.floor(
    new Date(report.createdAt || Date.now()).getTime() / 1000
  );

  try {
    const meterEvent = await client.billing.meterEvents.create({
      event_name: meterEventName,
      identifier,
      payload: {
        stripe_customer_id: workspace.stripeCustomerId,
        value: '1',
      },
      timestamp: eventTimestamp,
    });

    const recordedAt = meterEvent?.timestamp
      ? new Date(meterEvent.timestamp * 1000)
      : new Date();

    const usageEvent = await UsageEvent.findOneAndUpdate(
      { identifier },
      {
        $setOnInsert: {
          workspaceId: workspace._id,
          scanJobId: report.scanJobId,
          reportId: report._id,
          identifier,
          eventName: meterEventName,
          stripeCustomerId: workspace.stripeCustomerId,
          quantity: 1,
          unitAmountCents: perPageCents,
          status: 'recorded',
          stripeResponseTimestamp: recordedAt,
          errorMessage: null,
        },
      },
      { upsert: true, new: true }
    ).lean();

    await Report.updateOne(
      { _id: report._id },
      {
        $set: {
          'usageBilling.status': 'recorded',
          'usageBilling.stripeMeterEventIdentifier': identifier,
          'usageBilling.recordedAt': recordedAt,
          'usageBilling.amountCents': perPageCents,
          'usageBilling.error': null,
        },
      }
    );

    return {
      recorded: true,
      deduplicated: false,
      identifier,
      usageEvent,
    };
  } catch (err) {
    const message = err?.message || 'Stripe meter event submission failed.';
    await Report.updateOne(
      { _id: report._id },
      {
        $set: {
          'usageBilling.status': 'failed',
          'usageBilling.error': message,
        },
      }
    );
    throw err;
  }
}

export async function fetchStripeMeterSummaryForWorkspace(
  workspace,
  stripeClient = null
) {
  const { meterId } = getStripePricingConfig();
  if (!meterId || !workspace?.stripeCustomerId) {
    return null;
  }

  try {
    const client = stripeClient || getStripeClient();
    const nowSec = Math.floor(Date.now() / 1000);
    // Stripe requires start_time/end_time aligned to minute/hour/day boundaries;
    // round start to start of month (UTC day boundary) and end to next hour boundary
    const now = new Date();
    const startOfMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    const startTime = Math.floor(startOfMonth / 1000);
    const endTime = Math.ceil(nowSec / 3600) * 3600;

    const summaries = await client.billing.meters.listEventSummaries(meterId, {
      customer: workspace.stripeCustomerId,
      start_time: startTime,
      end_time: endTime,
    });

    const totalAggregated = (summaries?.data || []).reduce(
      (sum, item) => sum + Number(item.aggregated_value || 0),
      0
    );

    return {
      meterId,
      customer: workspace.stripeCustomerId,
      aggregatedValue: totalAggregated,
      windows: summaries?.data || [],
    };
  } catch (err) {
    return {
      meterId,
      customer: workspace.stripeCustomerId,
      aggregatedValue: null,
      error: err?.message || 'Unable to fetch Stripe meter summaries.',
    };
  }
}

/**
 * Best-effort reconciliation for completed Reports whose Stripe meter event
 * remained 'pending' or 'failed' (e.g. transient Stripe error or process crash
 * immediately after Report persistence). Safe to invoke repeatedly.
 */
export async function reconcilePendingUsageForWorkspace(
  workspace,
  stripeClient = null
) {
  if (!workspace?.stripeCustomerId || !isWorkspaceSubscriptionActive(workspace)) {
    return { reconciled: 0, errors: 0 };
  }

  const pendingReports = await Report.find({
    workspaceId: workspace._id,
    status: 'completed',
    'usageBilling.status': { $in: ['pending', 'failed'] },
  })
    .limit(20)
    .lean();

  let reconciled = 0;
  let errors = 0;
  for (const report of pendingReports) {
    try {
      const res = await recordVerifiedPageUsage({
        report,
        workspace,
        stripeClient,
      });
      if (res?.recorded && !res?.deduplicated) {
        reconciled += 1;
      }
    } catch {
      errors += 1;
    }
  }

  return { reconciled, errors };
}
