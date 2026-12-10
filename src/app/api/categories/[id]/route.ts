import { NextRequest, NextResponse } from 'next/server';
import { getPool, query, querySingle } from '@/lib/db';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

interface CategoryRow {
  id: number;
  user_id: number;
  name: string;
  type: string;
  icon: string;
  color: string;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const category = await querySingle<CategoryRow>(
      'SELECT * FROM categories WHERE id = ? AND user_id = ?',
      [id, user.userId]
    );

    if (!category) {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ data: category });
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

    const { name, type, icon, color } = (await req.json()) as {
      name?: string;
      type?: string;
      icon?: string;
      color?: string;
    };

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Nama kategori wajib diisi' }, { status: 400 });
    }
    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json({ error: 'Jenis harus income atau expense' }, { status: 400 });
    }

    // Ambil kategori saat ini untuk membandingkan jenis
    const existing = await querySingle<CategoryRow>(
      'SELECT * FROM categories WHERE id = ? AND user_id = ?',
      [id, user.userId]
    );
    if (!existing) {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
    }

    // Jika jenis berubah, cegah jika masih dipakai transaksi/anggaran
    // agar tidak menimbulkan data tidak konsisten.
    if (existing.type !== type) {
      const usage = await querySingle<{ tx: number; budget: number }>(
        `SELECT
           (SELECT COUNT(*) FROM transactions WHERE category_id = ? AND user_id = ?) as tx,
           (SELECT COUNT(*) FROM budgets WHERE category_id = ? AND user_id = ?) as budget`,
        [id, user.userId, id, user.userId]
      );
      if (Number(usage?.tx || 0) > 0 || Number(usage?.budget || 0) > 0) {
        return NextResponse.json(
          {
            error:
              'Jenis kategori tidak dapat diubah karena masih dipakai transaksi atau anggaran',
          },
          { status: 400 }
        );
      }
    }

    await query(
      'UPDATE categories SET name = ?, type = ?, icon = ?, color = ? WHERE id = ? AND user_id = ?',
      [name.trim(), type, icon || '💰', color || '#6B7280', id, user.userId]
    );

    const category = await querySingle<CategoryRow>(
      'SELECT * FROM categories WHERE id = ? AND user_id = ?',
      [id, user.userId]
    );

    if (!category) {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ data: category, message: 'Kategori diperbarui' });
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

    const connection = await getPool().getConnection();
    try {
      await connection.beginTransaction();

      const [categories] = await connection.execute(
        'SELECT id FROM categories WHERE id = ? AND user_id = ? FOR UPDATE',
        [id, user.userId]
      );
      if (!Array.isArray(categories) || categories.length === 0) {
        await connection.rollback();
        return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
      }

      await connection.execute(
        'UPDATE transactions SET category_id = NULL WHERE category_id = ? AND user_id = ?',
        [id, user.userId]
      );

      const [result] = await connection.execute(
        'DELETE FROM categories WHERE id = ? AND user_id = ?',
        [id, user.userId]
      );
      if (!('affectedRows' in result) || result.affectedRows === 0) {
        await connection.rollback();
        return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    return NextResponse.json({ message: 'Kategori dihapus' });
  } catch {
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}
