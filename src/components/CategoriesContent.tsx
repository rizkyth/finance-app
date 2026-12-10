'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface Category {
  id: number;
  name: string;
  type: string;
  icon: string;
  color: string;
}

export default function CategoriesContent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [form, setForm] = useState({
    name: '',
    type: 'expense' as 'income' | 'expense',
    icon: '📦',
    color: '#6B7280',
  });

  const iconOptions = [
    '📦', '💰', '💵', '🍽️', '🚗', '🛒', '🎮', '🏥', '🏠', '📱', '🎓', '✈️', '🐱', '☕', '🎁', '💪', '👗', '⚽', '📺', '🎵',
  ];

  useEffect(() => {
    apiFetch('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat kategori'))
      .finally(() => setLoading(false));
  }, []);

  const openAddModal = () => {
    setEditingCat(null);
    setForm({ name: '', type: 'expense', icon: '📦', color: '#6B7280' });
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCat(cat);
    setForm({
      name: cat.name,
      type: cat.type as 'income' | 'expense',
      icon: cat.icon,
      color: cat.color,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    const url = editingCat ? `/categories/${editingCat.id}` : '/categories';
    const method = editingCat ? 'PUT' : 'POST';
    apiFetch(url, { method, body: JSON.stringify(form) })
      .then(() => {
        setModalOpen(false);
        apiFetch('/categories')
          .then((res) => setCategories(res.data))
          .catch((err) => alert(err instanceof Error ? err.message : 'Gagal memuat ulang'));
      })
      .catch((err) => alert(err instanceof Error ? err.message : 'Gagal menyimpan'));
  };

  const handleDelete = (id: number) => {
    if (!confirm('Yakin hapus kategori ini?')) return;
    apiFetch(`/categories/${id}`, { method: 'DELETE' })
      .then(() => {
        apiFetch('/categories')
          .then((res) => setCategories(res.data))
          .catch((err) => alert(err instanceof Error ? err.message : 'Gagal memuat ulang'));
      })
      .catch((err) => alert(err instanceof Error ? err.message : 'Gagal menghapus'));
  };

  const formatColor = (hex: string) => {
    try {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, 0.2)`;
    } catch {
      return 'rgba(107, 114, 128, 0.2)';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const incomeCats = categories.filter((c) => c.type === 'income');
  const expenseCats = categories.filter((c) => c.type === 'expense');

  const gridVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25 } }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manajemen Kategori</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {incomeCats.length} kategori pemasukan & {expenseCats.length} kategori pengeluaran
          </p>
        </div>
        <Button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700">
          + Tambah Kategori
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Income Categories */}
      <div>
        <h2 className="text-lg font-bold text-green-600 mb-3 flex items-center gap-2">
          <span className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-sm">📈</span>
          Kategori Pemasukan
        </h2>
        {incomeCats.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">Belum ada kategori pemasukan</p>
        ) : (
          <motion.div variants={gridVariants} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {incomeCats.map((cat) => (
              <motion.div
                key={cat.id}
                variants={cardVariants}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
                className="bg-white dark:bg-slate-800 flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-slate-700 shadow-sm group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ backgroundColor: formatColor(cat.color) }}
                  >
                    {cat.icon}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{cat.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Pemasukan</div>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEditModal(cat)}>✏️</Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(cat.id)}>🗑️</Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Expense Categories */}
      <div>
        <h2 className="text-lg font-bold text-red-600 mb-3 flex items-center gap-2">
          <span className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-sm">📉</span>
          Kategori Pengeluaran
        </h2>
        {expenseCats.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">Belum ada kategori pengeluaran</p>
        ) : (
          <motion.div variants={gridVariants} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {expenseCats.map((cat) => (
              <motion.div
                key={cat.id}
                variants={cardVariants}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
                className="bg-white dark:bg-slate-800 flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-slate-700 shadow-sm group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ backgroundColor: formatColor(cat.color) }}
                  >
                    {cat.icon}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{cat.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Pengeluaran</div>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEditModal(cat)}>✏️</Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(cat.id)}>🗑️</Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle>
            <DialogDescription>{editingCat ? 'Perbarui detail kategori' : 'Buat kategori baru'}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nama</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Nama kategori"
                className="h-10"
              />
            </div>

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

            <div>
              <Label className="mb-2">Ikon</Label>
              <div className="grid grid-cols-5 gap-2">
                {iconOptions.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, icon: ic }))}
                    className={`h-12 rounded-lg text-xl flex items-center justify-center border-2 transition ${
                      form.icon === ic
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30'
                        : 'border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2">Warna</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                  className="h-10 w-10 rounded cursor-pointer"
                />
                <div
                  className="flex-1 h-10 rounded-lg flex items-center justify-center text-sm font-medium text-white"
                  style={{ backgroundColor: form.color }}
                >
                  {form.color}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
                Batal
              </Button>
              <Button className="flex-1" onClick={handleSave}>
                {editingCat ? 'Perbarui' : 'Simpan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
