"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const navItems = [
  { href: "/", label: "Ringkasan", icon: "📊" },
  { href: "/transactions", label: "Transaksi", icon: "📝" },
  { href: "/categories", label: "Kategori", icon: "🏷️" },
  { href: "/budgets", label: "Anggaran", icon: "💰" },
];

interface SidebarProps {
  user: { name: string; email: string; image?: string } | null;
  onLogout: () => void;
}

export function Sidebar({ user, onLogout }: SidebarProps) {
  const pathname = usePathname();

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 z-40 w-64 h-screen bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-700 flex-col transition-all duration-300">
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-emerald-600 dark:text-emerald-400">
          <span>💰</span>
          <span>FinanceApp</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                isActive
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: User info + Logout */}
      <div className="p-3 border-t border-gray-100 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <Avatar className="h-9 w-9 bg-emerald-100 dark:bg-emerald-900/40">
            <AvatarFallback className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 text-left min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {user?.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user?.email}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2"
          onClick={onLogout}
        >
          <span>🚪</span> Keluar
        </Button>
      </div>
    </aside>
  );
}
