import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connect.js';
import { Workspace } from '@/lib/db/models/Workspace.js';
import { Website } from '@/lib/db/models/Website.js';
import { ScanJob } from '@/lib/db/models/ScanJob.js';
import { Report } from '@/lib/db/models/Report.js';
import { UsageEvent } from '@/lib/db/models/UsageEvent.js';
import {
  buildSessionCookieOptions,
  createSessionToken,
  getActiveSessionWorkspace,
  SESSION_COOKIE_NAME,
} from '@/lib/auth/session.js';
import { serializeWorkspace } from '@/lib/utils.js';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ workspace: null, stats: null });
    }

    const [websitesCount, totalJobs, completedReports, failedReports, recordedEvents] =
      await Promise.all([
        Website.countDocuments({ workspaceId: workspace._id }),
        ScanJob.countDocuments({ workspaceId: workspace._id }),
        Report.countDocuments({ workspaceId: workspace._id, status: 'completed' }),
        Report.countDocuments({ workspaceId: workspace._id, status: 'failed' }),
        UsageEvent.countDocuments({ workspaceId: workspace._id, status: 'recorded' }),
      ]);

    const latestReports = await Report.find({
      workspaceId: workspace._id,
      status: 'completed',
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('summary')
      .lean();

    const issueTotals = latestReports.reduce(
      (acc, r) => ({
        critical: acc.critical + (r.summary?.critical || 0),
        serious: acc.serious + (r.summary?.serious || 0),
        moderate: acc.moderate + (r.summary?.moderate || 0),
        minor: acc.minor + (r.summary?.minor || 0),
      }),
      { critical: 0, serious: 0, moderate: 0, minor: 0 }
    );

    return NextResponse.json({
      workspace: serializeWorkspace(workspace),
      stats: {
        websitesCount,
        totalJobs,
        completedReports,
        failedReports,
        recordedUsageEvents: recordedEvents,
        usageAmountCents: recordedEvents * 5,
        issueTotals,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load workspace.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawName = typeof body.name === 'string' ? body.name.trim() : '';

    if (!EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid workspace email address.' },
        { status: 400 }
      );
    }

    await connectDB();

    const defaultName =
      rawName ||
      `${rawEmail.split('@')[1]?.split('.')[0] || 'Agency'} Workspace`.replace(
        /^\w/,
        (c) => c.toUpperCase()
      );

    let workspace = await Workspace.findOne({ email: rawEmail });
    if (!workspace) {
      workspace = await Workspace.create({
        email: rawEmail,
        name: defaultName,
        plan: 'starter',
        subscriptionStatus: 'inactive',
      });
    } else if (rawName && rawName !== workspace.name) {
      workspace.name = rawName;
      await workspace.save();
    }

    const token = createSessionToken(workspace._id);
    const response = NextResponse.json({
      workspace: serializeWorkspace(workspace),
    });
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to initialize workspace.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const sessionWorkspace = await getActiveSessionWorkspace();
    if (!sessionWorkspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const updates = {};

    if (typeof body.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim().slice(0, 80);
    }
    if (typeof body.aiRemediationEnabled === 'boolean') {
      updates.aiRemediationEnabled = body.aiRemediationEnabled;
    }
    if (body.maxPagesPerJob !== undefined) {
      const n = Number(body.maxPagesPerJob);
      if (!Number.isInteger(n) || n < 1 || n > 3) {
        return NextResponse.json(
          { error: 'maxPagesPerJob must be between 1 and 3.' },
          { status: 400 }
        );
      }
      updates.maxPagesPerJob = n;
    }

    const updated = await Workspace.findByIdAndUpdate(
      sessionWorkspace._id,
      { $set: updates },
      { new: true }
    ).lean();

    return NextResponse.json({ workspace: serializeWorkspace(updated) });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to update workspace settings.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...buildSessionCookieOptions(0),
    name: SESSION_COOKIE_NAME,
    value: '',
  });
  return response;
}
