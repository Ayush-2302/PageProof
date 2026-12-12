import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connect.js';
import { Workspace } from '@/lib/db/models/Workspace.js';
import { getSessionWorkspaceId } from '@/lib/auth/session.js';
import { createCheckoutSessionForWorkspace } from '@/lib/stripe/client.js';
import { getAppBaseUrl, isWorkspaceSubscriptionActive } from '@/lib/utils.js';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const workspaceId = await getSessionWorkspaceId();
    if (!workspaceId) {
      return NextResponse.json(
        { error: 'Enter your workspace email before starting checkout.' },
        { status: 401 }
      );
    }

    await connectDB();
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
    }

    if (isWorkspaceSubscriptionActive(workspace)) {
      return NextResponse.json(
        {
          error: 'This workspace already has an active Starter subscription.',
          alreadyActive: true,
        },
        { status: 409 }
      );
    }

    const appBaseUrl = getAppBaseUrl(request);
    const checkout = await createCheckoutSessionForWorkspace(workspace, appBaseUrl);

    return NextResponse.json({
      url: checkout.url,
      sessionId: checkout.sessionId,
      customerId: checkout.customerId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to create Stripe Checkout session.' },
      { status: 500 }
    );
  }
}
