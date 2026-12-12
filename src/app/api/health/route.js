import { NextResponse } from 'next/server';
import { connectDB, isDbConnected } from '@/lib/db/connect.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  let dbStatus = 'unconfigured';
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      dbStatus = isDbConnected() ? 'connected' : 'disconnected';
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          service: 'pageproof',
          db: 'error',
          error: err?.message || 'Database connection failed',
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    service: 'pageproof',
    db: dbStatus,
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    ollamaConfigured: Boolean(process.env.OLLAMA_BASE_URL),
    timestamp: new Date().toISOString(),
  });
}
