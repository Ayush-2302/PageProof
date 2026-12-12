import { NextResponse } from 'next/server';
import { getActiveSessionWorkspace } from '@/lib/auth/session.js';
import { ScanJob } from '@/lib/db/models/ScanJob.js';
import {
  executeVerifiedScanJob,
  ScanRequestError,
} from '@/lib/scanner/runScanJob.js';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET() {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const jobs = await ScanJob.find({ workspaceId: workspace._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      scans: jobs.map((j) => ({
        id: String(j._id),
        websiteId: String(j.websiteId),
        targetUrl: j.targetUrl,
        requestedPages: j.requestedPages,
        status: j.status,
        completedPages: j.completedPages,
        failedPages: j.failedPages,
        billableEventsRecorded: j.billableEventsRecorded,
        errorCode: j.errorCode,
        errorMessage: j.errorMessage,
        startedAt: j.startedAt,
        finishedAt: j.finishedAt,
        createdAt: j.createdAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to list accessibility scans.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json(
        { error: 'Workspace session required. Enter your workspace email first.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const rawUrl = typeof body.url === 'string' ? body.url : '';
    const maxPages =
      body.maxPages !== undefined
        ? Number(body.maxPages)
        : workspace.maxPagesPerJob || 1;
    const requestKey =
      request.headers.get('idempotency-key') ||
      (typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()) ||
      null;

    const result = await executeVerifiedScanJob({
      workspace,
      rawUrl,
      maxPages,
      requestKey,
    });

    return NextResponse.json(
      {
        deduplicated: result.deduplicated,
        scanJob: {
          id: String(result.scanJob._id),
          targetUrl: result.scanJob.targetUrl,
          requestedPages: result.scanJob.requestedPages,
          status: result.scanJob.status,
          completedPages: result.scanJob.completedPages,
          failedPages: result.scanJob.failedPages,
          billableEventsRecorded: result.scanJob.billableEventsRecorded,
          errorCode: result.scanJob.errorCode,
          errorMessage: result.scanJob.errorMessage,
          startedAt: result.scanJob.startedAt,
          finishedAt: result.scanJob.finishedAt,
        },
        reports: result.reports.map((r) => ({
          id: String(r._id),
          scanJobId: String(r.scanJobId),
          pageIndex: r.pageIndex,
          pageUrl: r.pageUrl,
          finalUrl: r.finalUrl,
          pageTitle: r.pageTitle,
          status: r.status,
          durationMs: r.durationMs,
          summary: r.summary,
          aiRemediationStatus: r.aiRemediationStatus,
          error: r.error,
          usageBilling: r.usageBilling,
          createdAt: r.createdAt,
        })),
      },
      { status: result.deduplicated ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof ScanRequestError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Unexpected error executing scan.' },
      { status: 500 }
    );
  }
}
