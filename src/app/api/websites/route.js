import { NextResponse } from 'next/server';
import { getActiveSessionWorkspace } from '@/lib/auth/session.js';
import { Website } from '@/lib/db/models/Website.js';
import { SsrfValidationError, validateSafePublicUrl } from '@/lib/security/ssrf.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const websites = await Website.find({ workspaceId: workspace._id })
      .sort({ updatedAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      websites: websites.map((w) => ({
        id: String(w._id),
        url: w.url,
        hostname: w.hostname,
        label: w.label || w.hostname,
        lastScanJobId: w.lastScanJobId ? String(w.lastScanJobId) : null,
        lastScannedAt: w.lastScannedAt,
        lastStatus: w.lastStatus,
        totalScans: w.totalScans || 0,
        createdAt: w.createdAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load websites.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const workspace = await getActiveSessionWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace session required.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const rawUrl = typeof body.url === 'string' ? body.url : '';
    const label = typeof body.label === 'string' ? body.label.trim().slice(0, 80) : '';

    let validated;
    try {
      validated = await validateSafePublicUrl(rawUrl);
    } catch (err) {
      const status = err instanceof SsrfValidationError ? 400 : 400;
      return NextResponse.json({ error: err.message, code: err.code }, { status });
    }

    const website = await Website.findOneAndUpdate(
      { workspaceId: workspace._id, url: validated.url },
      {
        $setOnInsert: {
          workspaceId: workspace._id,
          url: validated.url,
          hostname: validated.hostname,
        },
        $set: {
          label: label || validated.hostname,
        },
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json(
      {
        website: {
          id: String(website._id),
          url: website.url,
          hostname: website.hostname,
          label: website.label,
          lastStatus: website.lastStatus,
          totalScans: website.totalScans || 0,
          createdAt: website.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to save website.' },
      { status: 500 }
    );
  }
}
