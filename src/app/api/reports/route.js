import { NextResponse } from 'next/server';
import { getActiveSessionWorkspace } from '@/lib/auth/session.js';
import { Report } from '@/lib/db/models/Report.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filter = { workspaceId: workspace._id };

    const status = searchParams.get('status');
    if (status === 'completed' || status === 'failed') {
      filter.status = status;
    }

    const scanJobId = searchParams.get('scanJobId');
    if (scanJobId && /^[a-f0-9]{24}$/i.test(scanJobId)) {
      filter.scanJobId = scanJobId;
    }

    const websiteId = searchParams.get('websiteId');
    if (websiteId && /^[a-f0-9]{24}$/i.test(websiteId)) {
      filter.websiteId = websiteId;
    }

    const reports = await Report.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .select('-violations.nodes.html')
      .lean();

    return NextResponse.json({
      reports: reports.map((r) => ({
        id: String(r._id),
        scanJobId: String(r.scanJobId),
        websiteId: String(r.websiteId),
        pageIndex: r.pageIndex,
        pageUrl: r.pageUrl,
        finalUrl: r.finalUrl,
        pageTitle: r.pageTitle,
        status: r.status,
        durationMs: r.durationMs,
        summary: r.summary,
        violationsCount: (r.violations || []).length,
        aiRemediationStatus: r.aiRemediationStatus,
        error: r.error,
        meterEventIdempotencyKey: r.meterEventIdempotencyKey,
        usageBilling: r.usageBilling,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load reports.' },
      { status: 500 }
    );
  }
}
