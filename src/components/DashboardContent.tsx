'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import ChartComponent from './ChartComponent';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

interface CategoryData {
  name: string;
  color: string;
  icon: string;
  total: number;
}

interface MonthlyComparison {
  month: string;
  income: number;
  expense: number;
}

interface RecentTransaction {
  id: number;
  amount: number;
  type: string;
  notes: string;
  transaction_date: string;
  category_name: string;
  category_icon: string;
  category_color: string;
}

interface BudgetItem {
  id: number;
  limit_amount: number;
  spent: number;
  month: string;
  category_name: string;
  category_icon: string;
  category_color: string;
}

interface DashboardData {
  total_balance: number;
  total_income: number;
  total_expense: number;
  month_income: number;
  month_expense: number;
  expense_by_category: CategoryData[];
  monthly_comparison: MonthlyComparison[];
  recent_transactions: RecentTransaction[];
  budgets: BudgetItem[];
}

export default function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    apiFetch('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat data'))
      .finally(() => setLoading(false));
  }, []);

  const reload = () => {
    setLoading(true);
    setError('');
    apiFetch('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat data'))
      .finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200">
        <CardContent className="flex flex-col items-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={reload} variant="outline">Coba Lagi</Button>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatShort = (amount: number) => {
    if (amount >= 1000000) return `${(amount / 1000000).toFixed(1)}jt`;
    if (amount >= 1000) return `${Math.round(amount / 1000)}rb`;
    return String(amount);
  };

  const expenseCategories: CategoryData[] = data?.expense_by_category || [];
  const monthlyData: MonthlyComparison[] = data?.monthly_comparison || [];
  const recentTransactions: RecentTransaction[] = data?.recent_transactions || [];
  const budgets: BudgetItem[] = data?.budgets || [];

  const totalBalance = Number(data?.total_balance || 0);
  const monthIncome = Number(data?.month_income || 0);
  const monthExpense = Number(data?.month_expense || 0);

  // Build line data from monthly comparison
  const lineData = monthlyData.map((m) => ({
    label: m.month,
    value: Number(m.expense),
  }));

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Greeting */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Halo, {user?.name || 'Pengguna'} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Berikut ringkasan keuangan Anda bulan ini
        </p>
      </motion.div>

      {/* Top row: Balance Card + Line Chart + Recent */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Balance Card (Credit Card style) */}
        <motion.div variants={itemVariants} className="lg:col-span-1">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-6 text-white h-full min-h-48 flex flex-col justify-between shadow-lg shadow-emerald-500/20">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium opacity-80">Total Saldo</span>
                <span className="text-xl">💳</span>
              </div>
              <div className="text-3xl font-bold tracking-tight">
                {formatCurrency(totalBalance)}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-4 text-sm opacity-80 mb-3">
                <div>
                  <div className="opacity-70 text-xs">Pemasukan</div>
                  <div className="font-medium">{formatShort(monthIncome)}</div>
                </div>
                <div>
                  <div className="opacity-70 text-xs">Pengeluaran</div>
                  <div className="font-medium">{formatShort(monthExpense)}</div>
                </div>
              </div>
              <div className="text-xs opacity-60">
                {user?.name || 'Pemilik'}
              </div>
            </div>
            {/* Decorative circle */}
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute -right-16 top-12 w-20 h-20 rounded-full bg-white/5" />
          </div>
        </motion.div>

        {/* Spent this period - Line chart */}
        <motion.div variants={itemVariants} className="lg:col-span-1">
          <Card className="h-full border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                📈 Pengeluaran Bulanan
              </CardTitle>
              <CardDescription>6 bulan terakhir</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ChartComponent type="line" lineData={lineData} height={200} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div variants={itemVariants} className="lg:col-span-1">
          <Card className="h-full border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  📝 Transaksi Terakhir
                </CardTitle>
                <Link href="/transactions">
                  <Button variant="ghost" size="sm" className="text-xs text-emerald-600">
                    Lihat Semua
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-1">
              {recentTransactions.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">Belum ada transaksi</p>
              ) : (
                recentTransactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center gap-3 py-2.5 border-b border-gray-50 dark:border-slate-800 last:border-0"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                      style={{ backgroundColor: `${tx.category_color || '#E5E7EB'}20` }}
                    >
                      {tx.category_icon || '📦'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {tx.category_name || 'Tanpa Kategori'}
                      </div>
                      <div className="text-xs text-gray-400">{tx.transaction_date}</div>
                    </div>
                    <div className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatShort(Number(tx.amount))}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Second row: Budget status + Expense by category */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Budget Alerts */}
        {budgets.length > 0 && (
          <motion.div variants={itemVariants}>
            <Card className="border-0 shadow-sm h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  ⚠️ Status Anggaran
                </CardTitle>
                <CardDescription>Progres pengeluaran bulanan per kategori</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {budgets.map((b) => {
                  const percentage = Math.round((Number(b.spent) / Number(b.limit_amount)) * 100);
                  const isOver = percentage >= 100;
                  const isWarning = percentage >= 80 && percentage < 100;
                  return (
                    <div key={b.id}>
                      <div className="flex justify-between items-center mb-2 text-sm">
                        <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                          <span className="text-base">{b.category_icon}</span>
                          <span>{b.category_name}</span>
                        </span>
                        <span className={`text-xs font-medium ${isOver ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-emerald-500'}`}>
                          {formatCurrency(Number(b.spent))} / {formatCurrency(Number(b.limit_amount))}
                        </span>
                      </div>
                      <div className="relative">
                        <Progress
                          value={Math.min(percentage, 100)}
                          className={`h-2.5 ${isOver ? '[&>div]:bg-red-500' : isWarning ? '[&>div]:bg-amber-500' : '[&>div]:bg-emerald-500'}`}
                        />
                        {isOver && (
                          <span className="absolute -top-4 right-0 text-xs text-red-500 font-medium">
                            Over budget!
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Expense by category doughnut */}
        <motion.div variants={itemVariants}>
          <Card className="border-0 shadow-sm h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                📊 Pengeluaran per Kategori
              </CardTitle>
              <CardDescription>Bulan ini</CardDescription>
            </CardHeader>
            <CardContent>
              {expenseCategories.length === 0 ? (
                <div className="flex items-center justify-center h-48">
                  <p className="text-gray-400 text-sm">Belum ada data pengeluaran</p>
                </div>
              ) : (
                <div className="h-[280px] flex items-center justify-center">
                  <ChartComponent
                    type="doughnut"
                    data={expenseCategories}
                    total={expenseCategories.reduce((s, c) => s + Number(c.total), 0)}
                    height={280}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
