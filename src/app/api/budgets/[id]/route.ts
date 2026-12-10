import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    await query('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, user.userId]);

    return NextResponse.json({ message: 'Anggaran dihapus' });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const { limit_amount } = await req.json();

    if (!limit_amount || limit_amount <= 0) {
      return NextResponse.json({ error: 'Jumlah anggaran tidak valid' }, { status: 400 });
    }

    await query('UPDATE budgets SET limit_amount = ? WHERE id = ? AND user_id = ?', [
      limit_amount,
      id,
      user.userId,
    ]);

    return NextResponse.json({ message: 'Anggaran diperbarui' });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}
