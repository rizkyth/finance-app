'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Password tidak cocok');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setSuccess(data.message || 'Registrasi berhasil! Silakan login.');
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registrasi gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 flex-col justify-between p-12">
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
            Mulai kelola
            <br />
            keuanganmu hari ini.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-emerald-50/90 text-lg max-w-md"
          >
            Buat akun gratis dan dapatkan 8 kategori siap pakai untuk mulai mencatat.
          </motion.p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { n: '8+', l: 'Kategori default' },
              { n: '100%', l: 'Data terisolasi' },
            ].map((s, i) => (
              <motion.div
                key={s.l}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.35 + i * 0.1 }}
                className="rounded-xl bg-white/10 backdrop-blur-sm p-4"
              >
                <div className="text-2xl font-bold text-white">{s.n}</div>
                <div className="text-xs text-emerald-50/80 mt-1">{s.l}</div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-white/60 text-xs">
          © 2026 FinanceApp
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-sm py-4"
        >
          <Link
            href="/login"
            className="lg:hidden flex items-center justify-center gap-2 text-2xl font-bold text-emerald-600 mb-6"
          >
            💰 FinanceApp
          </Link>

          <div className="space-y-1 text-center lg:text-left">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Buat Akun Baru
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Lengkapi data di bawah untuk mendaftar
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

          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={success ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {success && (
              <div className="mt-5 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 rounded-lg text-sm">
                {success}
              </div>
            )}
          </motion.div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Nama</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Anda"
                required
                className="h-11 rounded-xl bg-white dark:bg-slate-900"
              />
            </div>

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
              <Label className="text-sm font-medium">Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                required
                minLength={6}
                className="h-11 rounded-xl bg-white dark:bg-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Konfirmasi Password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                required
                className="h-11 rounded-xl bg-white dark:bg-slate-900"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-600/25"
            >
              {loading ? 'Memproses...' : 'Daftar'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              Masuk di sini
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
