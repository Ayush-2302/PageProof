import { NextResponse } from 'next/server';
import { getActiveSessionWorkspace } from '@/lib/auth/session.js';
import { Report } from '@/lib/db/models/Report.js';

export const dynamic = 'force-dynamic';

export async function GET(_request, context) {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id || !/^[a-f0-9]{24}$/i.test(id)) {
      return NextResponse.json({ error: 'Invalid report ID.' }, { status: 400 });
    }

    const report = await Report.findOne({
      _id: id,
      workspaceId: workspace._id,
    }).lean();

    if (!report) {
      return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
    }

    return NextResponse.json({
      report: {
        id: String(report._id),
        scanJobId: String(report.scanJobId),
        websiteId: String(report.websiteId),
        pageIndex: report.pageIndex,
        pageUrl: report.pageUrl,
        finalUrl: report.finalUrl,
        pageTitle: report.pageTitle,
        status: report.status,
        durationMs: report.durationMs,
        summary: report.summary,
        violations: report.violations || [],
        aiRemediationStatus: report.aiRemediationStatus,
        aiModel: report.aiModel,
        error: report.error,
        meterEventIdempotencyKey: report.meterEventIdempotencyKey,
        usageBilling: report.usageBilling,
        disclaimer: report.disclaimer,
        createdAt: report.createdAt,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load report.' },
      { status: 500 }
    );
  }
}
