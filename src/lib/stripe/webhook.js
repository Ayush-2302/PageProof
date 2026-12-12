import { Workspace } from '@/lib/db/models/Workspace.js';
import { ProcessedWebhookEvent } from '@/lib/db/models/ProcessedWebhookEvent.js';
import { getStripeClient } from '@/lib/stripe/client.js';

function extractSubscriptionPeriod(subscription) {
  const firstItem = subscription?.items?.data?.[0];
  const startSec =
    subscription?.current_period_start ?? firstItem?.current_period_start ?? null;
  const endSec =
    subscription?.current_period_end ?? firstItem?.current_period_end ?? null;
  return {
    currentPeriodStart: startSec ? new Date(startSec * 1000) : null,
    currentPeriodEnd: endSec ? new Date(endSec * 1000) : null,
  };
}

function extractSubscriptionPriceIds(subscription) {
  const items = subscription?.items?.data || [];
  let basePriceId = null;
  let meteredPriceId = null;
  for (const item of items) {
    const price = item?.price;
    if (!price?.id) continue;
    if (price.recurring?.usage_type === 'metered') {
      meteredPriceId = price.id;
    } else {
      basePriceId = price.id;
    }
  }
  return { basePriceId, meteredPriceId };
}

function mapStripeSubscriptionStatus(stripeStatus) {
  switch (stripeStatus) {
    case 'active':
      return 'active';
    case 'trialing':
      return 'trialing';
    case 'past_due':
    case 'unpaid':
      return 'past_due';
    case 'canceled':
    case 'incomplete_expired':
      return 'canceled';
    case 'incomplete':
      return 'incomplete';
    default:
      return 'inactive';
  }
}

async function resolveWorkspaceFromStripeIds({
  workspaceId,
  stripeCustomerId,
  stripeSubscriptionId,
}) {
  if (workspaceId) {
    const byId = await Workspace.findById(workspaceId);
    if (byId) return byId;
  }
  if (stripeSubscriptionId) {
    const bySub = await Workspace.findOne({ stripeSubscriptionId });
    if (bySub) return bySub;
  }
  if (stripeCustomerId) {
    const byCust = await Workspace.findOne({ stripeCustomerId });
    if (byCust) return byCust;
  }
  return null;
}

export async function processStripeWebhookEvent({
  rawBody,
  signature,
  stripeClient = null,
  webhookSecret = process.env.STRIPE_WEBHOOK_SECRET,
}) {
  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET environment variable is not configured.');
  }
  if (!signature) {
    const err = new Error('Missing stripe-signature header.');
    err.statusCode = 400;
    throw err;
  }

  const client = stripeClient || getStripeClient();
  let event;
  try {
    event = client.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const verifyErr = new Error(
      `Webhook signature verification failed: ${err.message}`
    );
    verifyErr.statusCode = 400;
    throw verifyErr;
  }

  // Idempotent claim by Stripe event ID
  try {
    await ProcessedWebhookEvent.create({
      eventId: event.id,
      type: event.type,
      status: 'processing',
    });
  } catch (err) {
    if (err?.code === 11000) {
      return {
        received: true,
        deduplicated: true,
        eventId: event.id,
        type: event.type,
      };
    }
    throw err;
  }

  let matchedWorkspaceId = null;

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const workspaceIdHint =
          session.metadata?.workspaceId || session.client_reference_id || null;
        const customerId = session.customer ? String(session.customer) : null;
        const subscriptionId = session.subscription
          ? String(session.subscription)
          : null;

        const workspace = await resolveWorkspaceFromStripeIds({
          workspaceId: workspaceIdHint,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
        });

        if (workspace) {
          matchedWorkspaceId = workspace._id;
          if (customerId) workspace.stripeCustomerId = customerId;
          if (subscriptionId) workspace.stripeSubscriptionId = subscriptionId;
          workspace.stripeCheckoutSessionId = session.id;

          if (subscriptionId) {
            const subscription = await client.subscriptions.retrieve(subscriptionId);
            workspace.subscriptionStatus = mapStripeSubscriptionStatus(
              subscription.status
            );
            const period = extractSubscriptionPeriod(subscription);
            const prices = extractSubscriptionPriceIds(subscription);
            workspace.currentPeriodStart = period.currentPeriodStart;
            workspace.currentPeriodEnd = period.currentPeriodEnd;
            if (prices.basePriceId) workspace.stripeBasePriceId = prices.basePriceId;
            if (prices.meteredPriceId) workspace.stripeMeteredPriceId = prices.meteredPriceId;
          } else if (session.payment_status === 'paid') {
            workspace.subscriptionStatus = 'active';
          }

          await workspace.save();
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const workspace = await resolveWorkspaceFromStripeIds({
          workspaceId: subscription.metadata?.workspaceId || null,
          stripeCustomerId: subscription.customer
            ? String(subscription.customer)
            : null,
          stripeSubscriptionId: subscription.id,
        });

        if (workspace) {
          matchedWorkspaceId = workspace._id;
          workspace.stripeCustomerId = String(subscription.customer);
          workspace.stripeSubscriptionId = subscription.id;
          workspace.subscriptionStatus =
            event.type === 'customer.subscription.deleted'
              ? 'canceled'
              : mapStripeSubscriptionStatus(subscription.status);
          const period = extractSubscriptionPeriod(subscription);
          const prices = extractSubscriptionPriceIds(subscription);
          workspace.currentPeriodStart = period.currentPeriodStart;
          workspace.currentPeriodEnd = period.currentPeriodEnd;
          if (prices.basePriceId) workspace.stripeBasePriceId = prices.basePriceId;
          if (prices.meteredPriceId) workspace.stripeMeteredPriceId = prices.meteredPriceId;
          await workspace.save();
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const workspace = await resolveWorkspaceFromStripeIds({
          stripeCustomerId: invoice.customer ? String(invoice.customer) : null,
          stripeSubscriptionId: invoice.subscription
            ? String(invoice.subscription)
            : null,
        });
        if (workspace) {
          matchedWorkspaceId = workspace._id;
          workspace.subscriptionStatus = 'past_due';
          await workspace.save();
        }
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object;
        const workspace = await resolveWorkspaceFromStripeIds({
          stripeCustomerId: invoice.customer ? String(invoice.customer) : null,
          stripeSubscriptionId: invoice.subscription
            ? String(invoice.subscription)
            : null,
        });
        if (workspace) {
          matchedWorkspaceId = workspace._id;
          workspace.subscriptionStatus = 'active';
          await workspace.save();
        }
        break;
      }

      default: {
        await ProcessedWebhookEvent.updateOne(
          { eventId: event.id },
          { $set: { status: 'ignored', processedAt: new Date() } }
        );
        return {
          received: true,
          deduplicated: false,
          ignored: true,
          eventId: event.id,
          type: event.type,
        };
      }
    }

    await ProcessedWebhookEvent.updateOne(
      { eventId: event.id },
      {
        $set: {
          status: 'processed',
          workspaceId: matchedWorkspaceId,
          processedAt: new Date(),
        },
      }
    );

    return {
      received: true,
      deduplicated: false,
      eventId: event.id,
      type: event.type,
      workspaceId: matchedWorkspaceId ? String(matchedWorkspaceId) : null,
    };
  } catch (err) {
    // Delete the processing lock so Stripe can safely retry transient errors
    await ProcessedWebhookEvent.deleteOne({ eventId: event.id }).catch(() => {});
    throw err;
  }
}
