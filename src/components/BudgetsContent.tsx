'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

interface Category {
  id: number;
  name: string;
  type: string;
  icon: string;
  color: string;
}

interface Budget {
  id: number;
  limit_amount: number;
  spent: number;
  month: string;
  category_id: number;
  category_name: string;
  category_icon: string;
  category_color: string;
}

export default function BudgetsContent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getLocalMonth = (d?: Date): string => {
    const date = d || new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const currentMonth = getLocalMonth();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [form, setForm] = useState({
    category_id: '',
    limit_amount: '',
  });

  const reloadBudgets = () => {
    setLoading(true);
    setError('');
    apiFetch(`/budgets?month=${selectedMonth}`)
      .then((res) => setBudgets(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat anggaran'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    apiFetch('/categories')
      .then((res) => setCategories(res.data.filter((c: Category) => c.type === 'expense')))
      .catch(() => { /* ignore */ });
  }, []);

  useEffect(() => {
    apiFetch(`/budgets?month=${selectedMonth}`)
      .then((res) => setBudgets(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat anggaran'))
      .finally(() => setLoading(false));
  }, [selectedMonth]);

  const openAddModal = () => {
    setEditingBudget(null);
    setForm({ category_id: '', limit_amount: '' });
    setModalOpen(true);
  };

  const openEditModal = (b: Budget) => {
    setEditingBudget(b);
    setForm({
      category_id: String(b.category_id),
      limit_amount: String(b.limit_amount),
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    const payload = editingBudget
      ? { limit_amount: parseFloat(form.limit_amount) }
      : {
          category_id: parseInt(form.category_id),
          limit_amount: parseFloat(form.limit_amount),
          month: selectedMonth,
        };
    const url = editingBudget ? `/budgets/${editingBudget.id}` : '/budgets';
    const method = editingBudget ? 'PUT' : 'POST';
    apiFetch(url, { method, body: JSON.stringify(payload) })
      .then(() => {
        setModalOpen(false);
        reloadBudgets();
      })
      .catch((err) => alert(err instanceof Error ? err.message : 'Gagal menyimpan'));
  };

  const handleDelete = (id: number) => {
    if (!confirm('Yakin hapus anggaran ini?')) return;
    apiFetch(`/budgets/${id}`, { method: 'DELETE' })
      .then(() => reloadBudgets())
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

  const formatMonth = (month: string) => {
    const [year, m] = month.split('-');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${monthNames[parseInt(m) - 1]} ${year}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const totalBudget = budgets.reduce((sum, b) => sum + Number(b.limit_amount), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.spent), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pengaturan Anggaran</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Kelola batas anggaran bulanan per kategori</p>
        </div>
        <Button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700">
          + Tambah Anggaran
        </Button>
      </div>

      {/* Month Selector */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="w-8 h-8 rounded-full"
          onClick={() => {
            const d = new Date(`${selectedMonth}-01`);
            d.setMonth(d.getMonth() - 1);
            setSelectedMonth(getLocalMonth(d));
          }}
        >
          ‹
        </Button>
        <div className="text-lg font-medium text-gray-900 dark:text-white min-w-32 text-center">
          {formatMonth(selectedMonth)}
        </div>
        <Button
          variant="outline"
          size="icon"
          className="w-8 h-8 rounded-full"
          onClick={() => {
            const d = new Date(`${selectedMonth}-01`);
            d.setMonth(d.getMonth() + 1);
            setSelectedMonth(getLocalMonth(d));
          }}
        >
          ›
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Anggaran</div>
            <div className="text-xl font-bold text-emerald-600 mt-1">{formatCurrency(totalBudget)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Dipakai</div>
            <div className="text-xl font-bold text-amber-600 mt-1">{formatCurrency(totalSpent)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-sm text-gray-500 dark:text-gray-400">Sisa</div>
            <div className={`text-xl font-bold mt-1 ${totalBudget - totalSpent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totalBudget - totalSpent)}
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Budget List */}
      {budgets.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-gray-100 dark:border-slate-700">
          <div className="text-4xl mb-4">💰</div>
          <p className="text-gray-500 dark:text-gray-400">Belum ada anggaran untuk bulan ini</p>
        </div>
      ) : (
        <motion.div initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }} className="space-y-3">
          {budgets.map((b) => {
            const percentage = Math.round((Number(b.spent) / Number(b.limit_amount)) * 100);
            const isOver = percentage >= 100;
            const isWarning = percentage >= 80 && percentage < 100;
            return (
              <motion.div
                key={b.id}
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
              >
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                          style={{ backgroundColor: `${b.category_color}20` }}
                        >
                          {b.category_icon}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{b.category_name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formatCurrency(Number(b.spent))} / {formatCurrency(Number(b.limit_amount))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={isOver ? 'destructive' : isWarning ? 'default' : 'secondary'} className="text-white">
                          {percentage}%
                        </Badge>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEditModal(b)}>✏️</Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(b.id)}>🗑️</Button>
                      </div>
                    </div>
                    <Progress
                      value={Math.min(percentage, 100)}
                      className={`h-2.5 ${
                        isOver ? '[&>div]:bg-red-500' : isWarning ? '[&>div]:bg-amber-500' : '[&>div]:bg-green-500'
                      }`}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBudget ? 'Edit Anggaran' : 'Tambah Anggaran'}</DialogTitle>
            <DialogDescription>{editingBudget ? 'Perbarui batas anggaran' : 'Set batas anggaran bulanan'}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={form.category_id} onValueChange={(v) => setForm((f) => ({ ...f, category_id: v || '' }))}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.icon} {c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Batas Anggaran (Rp)</Label>
              <Input
                type="number"
                value={form.limit_amount}
                onChange={(e) => setForm((f) => ({ ...f, limit_amount: e.target.value }))}
                placeholder="Masukkan batas anggaran"
                min="1"
                className="h-10"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
                Batal
              </Button>
              <Button className="flex-1" onClick={handleSave}>
                {editingBudget ? 'Perbarui' : 'Simpan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
