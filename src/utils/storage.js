/**
 * LOCAL STORAGE UTILITY - COMPUTING ID BRAND HUB
 * Menyimpan data kartu Content Planner secara lokal di browser
 */

import { initialKanbanCards } from "../data/initialKanbanData";

const STORAGE_KEY = "computing_id_brand_hub_kanban_cards_v1";

export const getStoredKanbanCards = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((c) => {
          const initialMatch = initialKanbanCards.find((ic) => ic.id === c.id);
          return {
            ...c,
            comments: Array.isArray(c.comments)
              ? c.comments
              : initialMatch && Array.isArray(initialMatch.comments)
              ? initialMatch.comments
              : [],
            needsRevision: Boolean(c.needsRevision),
          };
        });
      }
    }
  } catch (err) {
    console.warn("Gagal membaca LocalStorage:", err);
  }
  // Default data awal jika belum ada di LocalStorage
  return initialKanbanCards;
};

export const saveStoredKanbanCards = (cards) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch (err) {
    console.error("Gagal menyimpan ke LocalStorage:", err);
  }
};

export const resetStoredKanbanCards = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return initialKanbanCards;
  } catch (err) {
    console.error("Gagal mereset LocalStorage:", err);
    return initialKanbanCards;
  }
};
