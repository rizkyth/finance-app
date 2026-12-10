import { NextRequest, NextResponse } from 'next/server';
import { query, querySingle } from '@/lib/db';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { ExecuteValues } from 'mysql2/promise';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month');

    let sql = `
      SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
             COALESCE((
               SELECT SUM(t.amount) FROM transactions t
               WHERE t.user_id = b.user_id AND t.category_id = b.category_id
                 AND t.type = 'expense' AND DATE_FORMAT(t.transaction_date, '%Y-%m') = b.month
             ), 0) as spent
      FROM budgets b
      LEFT JOIN categories c ON b.category_id = c.id AND c.user_id = ?
      WHERE b.user_id = ?
    `;
    const params: ExecuteValues = [user.userId, user.userId];

    if (month) {
      sql += ' AND b.month = ?';
      params.push(month);
    }

    sql += ' ORDER BY c.name';

    const budgets = await query<Record<string, unknown>>(sql, params);

    return NextResponse.json({ data: budgets });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const { category_id, limit_amount, month } = await req.json();

    if (!category_id || !limit_amount || limit_amount <= 0) {
      return NextResponse.json({ error: 'Field tidak lengkap atau tidak valid' }, { status: 400 });
    }
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return NextResponse.json({ error: 'Format bulan harus YYYY-MM' }, { status: 400 });
    }

    // Validate category ownership & must be expense type for budgets
    const category = await querySingle<{ id: number; type: string }>(
      'SELECT id, type FROM categories WHERE id = ? AND user_id = ?',
      [category_id, user.userId]
    );
    if (!category) {
      return NextResponse.json({ error: 'Kategori tidak valid atau tidak milik Anda' }, { status: 400 });
    }
    if (category.type !== 'expense') {
      return NextResponse.json(
        { error: 'Anggaran hanya dapat dibuat untuk kategori pengeluaran' },
        { status: 400 }
      );
    }

    // Check if budget already exists for this category and month
    const existing = await querySingle<{ id: number }>(
      'SELECT id FROM budgets WHERE user_id = ? AND category_id = ? AND month = ?',
      [user.userId, category_id, month]
    );

    if (existing) {
      await query(
        'UPDATE budgets SET limit_amount = ? WHERE id = ?',
        [limit_amount, existing.id]
      );
    } else {
      await query(
        'INSERT INTO budgets (user_id, category_id, limit_amount, month) VALUES (?, ?, ?, ?)',
        [user.userId, category_id, limit_amount, month]
      );
    }

    return NextResponse.json({ message: 'Anggaran disimpan' });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}
