import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error('Error: STRIPE_SECRET_KEY is required in your environment.');
  process.exit(1);
}
if (!secretKey.startsWith('sk_test_') && !secretKey.startsWith('rk_test_')) {
  console.error(
    'Error: Only Stripe Sandbox test keys (sk_test_...) are permitted.'
  );
  process.exit(1);
}

const stripe = new Stripe(secretKey);
const METER_EVENT_NAME =
  process.env.STRIPE_METER_EVENT_NAME || 'page_scan_completed';

async function main() {
  console.log('Configuring PageProof Stripe Sandbox resources...');

  // 1. Reuse or create Billing Meter
  const existingMeters = await stripe.billing.meters.list({ limit: 50 });
  let meter = existingMeters.data.find(
    (m) => m.event_name === METER_EVENT_NAME && m.status === 'active'
  );

  if (!meter) {
    meter = await stripe.billing.meters.create({
      display_name: 'PageProof Completed Page Scans',
      event_name: METER_EVENT_NAME,
      default_aggregation: { formula: 'sum' },
      customer_mapping: {
        type: 'by_id',
        event_payload_key: 'stripe_customer_id',
      },
      value_settings: {
        event_payload_key: 'value',
      },
    });
    console.log(`Created Billing Meter: ${meter.id}`);
  } else {
    console.log(`Reusing existing Billing Meter: ${meter.id}`);
  }

  // 2. Create Product & Starter Prices ($5/mo base + $0.05/completed page)
  const product = await stripe.products.create({
    name: 'PageProof Starter Plan',
    description:
      'Automated Playwright & Axe accessibility audits with Verified Usage Billing ($5/mo base + $0.05 per completed page scan).',
  });

  const basePrice = await stripe.prices.create({
    product: product.id,
    currency: 'usd',
    unit_amount: 500, // $5.00
    recurring: {
      interval: 'month',
      usage_type: 'licensed',
    },
    nickname: 'Starter Base ($5/month)',
  });

  const meteredPrice = await stripe.prices.create({
    product: product.id,
    currency: 'usd',
    unit_amount: 5, // $0.05
    recurring: {
      interval: 'month',
      usage_type: 'metered',
      meter: meter.id,
    },
    billing_scheme: 'per_unit',
    nickname: 'Completed Page Scan ($0.05/page)',
  });

  console.log('\nAdd these values to your .env / Render environment:\n');
  console.log(`STRIPE_METER_ID=${meter.id}`);
  console.log(`STRIPE_METER_EVENT_NAME=${METER_EVENT_NAME}`);
  console.log(`STRIPE_BASE_PRICE_ID=${basePrice.id}`);
  console.log(`STRIPE_METERED_PRICE_ID=${meteredPrice.id}`);
}

main().catch((err) => {
  console.error('Stripe setup failed:', err.message);
  process.exit(1);
});
