import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';

interface ExportRow {
  transaction_date: unknown;
  type: string;
  category: string | null;
  amount: string | number;
  payment_method: string | null;
  notes: string | null;
}

/**
 * Escape satu sel CSV teks.
 * - Mengurutkan tanda kutip ganda menjadi "" (RFC 4180)
 * - Menetralkan formula injection: karakter = + - @ { } ! $ di awal (setelah whitespace/control chars)
 *   dengan menambahkan tab di depan agar tidak diinterpretasi spreadsheet
 *   sebagai formula saat dibuka Excel/LibreOffice.
 * Selalu dikembalikan terbungkus kutip ganda.
 */
function escapeCsvCell(value: unknown): string {
  let s = value == null ? '' : String(value);

  // Netralisasi formula injection: cek karakter formula setelah trim whitespace/control chars
  // Control chars: \t \n \r \v \f (ASCII < 32) + spasi
  const trimmed = s.replace(/^[\s\u0000-\u001F]+/, '');
  if (/^[=+\-@{}!$]/.test(trimmed)) {
    s = `\t${s}`;
  }

  s = s.replace(/"/g, '""');
  return `"${s}"`;
}

/**
 * Escape nilai numerik untuk CSV.
 * - Angka valid (finite) dikembalikan sebagai string tanpa kutip (valid per RFC 4180).
 * - NaN / Infinity / non-number di-escape sebagai teks biasa (dengan kutip).
 */
function escapeCsvNumber(value: unknown): string {
  const n = Number(value);
  return Number.isFinite(n) ? String(n) : escapeCsvCell(value);
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const type = searchParams.get('type');
    const categoryId = searchParams.get('category_id');
    const search = searchParams.get('search');

    let sql = `
      SELECT
        t.transaction_date,
        t.type,
        c.name as category,
        t.amount,
        t.payment_method,
        t.notes
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id AND c.user_id = ?
      WHERE t.user_id = ?
    `;
    const params: (string | number)[] = [user.userId, user.userId];

    if (startDate) {
      sql += ' AND t.transaction_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND t.transaction_date <= ?';
      params.push(endDate);
    }
    if (type && ['income', 'expense'].includes(type)) {
      sql += ' AND t.type = ?';
      params.push(type);
    }
    if (categoryId) {
      sql += ' AND t.category_id = ?';
      params.push(categoryId);
    }
    if (search) {
      sql += ' AND t.notes LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY t.transaction_date DESC';

    const transactions = await query<ExportRow>(sql, params);

    // Format tanggal → YYYY-MM-DD.
    // mysql2 mengembalikan kolom DATE/DATETIME sebagai objek Date (bisa juga string).
    const fmtDate = (d: unknown): string => {
      if (!d) return '';
      if (d instanceof Date) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      }
      const s = String(d);
      const m2 = s.match(/^(\d{4}-\d{2}-\d{2})/);
      return m2 ? m2[1] : s;
    };

    const headers = ['Tanggal', 'Jenis', 'Kategori', 'Nominal', 'Metode', 'Catatan'];
    const rows: string[][] = transactions.map((t) => [
      escapeCsvCell(fmtDate(t.transaction_date)),
      escapeCsvCell(t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'),
      escapeCsvCell(t.category || 'Tanpa Kategori'),
      escapeCsvNumber(t.amount),
      escapeCsvCell(t.payment_method || '-'),
      escapeCsvCell(t.notes || ''),
    ]);

    const allRows: string[][] = [headers.map((h) => escapeCsvCell(h)), ...rows];
    const csvContent = allRows.map((row) => row.join(',')).join('\r\n');

    // BOM untuk kompatibilitas Excel
    const csvWithBom = `\uFEFF${csvContent}`;

    return new NextResponse(csvWithBom, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="laporan-transaksi-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    console.error('Export error:', err);
    return NextResponse.json({ error: 'Gagal mengekspor transaksi' }, { status: 500 });
  }
}
