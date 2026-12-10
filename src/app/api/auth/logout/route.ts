import { NextResponse } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { revokeToken } from '@/lib/tokenBlacklist';

export async function POST(req: Request) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorizedResponse();
  }

  const user = await getAuthUser(req);
  if (!user) return unauthorizedResponse();

  const token = authHeader.replace('Bearer ', '');
  revokeToken(token);

  return NextResponse.json({ message: 'Logout berhasil' });
}
