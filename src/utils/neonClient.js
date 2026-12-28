/**
 * NEON SERVERLESS POSTGRESQL CLIENT & SCHEMA MANAGER
 * Mengelola koneksi database cloud Neon untuk users, ide konten, dan kanban cards
 */

import { neon } from "@neondatabase/serverless";

const dbUrl = import.meta.env?.VITE_NEON_DATABASE_URL || "";

export const sql = dbUrl ? neon(dbUrl) : null;
export const isNeonConfigured = Boolean(dbUrl && dbUrl.trim());

// Inisialisasi Skema Tabel Neon jika belum ada
export async function initNeonDatabaseSchema() {
  if (!sql) return { success: false, message: "Database URL belum dikonfigurasi di .env" };

  try {
    // 1. Tabel Users
    await sql`
      CREATE TABLE IF NOT EXISTS public.users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT DEFAULT '',
        role TEXT NOT NULL DEFAULT 'pegawai',
        title TEXT DEFAULT 'Social Media Specialist',
        division TEXT DEFAULT 'Social Media Division',
        badge TEXT DEFAULT 'Staff Specialist',
        avatar TEXT,
        auth_provider TEXT DEFAULT 'local',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // 2. Tabel Content Ideas
    await sql`
      CREATE TABLE IF NOT EXISTS public.content_ideas (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        concept TEXT NOT NULL,
        platform TEXT NOT NULL DEFAULT 'Instagram',
        pillar TEXT NOT NULL DEFAULT 'Edukasi Teknis',
        status TEXT NOT NULL DEFAULT 'pending',
        submitted_by TEXT NOT NULL,
        submitter_email TEXT NOT NULL,
        submitter_avatar TEXT,
        submitted_at TIMESTAMPTZ DEFAULT NOW(),
        reviewed_by TEXT,
        reviewed_at TIMESTAMPTZ,
        feedback TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // 3. Tabel Kanban Cards
    await sql`
      CREATE TABLE IF NOT EXISTS public.kanban_cards (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        pillar TEXT NOT NULL DEFAULT 'Edukasi Teknis',
        platform TEXT NOT NULL DEFAULT 'Instagram',
        status TEXT NOT NULL DEFAULT 'draft',
        scheduled_date TEXT NOT NULL,
        scheduled_time TEXT NOT NULL DEFAULT '12:00',
        assignee TEXT NOT NULL DEFAULT 'Tim Kreatif',
        priority TEXT NOT NULL DEFAULT 'Medium',
        design_url TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        tags TEXT[] DEFAULT '{}',
        comments JSONB DEFAULT '[]'::jsonb,
        needs_revision BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    console.log("✓ Skema Database Neon PostgreSQL berhasil diinisialisasi.");
    return { success: true };
  } catch (err) {
    console.error("Gagal menginisialisasi skema Neon:", err);
    return { success: false, error: err };
  }
}
