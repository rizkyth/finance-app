import { createHash } from 'crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

/**
 * File-based token blacklist untuk revokasi token pada logout.
 * Menyimpan hash SHA-256 dari token dalam file JSON agar persist
 * antar restart server (tidak hilang saat server di-restart).
 *
 * Catatan: penyimpanan file hanya valid untuk deployment single-instance.
 * Untuk multi-instance production, ganti dengan shared storage (Redis).
 */

const DATA_DIR = join(process.cwd(), 'data');
const BLACKLIST_FILE = join(DATA_DIR, 'token_blacklist.json');

// In-memory cache untuk performa
let blacklist: Set<string> | null = null;

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadBlacklist(): Set<string> {
  if (blacklist) return blacklist;
  ensureDataDir();
  if (existsSync(BLACKLIST_FILE)) {
    try {
      const raw = readFileSync(BLACKLIST_FILE, 'utf-8');
      const arr: unknown = JSON.parse(raw);
      blacklist = new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : []);
    } catch {
      blacklist = new Set();
    }
  } else {
    blacklist = new Set();
  }
  return blacklist;
}

function persist(): void {
  if (!blacklist) return;
  ensureDataDir();
  writeFileSync(BLACKLIST_FILE, JSON.stringify(Array.from(blacklist)));
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Tambah token ke blacklist (persist ke disk). */
export function revokeToken(token: string): void {
  const set = loadBlacklist();
  set.add(hashToken(token));
  persist();
}

/** Cek apakah token sudah di-revoke. */
export function isRevoked(token: string): boolean {
  return loadBlacklist().has(hashToken(token));
}
