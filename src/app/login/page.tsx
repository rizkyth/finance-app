'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const features = [
  { icon: '📊', text: 'Pantau arus kas & saldo real-time' },
  { icon: '💰', text: 'Kelola anggaran per kategori' },
  { icon: '📈', text: 'Grafik & laporan keuangan' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      login(data.token, data.user);
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 flex-col justify-between p-12">
        {/* decorative blobs */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute bottom-10 -left-10 w-72 h-72 rounded-full bg-emerald-300/20 blur-2xl" />

        <div className="relative z-10 flex items-center gap-2 text-white text-2xl font-bold">
          <motion.span
            initial={{ rotate: -15, scale: 0.7 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 250, delay: 0.1 }}
          >
            💰
          </motion.span>
          FinanceApp
        </div>

        <div className="relative z-10 space-y-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-4xl xl:text-5xl font-bold text-white leading-tight"
          >
            Kuasai keuangan
            <br />
            pribadimu.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-emerald-50/90 text-lg max-w-md"
          >
            Semua transaksi, anggaran, dan laporan dalam satu dashboard yang rapi & aman.
          </motion.p>

          <div className="space-y-4">
            {features.map((f, i) => (
              <motion.div
                key={f.text}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.35 + i * 0.1 }}
                className="flex items-center gap-3 text-white/90"
              >
                <span className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center text-lg backdrop-blur-sm">
                  {f.icon}
                </span>
                <span className="text-sm">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-white/60 text-xs">
          © 2026 FinanceApp
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <Link
            href="/"
            className="lg:hidden flex items-center justify-center gap-2 text-2xl font-bold text-emerald-600 mb-6"
          >
            💰 FinanceApp
          </Link>

          <div className="space-y-1 text-center lg:text-left">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Selamat datang 👋</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Masukkan email dan password untuk masuk
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={error ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {error && (
              <div className="mt-5 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg text-sm">
                {error}
              </div>
            )}
          </motion.div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
                className="h-11 rounded-xl bg-white dark:bg-slate-900"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Password</Label>
                <span className="text-xs text-emerald-600 cursor-pointer">Lupa password?</span>
              </div>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="h-11 rounded-xl bg-white dark:bg-slate-900"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-600/25"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              Daftar sekarang
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
