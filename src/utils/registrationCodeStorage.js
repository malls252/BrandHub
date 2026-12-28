/**
 * REGISTRATION CODE STORAGE & NEON SYNC SERVICE - COMPUTING ID
 * Pengelolaan token pendaftaran tim berdurasi 1x24 jam.
 * Hak pembuatan token dibatasi khusus untuk Reviewer Utama.
 */

import { sql, isNeonConfigured } from "../lib/neonClient.js";

export const PRIMARY_REVIEWER_EMAIL = "lead@computing.id";
const CODE_STORAGE_KEY = "computing_id_registration_code_v1";
const CODE_BROADCAST_CHANNEL = "computing_id_code_sync_channel_v1";

let broadcastChannel = null;
try {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    broadcastChannel = new BroadcastChannel(CODE_BROADCAST_CHANNEL);
  }
} catch (e) {
  console.warn("BroadcastChannel not supported for code sync:", e);
}

// Inisialisasi tabel di Neon PostgreSQL jika belum ada
let tableInitialized = false;
async function ensureTableExists() {
  if (!sql || !isNeonConfigured || tableInitialized) return;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS public.registration_codes (
        id TEXT PRIMARY KEY DEFAULT 'current_code',
        code TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        expires_at TIMESTAMPTZ NOT NULL,
        created_by TEXT DEFAULT 'Reviewer Utama'
      );
    `;
    tableInitialized = true;
  } catch (err) {
    console.warn("Gagal inisialisasi tabel registration_codes di Neon:", err);
  }
}

// Format sisa waktu dari milidetik ke teks human-readable
export function formatRemainingTime(ms) {
  if (ms <= 0) return "Kedaluwarsa";
  const totalMinutes = Math.floor(ms / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours} jam ${minutes} menit`;
  }
  return `${minutes} menit`;
}

// Ambil kode aktif saat ini dari LocalStorage
export function getActiveRegistrationCode() {
  try {
    const raw = localStorage.getItem(CODE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.code || !parsed.expiresAt) return null;

    const expiresTime = new Date(parsed.expiresAt).getTime();
    const now = Date.now();
    const remainingMs = expiresTime - now;
    const isExpired = remainingMs <= 0;

    return {
      ...parsed,
      isExpired,
      remainingMs: Math.max(0, remainingMs),
      remainingFormatted: formatRemainingTime(remainingMs),
    };
  } catch (err) {
    console.error("Gagal membaca kode registrasi dari storage:", err);
    return null;
  }
}

// Simpan kode registrasi ke LocalStorage
export function saveLocalRegistrationCode(codeObj) {
  try {
    localStorage.setItem(CODE_STORAGE_KEY, JSON.stringify(codeObj));
  } catch (err) {
    console.error("Gagal menyimpan kode registrasi lokal:", err);
  }
}

// Generate token acak 6 karakter unik berformat CID-XXXXXX
function generateRandomToken() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Tanpa karakter ambigu (0, O, 1, I)
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CID-${result}`;
}

// Generate kode pendaftaran baru (HANYA REVIEWER UTAMA)
export async function generateNewRegistrationCode(currentUser) {
  const userEmail = currentUser?.email?.trim().toLowerCase();

  // Validasi Otorisasi Ketat
  if (userEmail !== PRIMARY_REVIEWER_EMAIL) {
    return {
      success: false,
      message: `Akses ditolak: Hanya Reviewer Utama (${PRIMARY_REVIEWER_EMAIL}) yang memiliki wewenang membuat token pendaftaran.`,
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 1x24 jam

  const codeObj = {
    id: "current_code",
    code: generateRandomToken(),
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    createdBy: currentUser?.name ? `${currentUser.name} (Reviewer Utama)` : "Reviewer Utama",
  };

  // 1. Simpan Lokal
  saveLocalRegistrationCode(codeObj);

  // 2. Broadcast ke Tab Lain
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage({ type: "CODE_UPDATED", payload: codeObj });
    } catch (e) {
      console.warn("Gagal broadcast update kode:", e);
    }
  }

  // 3. Simpan ke Neon PostgreSQL
  if (sql && isNeonConfigured) {
    try {
      await ensureTableExists();
      await sql`
        INSERT INTO public.registration_codes (id, code, created_at, expires_at, created_by)
        VALUES (
          'current_code',
          ${codeObj.code},
          ${codeObj.createdAt},
          ${codeObj.expiresAt},
          ${codeObj.createdBy}
        )
        ON CONFLICT (id) DO UPDATE SET
          code = EXCLUDED.code,
          created_at = EXCLUDED.created_at,
          expires_at = EXCLUDED.expires_at,
          created_by = EXCLUDED.created_by;
      `;
      console.log("✓ Kode registrasi tersimpan di Neon PostgreSQL:", codeObj.code);
    } catch (dbErr) {
      console.warn("Gagal simpan kode registrasi ke Neon DB (tetap aktif di local):", dbErr);
    }
  }

  return {
    success: true,
    data: {
      ...codeObj,
      isExpired: false,
      remainingMs: 24 * 60 * 60 * 1000,
      remainingFormatted: "24 jam 0 menit",
    },
  };
}

// Validasi kode registrasi saat user mendaftar
export function validateRegistrationCode(inputCode) {
  if (!inputCode || typeof inputCode !== "string") {
    return {
      isValid: false,
      message: "Kode akses pendaftaran tim wajib diisi.",
    };
  }

  const active = getActiveRegistrationCode();
  if (!active || !active.code) {
    return {
      isValid: false,
      message: "Belum ada kode pendaftaran yang aktif. Silakan hubungi Reviewer Utama untuk mengaktifkan kode pendaftaran.",
    };
  }

  if (active.isExpired) {
    return {
      isValid: false,
      message: "Kode akses pendaftaran telah kedaluwarsa (melebihi batas 1x24 jam). Minta kode baru kepada Reviewer Utama.",
    };
  }

  const cleanInput = inputCode.trim().toUpperCase();
  const cleanActive = active.code.trim().toUpperCase();

  if (cleanInput !== cleanActive) {
    return {
      isValid: false,
      message: "Kode akses pendaftaran tidak sesuai. Pastikan kode yang Anda masukkan benar.",
    };
  }

  return {
    isValid: true,
    message: "Kode akses pendaftaran valid.",
  };
}

// Sinkronisasi kode dari database Neon PostgreSQL
export async function syncRegistrationCodeFromNeon() {
  if (!sql || !isNeonConfigured) return getActiveRegistrationCode();

  try {
    await ensureTableExists();
    const rows = await sql`
      SELECT id, code, created_at, expires_at, created_by
      FROM public.registration_codes
      WHERE id = 'current_code'
      LIMIT 1;
    `;

    if (rows && rows.length > 0) {
      const row = rows[0];
      const codeObj = {
        id: row.id,
        code: row.code,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
        createdBy: row.created_by,
      };
      saveLocalRegistrationCode(codeObj);
      return getActiveRegistrationCode();
    }
  } catch (err) {
    console.warn("Gagal sinkronisasi kode registrasi dari Neon:", err);
  }

  return getActiveRegistrationCode();
}

// Langganan perubahan kode antar-tab
export function subscribeToRegistrationCode(callback) {
  if (!broadcastChannel) return () => {};

  const handler = (event) => {
    if (event?.data?.type === "CODE_UPDATED" && callback) {
      callback(getActiveRegistrationCode());
    }
  };

  broadcastChannel.addEventListener("message", handler);
  return () => {
    broadcastChannel.removeEventListener("message", handler);
  };
}
