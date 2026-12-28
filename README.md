# Computing ID — Social Media Specialist Brand Hub & Content Planner

Pusat pedoman merek, arsitektur pilar konten, referensi desain visual, analisis kompetitor, studio maskot, dan papan perencanaan konten interaktif (Kanban Trello-Style) untuk tim Social Media Specialist **Computing ID**.

---

## Spesifikasi Proyek
Silakan baca [PROJECT_RULES.md](./PROJECT_RULES.md) dan [.cursorrules](./.cursorrules) untuk rincian lengkap mengenai:
1. **Aturan Bebas Emoji (Zero Emoji Policy)** & Palet Warna Resmi Computing ID (`#010F22` s/d `#DAF0FF`).
2. **5 Kolom Alur Kerja Kanban**: `Draft Design` → `Revisi` → `Review` → `Siap Post` → `Sudah Post`.
3. **Aturan Hak Akses (RBAC) Pegawai vs Atasan**:
   - Pegawai tidak dapat memasukkan kartu ke kolom *Revisi*, dan kartu dari kolom *Revisi* hanya dapat dikeluarkan ke *Review* (tidak dapat diletakkan ke *Draft*).
4. **Fitur Otomasi Draf 5 Pilar Konten**: Tombol *"Jadikan Draf"* langsung memasukkan kartu ke kolom *Draft* dan berpindah otomatis ke papan kerja.
5. **Pop-up Undo Delete 20 Detik**: Dilengkapi garis durasi animasi kuning emas.
6. **Arsitektur Database Neon PostgreSQL**: Sinkronisasi realtime live polling (3s) + BroadcastChannel instan (0ms).

---

## Menjalankan Proyek Secara Lokal

```bash
# Install dependencies
npm install

# Jalankan server pengembangan
npm run dev

# Build untuk produksi
npm run build
```
