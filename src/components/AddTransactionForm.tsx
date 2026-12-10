'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Category {
  id: number;
  name: string;
  type: string;
  icon: string;
  color: string;
}

export default function AddTransactionForm() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    apiFetch('/transactions', {
      method: 'POST',
      body: JSON.stringify({
        amount: parseFloat(form.amount),
        type: form.type,
        category_id: form.category_id ? parseInt(form.category_id) : null,
        payment_method: form.payment_method,
        transaction_date: form.transaction_date,
        notes: form.notes,
      }),
    })
      .then(() => {
        setSuccess('Transaksi berhasil dicatat! 🎉');
        setTimeout(() => router.push('/transactions'), 1500);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi'))
      .finally(() => setSaving(false));
  };

  const filteredCategories = categories.filter((c) => c.type === form.type);

  const formatCurrency = (amount: string) => {
    if (!amount) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="max-w-2xl mx-auto"
    >
      <div className="mb-6">
        <Link href="/transactions" className="text-sm text-emerald-600 hover:text-emerald-500 mb-2 inline-block">
          ← Kembali ke Daftar Transaksi
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Catat Transaksi</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Inputkan pemasukan atau pengeluaran Anda</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 space-y-5">
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm"
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 rounded-lg text-sm"
          >
            {success}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type Selector */}
          <div>
            <Label className="mb-2">Jenis Arus Kas</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: 'income', category_id: '' }))}
                className={`flex-1 py-4 rounded-xl text-center border-2 transition ${
                  form.type === 'income'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                    : 'border-gray-200 dark:border-slate-600 hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-1">💵</div>
                <div className={`text-sm font-medium ${form.type === 'income' ? 'text-green-600' : 'text-gray-500 dark:text-gray-400'}`}>
                  Pemasukan
                </div>
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: 'expense', category_id: '' }))}
                className={`flex-1 py-4 rounded-xl text-center border-2 transition ${
                  form.type === 'expense'
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/30'
                    : 'border-gray-200 dark:border-slate-600 hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-1">📉</div>
                <div className={`text-sm font-medium ${form.type === 'expense' ? 'text-red-600' : 'text-gray-500 dark:text-gray-400'}`}>
                  Pengeluaran
                </div>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label>
              Nominal
              <span className="ml-2 text-xs font-normal text-gray-400">({formatCurrency(form.amount)})</span>
            </Label>
            <Input
              type="number"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              placeholder="0"
              min="0"
              step="0.01"
              className="h-11 text-lg font-medium"
            />
          </div>

          {/* Category */}
          <div>
            <Label className="mb-2">Kategori</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredCategories.map((cat) => (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setForm((f) => ({ ...f, category_id: String(cat.id) }))}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 text-left transition ${
                    form.category_id === String(cat.id)
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30'
                      : 'border-gray-100 dark:border-slate-700 hover:border-gray-200 dark:hover:border-slate-600'
                  }`}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{cat.name}</span>
                </motion.button>
              ))}
            </div>
            <Link href="/categories" className="text-sm text-emerald-600 hover:text-emerald-500 mt-2 inline-block">
              + Tambah kategori baru
            </Link>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <Select
                value={form.payment_method}
                onValueChange={(v) => setForm((f) => ({ ...f, payment_method: v || 'cash' }))}
              >
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">💵 Tunai</SelectItem>
                  <SelectItem value="transfer">🏦 Transfer</SelectItem>
                  <SelectItem value="card">💳 Kartu Kredit/Debit</SelectItem>
                  <SelectItem value="ewallet">📱 E-Wallet</SelectItem>
                  <SelectItem value="other">📦 Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>
              Catatan <span className="text-xs text-gray-400">(opsional)</span>
            </Label>
            <Input
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Contoh: Belanja bulanan di supermarket"
              className="h-10"
            />
          </div>

          <Button
            type="submit"
            disabled={saving || !form.amount}
            className="w-full h-11 text-lg font-bold bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/25"
          >
            {saving ? 'Menyimpan...' : '💾 Simpan Transaksi'}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}
