'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/ui/sidebar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const mobileNavItems = [
  { href: '/', label: 'Ringkasan', icon: '📊' },
  { href: '/transactions', label: 'Transaksi', icon: '📝' },
  { href: '/categories', label: 'Kategori', icon: '🏷️' },
  { href: '/budgets', label: 'Anggaran', icon: '💰' },
];

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    router.push('/login');
    router.refresh();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/transactions?search=${encodeURIComponent(q)}` : '/transactions');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      {/* Sidebar (desktop only) */}
      <Sidebar user={user ? { name: user.name, email: user.email } : null} onLogout={handleLogout} />

      {/* Main area (offset by sidebar on desktop only) */}
      <div className="lg:ml-64 flex flex-col min-h-screen pb-16 lg:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            {/* Mobile logo */}
            <Link
              href="/"
              className="lg:hidden flex items-center gap-2 text-lg font-bold text-emerald-600 dark:text-emerald-400"
            >
              <span>💰</span>
              <span>FinanceApp</span>
            </Link>

            {/* Search */}
            <div className="flex-1 max-w-lg hidden sm:block">
              <form onSubmit={handleSearch} className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari transaksi / catatan..."
                  className="pl-10 h-10 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 rounded-xl"
                />
              </form>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-xl h-10 w-10"
                onClick={() => router.push('/budgets')}
                aria-label="Notifikasi anggaran"
                title="Lihat status anggaran"
              >
                <span className="text-lg">🔔</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl h-10 w-10"
                onClick={() => document.documentElement.classList.toggle('dark')}
                aria-label="Ganti tema"
                title="Ganti tema terang/gelap"
              >
                <span className="text-lg">🌐</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 sm:px-6 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800">
        <div className="flex items-center justify-around h-16">
          {mobileNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
