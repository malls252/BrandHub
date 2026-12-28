/**
 * CONTENT IDEAS STORAGE & NEON DATABASE BROADCAST SERVICE - COMPUTING ID
 * Sinkronisasi realtime LocalStorage, BroadcastChannel, dan Neon.tech PostgreSQL untuk pengajuan ide konten.
 */

import { initialContentIdeas } from "../data/initialIdeasData";
import { sql, isNeonConfigured } from "../lib/neonClient";

const IDEAS_STORAGE_KEY = "computing_id_content_ideas_v1";
const IDEAS_BROADCAST_CHANNEL = "computing_id_ideas_sync_channel_v1";

let channel = null;
try {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    channel = new BroadcastChannel(IDEAS_BROADCAST_CHANNEL);
  }
} catch (e) {
  console.warn("BroadcastChannel not supported for ideas sync:", e);
}

export function getStoredContentIdeas() {
  try {
    const raw = localStorage.getItem(IDEAS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(IDEAS_STORAGE_KEY, JSON.stringify([]));
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading stored content ideas:", err);
    return [];
  }
}

export function saveStoredContentIdeas(ideas) {
  try {
    localStorage.setItem(IDEAS_STORAGE_KEY, JSON.stringify(ideas));
  } catch (err) {
    console.error("Error saving content ideas to storage:", err);
  }
}

// Simpan atau Update 1 ide ke Neon PostgreSQL Database
export async function saveIdeaToNeon(idea) {
  if (!sql || !isNeonConfigured) return;
  try {
    await sql`
      INSERT INTO public.content_ideas (
        id, title, description, pillar, platform, author, author_role, status, admin_note,
        created_at, reviewed_at, reviewed_by, updated_at
      ) VALUES (
        ${idea.id},
        ${idea.title},
        ${idea.description || ""},
        ${idea.pillar || "Edukasi"},
        ${idea.platform || "Instagram"},
        ${idea.author || "Tim Kreatif"},
        ${idea.authorRole || "pegawai"},
        ${idea.status || "pending"},
        ${idea.adminNote || ""},
        ${idea.createdAt || new Date().toISOString()},
        ${idea.reviewedAt || null},
        ${idea.reviewedBy || null},
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        pillar = EXCLUDED.pillar,
        platform = EXCLUDED.platform,
        author = EXCLUDED.author,
        author_role = EXCLUDED.author_role,
        status = EXCLUDED.status,
        admin_note = EXCLUDED.admin_note,
        reviewed_at = EXCLUDED.reviewed_at,
        reviewed_by = EXCLUDED.reviewed_by,
        updated_at = NOW();
    `;
    console.log("✓ Ide konten tersimpan di Neon PostgreSQL:", idea.title);
  } catch (err) {
    console.warn("Gagal simpan ide ke Neon DB (tetap tersimpan di local):", err);
  }
}

// Hapus ide dari Neon PostgreSQL
export async function deleteIdeaFromNeon(ideaId) {
  if (!sql || !isNeonConfigured) return;
  try {
    await sql`DELETE FROM public.content_ideas WHERE id = ${ideaId};`;
    console.log("✓ Ide konten terhapus dari Neon PostgreSQL:", ideaId);
  } catch (err) {
    console.warn("Gagal hapus ide dari Neon DB:", err);
  }
}

// Sinkronisasi seluruh ide dari Neon PostgreSQL Database
export async function syncIdeasFromNeon() {
  if (!sql || !isNeonConfigured) return getStoredContentIdeas();
  try {
    const dbIdeas = await sql`
      SELECT id, title, description, pillar, platform, author, author_role, status, admin_note,
             created_at, reviewed_at, reviewed_by
      FROM public.content_ideas
      ORDER BY created_at DESC;
    `;

    if (dbIdeas && Array.isArray(dbIdeas) && dbIdeas.length > 0) {
      const formatted = dbIdeas.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        pillar: row.pillar,
        platform: row.platform,
        author: row.author,
        authorRole: row.author_role || "pegawai",
        status: row.status,
        adminNote: row.admin_note || "",
        createdAt: row.created_at,
        reviewedAt: row.reviewed_at,
        reviewedBy: row.reviewed_by,
      }));

      saveStoredContentIdeas(formatted);
      return formatted;
    }
  } catch (err) {
    console.warn("Neon ideas sync fallback to local:", err);
  }
  return getStoredContentIdeas();
}

export function broadcastIdeasChange(type, payload) {
  if (channel) {
    try {
      channel.postMessage({ type, payload, timestamp: Date.now() });
    } catch (e) {
      console.warn("Error broadcasting ideas change:", e);
    }
  }
}

export function subscribeToIdeasSync(callback) {
  if (!channel) return () => {};

  const handler = (event) => {
    if (event?.data && callback) {
      callback(event.data);
    }
  };

  channel.addEventListener("message", handler);
  return () => {
    channel.removeEventListener("message", handler);
  };
}
