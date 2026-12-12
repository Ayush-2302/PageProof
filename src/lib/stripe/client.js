import Stripe from 'stripe';

let cachedStripe = null;

export function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY environment variable is not configured.');
  }
  if (secretKey.startsWith('sk_live_') || secretKey.startsWith('rk_live_')) {
    throw new Error(
      'Live Stripe keys are prohibited. PageProof uses Stripe Sandbox (sk_test_...) exclusively.'
    );
  }
  if (!cachedStripe) {
    cachedStripe = new Stripe(secretKey, {
      appInfo: {
        name: 'PageProof',
        version: '1.0.0',
      },
    });
  }
  return cachedStripe;
}

export function getStripePricingConfig() {
  return {
    basePriceId:
      process.env.STRIPE_BASE_PRICE_ID ||
      process.env.STRIPE_PRICE_BASE_ID ||
      '',
    meteredPriceId:
      process.env.STRIPE_METERED_PRICE_ID ||
      process.env.STRIPE_PRICE_METERED_ID ||
      '',
    meterId: process.env.STRIPE_METER_ID || '',
    meterEventName:
      process.env.STRIPE_METER_EVENT_NAME || 'page_scan_completed',
    basePriceCents: 500,
    perPageCents: 5,
  };
}

export async function createCheckoutSessionForWorkspace(
  workspace,
  appBaseUrl,
  stripeClient = getStripeClient()
) {
  const { basePriceId, meteredPriceId } = getStripePricingConfig();
  if (!basePriceId || !meteredPriceId) {
    throw new Error(
      'STRIPE_BASE_PRICE_ID and STRIPE_METERED_PRICE_ID must be configured. Run "npm run stripe:setup" or set them in .env.'
    );
  }

  let customerId = workspace.stripeCustomerId;
  if (!customerId) {
    const customer = await stripeClient.customers.create({
      email: workspace.email,
      name: workspace.name || workspace.email,
      metadata: {
        workspaceId: String(workspace._id),
      },
    });
    customerId = customer.id;
    workspace.stripeCustomerId = customerId;
  }

  const session = await stripeClient.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    client_reference_id: String(workspace._id),
    line_items: [
      {
        price: basePriceId,
        quantity: 1,
      },
      {
        price: meteredPriceId,
        // Metered billing prices must omit quantity in Checkout Sessions
      },
    ],
    metadata: {
      workspaceId: String(workspace._id),
      plan: 'starter',
    },
    subscription_data: {
      metadata: {
        workspaceId: String(workspace._id),
        plan: 'starter',
      },
    },
    allow_promotion_codes: false,
    success_url: `${appBaseUrl}/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appBaseUrl}/billing?checkout=canceled`,
  });

  workspace.stripeCheckoutSessionId = session.id;
  if (workspace.subscriptionStatus === 'inactive') {
    workspace.subscriptionStatus = 'pending_checkout';
  }
  await workspace.save();

  return {
    sessionId: session.id,
    url: session.url,
    customerId,
  };
}
