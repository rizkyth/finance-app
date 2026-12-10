'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

interface Category {
  id: number;
  name: string;
  type: string;
  icon: string;
  color: string;
}

interface Transaction {
  id: number;
  amount: number;
  type: string;
  notes: string;
  transaction_date: string;
  payment_method: string;
  category_id: number;
  category_name: string;
  category_icon: string;
  category_color: string;
}

export default function TransactionsContent() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchNotes, setSearchNotes] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('search') || '';
    }
    return '';
  });
  const [showFilters, setShowFilters] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!new URLSearchParams(window.location.search).get('search');
    }
    return false;
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [form, setForm] = useState({
    amount: '',
    type: 'expense' as 'income' | 'expense',
    category_id: '',
    payment_method: 'cash',
    transaction_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    apiFetch('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => { /* ignore */ });
  }, []);

  useEffect(() => {
    let path = '/transactions?';
    if (filterType !== 'all') path += `type=${filterType}&`;
    if (filterCategory !== 'all') path += `category_id=${filterCategory}&`;
    if (startDate) path += `start_date=${startDate}&`;
    if (endDate) path += `end_date=${endDate}&`;
    if (searchNotes) path += `search=${encodeURIComponent(searchNotes)}&`;

    apiFetch(path)
      .then((res) => setTransactions(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat transaksi'))
      .finally(() => setLoading(false));
  }, [filterType, filterCategory, startDate, endDate, searchNotes]);

  const reloadTransactions = useCallback(() => {
    setLoading(true);
    setError('');
    let path = '/transactions?';
    if (filterType !== 'all') path += `type=${filterType}&`;
    if (filterCategory !== 'all') path += `category_id=${filterCategory}&`;
    if (startDate) path += `start_date=${startDate}&`;
    if (endDate) path += `end_date=${endDate}&`;
    if (searchNotes) path += `search=${encodeURIComponent(searchNotes)}&`;

    apiFetch(path)
      .then((res) => setTransactions(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat transaksi'))
      .finally(() => setLoading(false));
  }, [filterType, filterCategory, startDate, endDate, searchNotes]);

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      let path = '/api/transactions/export?';
      if (filterType !== 'all') path += `type=${filterType}&`;
      if (filterCategory !== 'all') path += `category_id=${filterCategory}&`;
      if (startDate) path += `start_date=${startDate}&`;
      if (endDate) path += `end_date=${endDate}&`;
      if (searchNotes) path += `search=${encodeURIComponent(searchNotes)}&`;
      path = path.replace(/&$/, '');

      const res = await fetch(path, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Gagal export');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert('Gagal mengunduh laporan CSV');
    }
  };

  const openAddModal = () => {
    setEditingTx(null);
    setForm({
      amount: '',
      type: 'expense',
      category_id: '',
      payment_method: 'cash',
      transaction_date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setForm({
      amount: String(tx.amount),
      type: tx.type as 'income' | 'expense',
      category_id: tx.category_id ? String(tx.category_id) : '',
      payment_method: tx.payment_method,
      transaction_date: tx.transaction_date,
      notes: tx.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    const payload = {
      amount: parseFloat(form.amount),
      type: form.type,
      category_id: form.category_id ? parseInt(form.category_id) : null,
      payment_method: form.payment_method,
      transaction_date: form.transaction_date,
      notes: form.notes,
    };
    const url = editingTx ? `/transactions/${editingTx.id}` : '/transactions';
    const method = editingTx ? 'PUT' : 'POST';
    apiFetch(url, { method, body: JSON.stringify(payload) })
      .then(() => {
        setModalOpen(false);
        reloadTransactions();
      })
      .catch((err) => alert(err instanceof Error ? err.message : 'Gagal menyimpan'));
  };

  const handleDelete = (id: number) => {
    if (!confirm('Yakin hapus transaksi ini?')) return;
    apiFetch(`/transactions/${id}`, { method: 'DELETE' })
      .then(() => reloadTransactions())
      .catch((err) => alert(err instanceof Error ? err.message : 'Gagal menghapus'));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const paymentMethods: Record<string, string> = {
    cash: '💵 Tunai',
    transfer: '🏦 Transfer',
    card: '💳 Kartu',
    ewallet: '📱 E-Wallet',
    other: '📦 Lainnya',
  };

  const hasActiveFilters =
    filterType !== 'all' || filterCategory !== 'all' || !!startDate || !!endDate || !!searchNotes;

  const activeFilterLabels: string[] = [];
  if (filterType !== 'all') activeFilterLabels.push(filterType === 'income' ? 'Pemasukan' : 'Pengeluaran');
  if (filterCategory !== 'all') {
    const cat = categories.find((c) => String(c.id) === filterCategory);
    activeFilterLabels.push(cat ? `${cat.icon} ${cat.name}` : `Kategori #${filterCategory}`);
  }
  if (startDate) activeFilterLabels.push(`Dari ${startDate}`);
  if (endDate) activeFilterLabels.push(`Sampai ${endDate}`);
  if (searchNotes) activeFilterLabels.push(`"${searchNotes}"`);

  const resetFilters = () => {
    setFilterType('all');
    setFilterCategory('all');
    setStartDate('');
    setEndDate('');
    setSearchNotes('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Daftar Transaksi</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{transactions.length} transaksi ditemukan</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleExportCSV} variant="outline" className="gap-2">
            📥 Export CSV
          </Button>
          <Button onClick={() => setShowFilters(!showFilters)} variant="outline">
            {showFilters ? 'Sembunyikan Filter' : 'Tampilkan Filter'}
          </Button>
          <Button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700">
            + Tambah Transaksi
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">Jenis</Label>
                <Select value={filterType} onValueChange={(v) => setFilterType(v || 'all')}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    <SelectItem value="income">Pemasukan</SelectItem>
                    <SelectItem value="expense">Pengeluaran</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Kategori</Label>
                <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v || 'all')}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.icon} {c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Dari Tanggal</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-9" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Sampai Tanggal</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-9" />
              </div>

              <div className="sm:col-span-2 lg:col-span-4 space-y-2">
                <Label className="text-xs">Cari Catatan</Label>
                <Input
                  placeholder="Ketik kata kunci..."
                  value={searchNotes}
                  onChange={(e) => setSearchNotes(e.target.value)}
                  className="h-9"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                  onClick={resetFilters}
                >
                  ↺ Reset Filter
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

       {error && (
         <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm">
           {error}
         </div>
       )}

       {hasActiveFilters && (
         <div className="flex flex-wrap items-center gap-2">
           <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
             Filter aktif:
           </span>
           {activeFilterLabels.map((label) => (
             <button
               key={label}
               type="button"
               onClick={resetFilters}
               className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 transition-colors"
             >
               {label} ✕
             </button>
           ))}
           <Button variant="ghost" size="sm" className="text-xs text-red-600 hover:text-red-700" onClick={resetFilters}>
             Hapus semua
           </Button>
         </div>
       )}

      {transactions.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-gray-100 dark:border-slate-700">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-gray-500 dark:text-gray-400">Belum ada transaksi</p>
        </div>
      ) : (
        <>
          {/* Mobile card view */}
          <div className="sm:hidden space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-slate-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${tx.category_color || '#E5E7EB'}20` }}
                    >
                      {tx.category_icon || '📦'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {tx.category_name || 'Tanpa Kategori'}
                      </div>
                      <div className="text-xs text-gray-400">{tx.transaction_date}</div>
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(Number(tx.amount))}
                  </div>
                </div>
                {tx.notes && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{tx.notes}</div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {paymentMethods[tx.payment_method] || tx.payment_method}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => openEditModal(tx)}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDelete(tx.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="hidden sm:block bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Metode</TableHead>
                    <TableHead>Catatan</TableHead>
                    <TableHead className="text-right">Nominal</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="text-sm whitespace-nowrap">{tx.transaction_date}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                            style={{ backgroundColor: `${tx.category_color || '#E5E7EB'}20` }}
                          >
                            {tx.category_icon || '📦'}
                          </div>
                          <span className="text-sm">{tx.category_name || 'Tanpa Kategori'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {paymentMethods[tx.payment_method] || tx.payment_method}
                      </TableCell>
                      <TableCell className="text-sm text-gray-500 max-w-xs truncate">{tx.notes || '-'}</TableCell>
                      <TableCell className={`text-sm font-bold text-right ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(Number(tx.amount))}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => openEditModal(tx)}>
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" className="h-7 text-xs text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleDelete(tx.id)}>
                            Hapus
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTx ? 'Edit Transaksi' : 'Tambah Transaksi'}</DialogTitle>
            <DialogDescription>
              {editingTx ? 'Perbarui detail transaksi' : 'Inputkan transaksi baru'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label className="mb-2">Jenis</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type: 'income' }))}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium border-2 transition ${
                    form.type === 'income'
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-600'
                      : 'border-gray-200 dark:border-slate-600 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  💵 Pemasukan
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type: 'expense' }))}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium border-2 transition ${
                    form.type === 'expense'
                      ? 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-600'
                      : 'border-gray-200 dark:border-slate-600 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  📉 Pengeluaran
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Nominal (Rp)</Label>
              <Input
                type="number"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                placeholder="Masukkan nominal"
                min="0"
                step="0.01"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={form.category_id} onValueChange={(v) => setForm((f) => ({ ...f, category_id: v || '' }))}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>
                  {categories.filter((c) => c.type === form.type).map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.icon} {c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tanggal</Label>
              <Input
                type="date"
                value={form.transaction_date}
                onChange={(e) => setForm((f) => ({ ...f, transaction_date: e.target.value }))}
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label>Metode Pembayaran</Label>
              <Select value={form.payment_method} onValueChange={(v) => setForm((f) => ({ ...f, payment_method: v || 'cash' }))}>
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">💵 Tunai</SelectItem>
                  <SelectItem value="transfer">🏦 Transfer</SelectItem>
                  <SelectItem value="card">💳 Kartu</SelectItem>
                  <SelectItem value="ewallet">📱 E-Wallet</SelectItem>
                  <SelectItem value="other">📦 Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Catatan</Label>
              <Input
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Catatan tambahan (opsional)"
                className="h-10"
              />
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
                Batal
              </Button>
              <Button className="flex-1" onClick={handleSave}>
                {editingTx ? 'Perbarui' : 'Simpan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
