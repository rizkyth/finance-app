import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { isRevoked } from '@/lib/tokenBlacklist';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  return secret;
}

export function signToken(userId: number, email: string): string {
  return jwt.sign({ userId, email }, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: number; email: string } | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    return decoded as { userId: number; email: string };
  } catch {
    return null;
  }
}

export async function getAuthUser(req: Request) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.replace('Bearer ', '');
  // Cek apakah token sudah di-revoke (logout)
  if (isRevoked(token)) return null;
  return verifyToken(token);
}

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
