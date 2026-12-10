import { NextRequest, NextResponse } from 'next/server';
import { query, querySingle } from '@/lib/db';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

interface CategoryCheck {
  id: number;
  type: string;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const transaction = await querySingle<Record<string, unknown>>(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id AND c.user_id = ?
       WHERE t.id = ? AND t.user_id = ?`,
      [user.userId, id, user.userId]
    );

    if (!transaction) {
      return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ data: transaction });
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

    const { amount, type, category_id, payment_method, transaction_date, notes } =
      (await req.json()) as {
        amount?: number;
        type?: string;
        category_id?: number | null;
        payment_method?: string;
        transaction_date?: string;
        notes?: string;
      };

    // ── Validasi field wajib ─────────────────────────────────────────────
    // type harus 'income' atau 'expense'
    if (!type || !['income', 'expense'].includes(type)) {
      return NextResponse.json(
        { error: "Jenis transaksi harus 'income' atau 'expense'" },
        { status: 400 }
      );
    }

    // amount harus angka > 0
    const numAmount = Number(amount);
    if (amount === undefined || isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json(
        { error: 'Nominal harus berupa angka lebih dari 0' },
        { status: 400 }
      );
    }

    // transaction_date format YYYY-MM-DD
    if (!transaction_date || !/^\d{4}-\d{2}-\d{2}$/.test(transaction_date)) {
      return NextResponse.json(
        { error: 'Format tanggal tidak valid (YYYY-MM-DD)' },
        { status: 400 }
      );
    }

    // payment_method valid
    const validMethods = ['cash', 'transfer', 'card', 'ewallet', 'other'];
    const method = payment_method || 'cash';
    if (!validMethods.includes(method)) {
      return NextResponse.json(
        { error: 'Metode pembayaran tidak valid' },
        { status: 400 }
      );
    }

    // ── Validasi category ownership & type match ─────────────────────────
    if (category_id !== null && category_id !== undefined) {
      const category = await querySingle<CategoryCheck>(
        'SELECT id, type FROM categories WHERE id = ? AND user_id = ?',
        [category_id, user.userId]
      );
      if (!category) {
        return NextResponse.json(
          { error: 'Kategori tidak valid atau tidak milik Anda' },
          { status: 400 }
        );
      }
      if (category.type !== type) {
        return NextResponse.json(
          { error: 'Jenis kategori tidak cocok dengan jenis transaksi' },
          { status: 400 }
        );
      }
    }

    await query(
      'UPDATE transactions SET amount = ?, type = ?, category_id = ?, payment_method = ?, transaction_date = ?, notes = ? WHERE id = ? AND user_id = ?',
      [numAmount, type, category_id ?? null, method, transaction_date, notes ?? '', id, user.userId]
    );

    const transaction = await querySingle<Record<string, unknown>>(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id AND c.user_id = ?
       WHERE t.id = ? AND t.user_id = ?`,
      [user.userId, id, user.userId]
    );

    if (!transaction) {
      return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ data: transaction, message: 'Transaksi diperbarui' });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    await query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, user.userId]);

    return NextResponse.json({ message: 'Transaksi dihapus' });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}