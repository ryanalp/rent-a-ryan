import { NextRequest, NextResponse } from 'next/server';
import { clearAdminSessionCookie, isSameOriginRequest } from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }

  const res = NextResponse.json(
    { authenticated: false },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  clearAdminSessionCookie(res, req);
  return res;
}
