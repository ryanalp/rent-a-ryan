import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createAdminSessionToken,
  isAdminPasswordConfigured,
  isSameOriginRequest,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

const LoginSchema = z.object({
  password: z.string().min(1, 'Please enter the admin password.').max(200),
});

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }

  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD is not configured on the server.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Password is required.' },
      { status: 400 }
    );
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    return NextResponse.json(
      { error: 'Wrong passcode. Ryan is squinting suspiciously at you.' },
      { status: 401 }
    );
  }

  const token = createAdminSessionToken();
  const res = NextResponse.json(
    { authenticated: true },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  setAdminSessionCookie(res, req, token);
  return res;
}
