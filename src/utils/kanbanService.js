/**
 * KANBAN REALTIME SERVICE - COMPUTING ID BRAND HUB
 * Menghubungkan Content Planner dengan Neon.tech Serverless PostgreSQL.
 * Mengelola sinkronisasi realtime penuh untuk ADD, UPDATE, STATUS CHANGE (termasuk REVISI), REMOVE, dan KOMENTAR REVIEW.
 */

import { sql, isNeonConfigured } from "../lib/neonClient";
import { getStoredKanbanCards, saveStoredKanbanCards, resetStoredKanbanCards } from "./storage";
import { initialKanbanCards } from "../data/initialKanbanData";

const STORAGE_KEY = "computing_id_brand_hub_kanban_cards_v1";

// Broadcast Channel untuk sinkronisasi instan 0ms antar-tab browser lokal
const localChannel =
  typeof window !== "undefined" && window.BroadcastChannel
    ? new BroadcastChannel("computing_id_neon_sync_channel_v1")
    : null;

let isSchemaMigrated = false;

/**
 * Memastikan tabel Neon PostgreSQL memiliki kolom dan check constraint yang mendukung status 'revision', comments, dan needs_revision.
 */
export async function ensureNeonSchema() {
  if (isSchemaMigrated || !isNeonConfigured || !sql) return;

  try {
    // 1. Buat tabel jika belum ada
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

    // 2. Perbarui kolom dan constraint status agar mencakup 'revision'
    await sql`
      DO $$ 
      BEGIN 
        -- Hapus constraint status lama jika ada
        ALTER TABLE public.kanban_cards DROP CONSTRAINT IF EXISTS kanban_cards_status_check;
        
        -- Pasang constraint status baru yang mengizinkan 'revision'
        ALTER TABLE public.kanban_cards ADD CONSTRAINT kanban_cards_status_check 
          CHECK (status IN ('draft', 'review', 'revision', 'ready', 'published'));
          
        -- Tambahkan kolom comments jika belum ada
        ALTER TABLE public.kanban_cards ADD COLUMN IF NOT EXISTS comments JSONB DEFAULT '[]'::jsonb;
        
        -- Tambahkan kolom needs_revision jika belum ada
        ALTER TABLE public.kanban_cards ADD COLUMN IF NOT EXISTS needs_revision BOOLEAN DEFAULT FALSE;
      EXCEPTION
        WHEN OTHERS THEN 
          NULL;
      END $$;
    `;

    isSchemaMigrated = true;
  } catch (err) {
    console.warn("[Neon Schema Auto-Migration Notice]:", err);
  }
}

// Konverter format database snake_case <-> frontend camelCase
export function fromDbRow(row) {
  if (!row) return null;
  let parsedComments = [];
  if (Array.isArray(row.comments)) {
    parsedComments = row.comments;
  } else if (typeof row.comments === "string") {
    try {
      const parsed = JSON.parse(row.comments);
      if (Array.isArray(parsed)) {
        parsedComments = parsed;
      }
    } catch {
      parsedComments = [];
    }
  }

  // Tentukan nilai needsRevision
  const isRevision = row.status === "revision" || Boolean(row.needs_revision);

  return {
    id: row.id,
    title: row.title,
    pillar: row.pillar || "Edukasi Teknis",
    platform: row.platform || "Instagram",
    status: row.status || "draft",
    scheduledDate: row.scheduled_date || new Date().toISOString().split("T")[0],
    scheduledTime: row.scheduled_time || "12:00",
    assignee: row.assignee || "Tim Kreatif",
    priority: row.priority || "Medium",
    designUrl: row.design_url || "",
    notes: row.notes || "",
    tags: Array.isArray(row.tags) ? row.tags : [],
    comments: parsedComments,
    needsRevision: isRevision,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Mengambil daftar seluruh kartu dari database Neon PostgreSQL / LocalStorage
 */
export async function fetchAllKanbanCards() {
  if (isNeonConfigured && sql) {
    await ensureNeonSchema();
    try {
      const rows = await sql`
        SELECT * FROM public.kanban_cards 
        ORDER BY created_at DESC;
      `;

      if (rows && rows.length > 0) {
        const mapped = rows.map(fromDbRow);
        saveStoredKanbanCards(mapped);
        return mapped;
      } else {
        // Jika Neon DB masih kosong, seed dengan data awal agar sinkron di cloud
        const initialCards = getStoredKanbanCards() || initialKanbanCards;
        for (const card of initialCards) {
          const commentsJson = JSON.stringify(card.comments || []);
          await sql`
            INSERT INTO public.kanban_cards (
              id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags, comments, needs_revision
            ) VALUES (
              ${card.id},
              ${card.title},
              ${card.pillar || "Edukasi Teknis"},
              ${card.platform || "Instagram"},
              ${card.status || "draft"},
              ${card.scheduledDate || new Date().toISOString().split("T")[0]},
              ${card.scheduledTime || "12:00"},
              ${card.assignee || "Tim Kreatif"},
              ${card.priority || "Medium"},
              ${card.designUrl || ""},
              ${card.notes || ""},
              ${card.tags || []},
              ${commentsJson}::jsonb,
              ${Boolean(card.needsRevision || card.status === "revision")}
            )
            ON CONFLICT (id) DO NOTHING;
          `;
        }
        return initialCards;
      }
    } catch (err) {
      console.warn("[Neon PostgreSQL] Fetch warning, fallback ke storage:", err);
    }
  }

  // Fallback ke LocalStorage jika Neon belum diisi / offline
  return getStoredKanbanCards();
}

/**
 * Menambahkan kartu baru ke Neon PostgreSQL dan broadcast realtime
 */
export async function insertKanbanCard(card) {
  // 1. Simpan ke LocalStorage agar langsung tersedia
  const localCards = getStoredKanbanCards();
  const exists = localCards.some((c) => c.id === card.id);
  if (!exists) {
    saveStoredKanbanCards([card, ...localCards]);
  } else {
    saveStoredKanbanCards(localCards.map((c) => (c.id === card.id ? { ...c, ...card } : c)));
  }

  // 2. Simpan ke database Neon (UPSERT)
  let success = false;
  if (isNeonConfigured && sql) {
    await ensureNeonSchema();
    try {
      const commentsJson = JSON.stringify(card.comments || []);
      await sql`
        INSERT INTO public.kanban_cards (
          id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags, comments, needs_revision
        ) VALUES (
          ${card.id},
          ${card.title},
          ${card.pillar || "Edukasi Teknis"},
          ${card.platform || "Instagram"},
          ${card.status || "draft"},
          ${card.scheduledDate || new Date().toISOString().split("T")[0]},
          ${card.scheduledTime || "12:00"},
          ${card.assignee || "Tim Kreatif"},
          ${card.priority || "Medium"},
          ${card.designUrl || ""},
          ${card.notes || ""},
          ${card.tags || []},
          ${commentsJson}::jsonb,
          ${Boolean(card.needsRevision || card.status === "revision")}
        )
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          pillar = EXCLUDED.pillar,
          platform = EXCLUDED.platform,
          status = EXCLUDED.status,
          scheduled_date = EXCLUDED.scheduled_date,
          scheduled_time = EXCLUDED.scheduled_time,
          assignee = EXCLUDED.assignee,
          priority = EXCLUDED.priority,
          design_url = EXCLUDED.design_url,
          notes = EXCLUDED.notes,
          tags = EXCLUDED.tags,
          comments = EXCLUDED.comments,
          needs_revision = EXCLUDED.needs_revision,
          updated_at = NOW();
      `;
      success = true;
    } catch (err) {
      console.error("[Neon Insert Error]:", err);
    }
  }

  // 3. Broadcast realtime ke tab browser lain
  if (localChannel) {
    localChannel.postMessage({
      type: "INSERT",
      card,
      sourceTabId: window.__tabId,
    });
  }

  return { success, card };
}

/**
 * Memperbarui data kartu (Edit Judul/Naskah/Tags/Link/Komentar/Revisi) di Neon PostgreSQL dan broadcast realtime
 */
export async function updateKanbanCardData(card) {
  // 1. Selalu perbarui LocalStorage seketika
  const localCards = getStoredKanbanCards();
  const isRevision = card.status === "revision" || card.needsRevision === true;
  const normalizedCard = { ...card, needsRevision: isRevision };

  const existsInLocal = localCards.some((c) => c.id === card.id);
  const updatedList = existsInLocal
    ? localCards.map((c) => (c.id === card.id ? normalizedCard : c))
    : [normalizedCard, ...localCards];
  saveStoredKanbanCards(updatedList);

  // 2. Simpan ke database Neon (UPSERT)
  let success = false;
  if (isNeonConfigured && sql) {
    await ensureNeonSchema();
    try {
      const commentsJson = JSON.stringify(normalizedCard.comments || []);
      await sql`
        INSERT INTO public.kanban_cards (
          id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags, comments, needs_revision
        ) VALUES (
          ${normalizedCard.id},
          ${normalizedCard.title},
          ${normalizedCard.pillar || "Edukasi Teknis"},
          ${normalizedCard.platform || "Instagram"},
          ${normalizedCard.status || "draft"},
          ${normalizedCard.scheduledDate || new Date().toISOString().split("T")[0]},
          ${normalizedCard.scheduledTime || "12:00"},
          ${normalizedCard.assignee || "Tim Kreatif"},
          ${normalizedCard.priority || "Medium"},
          ${normalizedCard.designUrl || ""},
          ${normalizedCard.notes || ""},
          ${normalizedCard.tags || []},
          ${commentsJson}::jsonb,
          ${Boolean(isRevision)}
        )
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          pillar = EXCLUDED.pillar,
          platform = EXCLUDED.platform,
          status = EXCLUDED.status,
          scheduled_date = EXCLUDED.scheduled_date,
          scheduled_time = EXCLUDED.scheduled_time,
          assignee = EXCLUDED.assignee,
          priority = EXCLUDED.priority,
          design_url = EXCLUDED.design_url,
          notes = EXCLUDED.notes,
          tags = EXCLUDED.tags,
          comments = EXCLUDED.comments,
          needs_revision = EXCLUDED.needs_revision,
          updated_at = NOW();
      `;
      success = true;
    } catch (err) {
      console.error("[Neon Update Error]:", err);
    }
  }

  // 3. Broadcast realtime
  if (localChannel) {
    localChannel.postMessage({
      type: "UPDATE",
      card: normalizedCard,
      sourceTabId: window.__tabId,
    });
  }

  return { success, card: normalizedCard };
}

/**
 * Mengubah status kolom kartu (Review / Revision / Approve / Reject / Publish) dan broadcast realtime
 * Menerima fleksibel: (cardId, newStatus, meta) ATAU (cardId, newStatus, currentCards, meta)
 */
export async function changeKanbanCardStatus(cardId, newStatus, metaOrCards = {}, maybeMeta = {}) {
  let currentCards = [];
  let meta = {};
  if (Array.isArray(metaOrCards)) {
    currentCards = metaOrCards;
    meta = maybeMeta && typeof maybeMeta === "object" ? maybeMeta : {};
  } else if (typeof metaOrCards === "object" && metaOrCards !== null) {
    meta = metaOrCards;
  }

  const localCards = getStoredKanbanCards();
  const targetCard =
    (Array.isArray(currentCards) ? currentCards.find((c) => c.id === cardId) : null) ||
    localCards.find((c) => c.id === cardId) ||
    null;

  const isRevision = newStatus === "revision" || meta.needsRevision === true;

  const updatedCard = targetCard
    ? { ...targetCard, status: newStatus, needsRevision: isRevision, ...meta }
    : {
        id: cardId,
        title: "Materi Konten",
        pillar: "Edukasi Teknis",
        platform: "Instagram",
        status: newStatus,
        scheduledDate: new Date().toISOString().split("T")[0],
        scheduledTime: "12:00",
        assignee: "Tim Kreatif",
        priority: "Medium",
        designUrl: "",
        notes: "",
        tags: [],
        comments: [],
        needsRevision: isRevision,
        ...meta,
      };

  // 1. Update LocalStorage
  const existsInLocal = localCards.some((c) => c.id === cardId);
  const updatedList = existsInLocal
    ? localCards.map((c) => (c.id === cardId ? updatedCard : c))
    : [updatedCard, ...localCards];
  saveStoredKanbanCards(updatedList);

  // 2. Simpan ke database Neon via UPSERT agar jika belum ada di database, otomatis ditambahkan
  let success = false;
  if (isNeonConfigured && sql) {
    await ensureNeonSchema();
    try {
      const commentsJson = JSON.stringify(updatedCard.comments || []);
      await sql`
        INSERT INTO public.kanban_cards (
          id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags, comments, needs_revision
        ) VALUES (
          ${updatedCard.id},
          ${updatedCard.title || "Materi Konten"},
          ${updatedCard.pillar || "Edukasi Teknis"},
          ${updatedCard.platform || "Instagram"},
          ${newStatus},
          ${updatedCard.scheduledDate || new Date().toISOString().split("T")[0]},
          ${updatedCard.scheduledTime || "12:00"},
          ${updatedCard.assignee || "Tim Kreatif"},
          ${updatedCard.priority || "Medium"},
          ${updatedCard.designUrl || ""},
          ${updatedCard.notes || ""},
          ${updatedCard.tags || []},
          ${commentsJson}::jsonb,
          ${Boolean(isRevision)}
        )
        ON CONFLICT (id) DO UPDATE SET
          status = EXCLUDED.status,
          needs_revision = EXCLUDED.needs_revision,
          comments = EXCLUDED.comments,
          updated_at = NOW();
      `;
      success = true;
    } catch (err) {
      console.error("[Neon Status Update Error]:", err);
    }
  }

  // 3. Broadcast ke seluruh tab yang sedang terbuka
  if (localChannel) {
    localChannel.postMessage({
      type: "STATUS_CHANGE",
      cardId,
      newStatus,
      card: updatedCard,
      sourceTabId: window.__tabId,
    });
  }

  return { success, card: updatedCard };
}

/**
 * Menghapus kartu (Remove) dari Neon PostgreSQL dan broadcast realtime
 */
export async function deleteKanbanCardById(cardId) {
  // Update LocalStorage
  const localCards = getStoredKanbanCards();
  saveStoredKanbanCards(localCards.filter((c) => c.id !== cardId));

  let success = false;
  if (isNeonConfigured && sql) {
    await ensureNeonSchema();
    try {
      await sql`
        DELETE FROM public.kanban_cards 
        WHERE id = ${cardId};
      `;
      success = true;
    } catch (err) {
      console.error("[Neon Delete Error]:", err);
    }
  }

  if (localChannel) {
    localChannel.postMessage({
      type: "DELETE",
      cardId,
      sourceTabId: window.__tabId,
    });
  }

  return { success };
}

/**
 * Reset data kartu ke contoh default dan broadcast realtime
 */
export async function resetAllKanbanCards(defaultCards) {
  saveStoredKanbanCards(defaultCards);

  let success = false;
  if (isNeonConfigured && sql) {
    await ensureNeonSchema();
    try {
      await sql`DELETE FROM public.kanban_cards;`;
      for (const card of defaultCards) {
        const commentsJson = JSON.stringify(card.comments || []);
        await sql`
          INSERT INTO public.kanban_cards (
            id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags, comments, needs_revision
          ) VALUES (
            ${card.id},
            ${card.title},
            ${card.pillar || "Edukasi Teknis"},
            ${card.platform || "Instagram"},
            ${card.status || "draft"},
            ${card.scheduledDate},
            ${card.scheduledTime || "12:00"},
            ${card.assignee || "Tim Kreatif"},
            ${card.priority || "Medium"},
            ${card.designUrl || ""},
            ${card.notes || ""},
            ${card.tags || []},
            ${commentsJson}::jsonb,
            ${Boolean(card.needsRevision || card.status === "revision")}
          );
        `;
      }
      success = true;
    } catch (err) {
      console.error("[Neon Reset Error]:", err);
    }
  }

  if (localChannel) {
    localChannel.postMessage({
      type: "RESET",
      cards: defaultCards,
      sourceTabId: window.__tabId,
    });
  }

  return { success };
}

/**
 * Berlangganan (Subscribe) ke Realtime Synchronization Engine
 * Menangani ADD, REMOVE, UPDATE, dan STATUS CHANGE (termasuk perpindahan ke kolom REVISI) secara otomatis
 */
export function subscribeToKanbanRealtime({
  onInsert,
  onUpdate,
  onDelete,
  onFullSync,
  onStatusConnected,
}) {
  let pollingTimer = null;
  let lastKnownMap = new Map();

  // Inisialisasi ID unik untuk tab ini
  if (typeof window !== "undefined" && !window.__tabId) {
    window.__tabId = `tab_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  }

  // 1. Neon Serverless Live Realtime Engine
  if (isNeonConfigured && sql) {
    onStatusConnected?.("neon");

    const checkNeonChanges = async () => {
      try {
        const rows = await sql`
          SELECT * FROM public.kanban_cards 
          ORDER BY created_at DESC;
        `;

        if (rows) {
          const currentCards = rows.map(fromDbRow);
          const currentMap = new Map(currentCards.map((c) => [c.id, c]));

          // Jika ini adalah polling pertama, catat snapshot awal
          if (lastKnownMap.size === 0) {
            lastKnownMap = currentMap;
            if (currentCards.length > 0) {
              onFullSync?.(currentCards, "neon_initial");
            }
            return;
          }

          // A. Deteksi KONTEN BARU (ADD)
          for (const [id, card] of currentMap.entries()) {
            if (!lastKnownMap.has(id)) {
              onInsert?.(card, "neon_realtime");
            }
          }

          // B. Deteksi KONTEN DIHAPUS (REMOVE)
          for (const [id] of lastKnownMap.entries()) {
            if (!currentMap.has(id)) {
              onDelete?.(id, "neon_realtime");
            }
          }

          // C. Deteksi PERUBAHAN STATUS / DATA / REVISI / KOMENTAR (UPDATE)
          for (const [id, card] of currentMap.entries()) {
            const oldCard = lastKnownMap.get(id);
            if (oldCard) {
              const statusChanged = oldCard.status !== card.status;
              const hasDiff =
                statusChanged ||
                oldCard.title !== card.title ||
                oldCard.pillar !== card.pillar ||
                oldCard.platform !== card.platform ||
                oldCard.assignee !== card.assignee ||
                oldCard.priority !== card.priority ||
                oldCard.designUrl !== card.designUrl ||
                oldCard.notes !== card.notes ||
                oldCard.needsRevision !== card.needsRevision ||
                oldCard.scheduledDate !== card.scheduledDate ||
                oldCard.scheduledTime !== card.scheduledTime ||
                JSON.stringify(oldCard.tags || []) !== JSON.stringify(card.tags || []) ||
                JSON.stringify(oldCard.comments || []) !== JSON.stringify(card.comments || []);

              if (hasDiff) {
                onUpdate?.(card, "neon_realtime", { isStatusChanged: statusChanged });
              }
            }
          }

          lastKnownMap = currentMap;
        }
      } catch (err) {
        // Polling error handled gracefully
      }
    };

    pollingTimer = setInterval(checkNeonChanges, 2000);
  } else {
    onStatusConnected?.("local_multitab");
  }

  // 2. Broadcast Channel Event Handler (Sinkronisasi Antar-Tab Instan 0ms)
  const handleLocalMessage = (event) => {
    const data = event.data;
    if (!data) return;

    if (data.sourceTabId === window.__tabId) return;

    switch (data.type) {
      case "INSERT":
        if (data.card) {
          onInsert?.(data.card, "broadcast_channel");
        }
        break;

      case "UPDATE":
        if (data.card) {
          onUpdate?.(data.card, "broadcast_channel", { isStatusChanged: false });
        }
        break;

      case "STATUS_CHANGE":
        if (data.card) {
          onUpdate?.(data.card, "broadcast_channel", { isStatusChanged: true });
        }
        break;

      case "DELETE":
        if (data.cardId) {
          onDelete?.(data.cardId, "broadcast_channel");
        }
        break;

      case "RESET":
        if (data.cards) {
          onFullSync?.(data.cards, "broadcast_channel");
        }
        break;

      default:
        break;
    }
  };

  if (localChannel) {
    localChannel.addEventListener("message", handleLocalMessage);
  }

  // 3. Fallback Storage Event Listener (Cross-tab browser native)
  const handleStorageEvent = (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue);
        if (Array.isArray(parsed)) {
          onFullSync?.(parsed, "storage_event");
        }
      } catch (err) {
        // ignore
      }
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
  }

  // Cleanup Function
  return () => {
    if (pollingTimer) clearInterval(pollingTimer);
    if (localChannel) {
      localChannel.removeEventListener("message", handleLocalMessage);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

