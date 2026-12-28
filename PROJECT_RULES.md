# ATURAN BAKU & SPESIFIKASI PROYEK COMPUTING ID
# FILE INI HARUS SELALU DIBACA & DIPATUHI SETIAP KALI MENJALANKAN PROMPT/INSTRUKSI BARU.
# DILARANG MENGHAPUS, MERUBAH, ATAU MENGURANGI FITUR & ISI KONTEN YANG SUDAH DITETAPKAN DI SINI!

---

## 1. IDENTITAS & PRINSIP UTAMA PROYEK
- **Nama Aplikasi**: Computing ID — Social Media Specialist Brand Hub & Content Planner
- **Merek Resmi**: **Computing ID** (Pusat Solusi Cloud VPS, Dedicated Server, Web Hosting, MikroTik/Juniper Networking, Proxmox Virtualization, Cybersecurity, dan Edukasi Sysadmin).
- **Aturan Bebas Emoji (Zero Emoji Policy)**:
  - DILARANG menyisipkan emoji pada teks antarmuka, judul konten, label kolom, opsi dropdown, ataupun database.
  - Semua ikon visual menggunakan **Feather Icons (`react-icons/fi`)** dan ikon SVG resmi di `src/components/common/BrandSocialIcons.jsx`.
- **Palet Warna Resmi Computing ID**:
  - Background Canvas: `#010F22`
  - Card & Container List: `#082466`
  - Border & Garis Pembatas: `#0A4BA8`
  - Aksen Biru Primer: `#1571DC`
  - Highlight Biru Terang: `#82C8F9`
  - **Sistem Autentikasi & Login Multi-Metode**:
  - Mendukung login menggunakan **Google Cloud Console OAuth 2.0 (Google Identity Services)**, email/password internal, pendaftaran mandiri pegawai, dan akses cepat 1-click akun resmi cadangan.
  - Sesi login tersimpan secara persisten di LocalStorage (`computing_id_active_session_v1`).

---

## 2. SPESIFIKASI PAPAN KERJA KANBAN (CONTENT PLANNER)
- **Tampilan Papan**:
  - Papan kerja menggunakan struktur list dan kartu.
  - **Ukuran Kolom & Kartu Tetap (Fixed Width 310px - 320px)**: Tidak boleh dibuat menyusut (*squished*) secara responsif agar isi naskah, tombol aksi, dan label kartu tidak pernah berantakan.
  - **Sistem Geser Mulus (Easy Sliding System)**: Dilengkapi tombol navigasi `[‹ Kiri]` & `[Kanan ›]`, bar navigator `[Lompat Kolom]`, serta *mouse drag-to-scroll panning*.
- **Urutan 5 Kolom Alur Kerja Resmi**:
  1. **`Draft Design`** (`id: "draft"`, warna dot: `#82C8F9`) — Penyusunan naskah, konsep visual, dan tautan kerja awal.
  2. **`Revisi`** (`id: "revision"`, warna dot: `bg-rose-400`) — Materi yang memerlukan perbaikan oleh pelaksana sesuai catatan peninjauan Atasan (Posisi HARUS sebelum Review).
  3. **`Review`** (`id: "review"`, warna dot: `bg-amber-400`) — Validasi dan peninjauan akurasi teknis oleh Lead Reviewer / Atasan.
  4. **`Siap Post`** (`id: "ready"`, warna dot: `bg-emerald-400`) — Materi telah disetujui dan siap ditayangkan sesuai jadwal.
  5. **`Sudah Post`** (`id: "published"`, warna dot: `bg-purple-400`) — Konten telah terbit dan sedang dipantau performanya.

- **Aturan Hak Akses & Alur Kerja (RBAC) Mutlak**:
  - **Pegawai (`role: "pegawai"`)**:
    - Dapat membuat kartu baru di kolom `Draft` dan mengedit kartu miliknya.
    - Dapat mengajukan kartu dari `Draft` ke `Review` (tombol *"Ajukan Review ke Atasan"*).
    - Dapat mengajukan kartu dari `Revisi` ke `Review` (tombol *"Ajukan Ulang ke Review"*).
    - **TIDAK BISA** memasukkan kartu ke kolom `Revisi` (hanya Atasan yang berhak).
    - Kartu dari kolom `Revisi` **TIDAK BISA** diletakkan ke `Draft`, **HANYA BISA** diajukan ke `Review`.
    - **TIDAK BISA** menyetujui materi ke `Siap Post` atau `Sudah Post` (*Perlu Approval*).
    - Kartu yang sedang berada di kolom `Review` terkunci dan tidak dapat digeser oleh Pegawai selama masa peninjauan.
  - **Atasan (`role: "atasan"`)**:
    - Memiliki hak akses penuh memindahkan kartu ke kolom mana pun.
    - Berhak menyetujui materi (*"Approve"*) ke `Siap Post`.
    - Berhak meminta revisi (*"Minta Revisi"*) yang otomatis memindahkan kartu ke kolom `Revisi` (baik dengan catatan maupun tanpa catatan, tanpa teks otomatis yang mengotori).
    - Berhak menandai *"Sudah Post"*, mengedit, atau menghapus materi apa pun.

- **Pop-up Undo Delete (Batalkan Hapus)**:
  - Pop-up toast pembatalan hapus berdurasi **20 detik (20.000 ms)** lengkap dengan garis animasi countdown progress bar kuning emas.

---

## 3. FITUR OTOMASI DRAF 5 PILAR KONTEN
- Pada halaman **5 Pilar Konten Utama (`ContentPillars.jsx`)**:
  - Setiap kali tombol **"Jadikan Draf"** pada ide materi atau tombol **"Buat Draf di Pilar Ini"** diklik:
    1. Sistem secara otomatis membuat objek kartu konten baru berisi judul ide, pilar terkait, platform target, dan naskah hook pembuka.
    2. Kartu otomatis tersimpan ke kolom **Draft** di database Neon PostgreSQL & LocalStorage.
    3. Halaman otomatis berpindah (*auto-navigate*) ke **Content Planner** dengan notifikasi toast sukses.

---

## 4. INVENTARIS 9 HALAMAN WORKSPACE LENGKAP
Dilarang menghapus atau merusak isi dari 9 halaman berikut:
1. **Dashboard Overview (`Dashboard.jsx`)**: Ringkasan pipeline 5 status antrean (*Draft, Revisi, Review, Siap Post, Sudah Post*), shortcut panduan merek, dan status kartu aktif.
2. **Brand Guidelines (`BrandGuidelines.jsx`)**: Nilai merek, palet warna resmi (`#010F22` s/d `#DAF0FF`), tipografi, logo rules, dan panduan komunikasi teknis Computing ID.
3. **5 Pilar Konten Utama (`ContentPillars.jsx`)**:
   - Edukasi Teknis (30%), Update Produk & Solusi (25%), Kredibilitas Infrastruktur (20%), Keamanan & Kepatuhan (15%), Interaksi Komunitas (10%).
   - Bank ide materi teknis lengkap (VPS, MikroTik, Juniper, Proxmox, cPanel) + hook pembuka + tombol otomatis *Jadikan Draf*.
4. **Pengajuan Ide Konten (`ContentIdeas.jsx`)**:
   - Ruang tim pelaksana/pegawai mengusulkan ide topik baru (judul, pembahasan singkat/konsep pokok, target platform, dan pilar).
   - Atasan memiliki kewenangan konfirmasi (ACC) yang dapat langsung memasukkan ide ke kolom Draft Kanban, atau memberikan catatan penolakan/penyesuaian ide.
   - Dilengkapi filter status (*Semua, Menunggu ACC, Disetujui, Ditolak*), pencarian instan, dan sinkronisasi multi-tab realtime.
5. **Papan Perencanaan Konten (`ContentPlanner.jsx`)**: Papan Kanban 5 kolom Trello-style, modal review catatan komentar, RBAC Pegawai/Atasan, filter platform (Instagram, TikTok, YouTube), dan pencarian instan.
6. **Jadwal Posting (`PostingSchedule.jsx`)**: Matriks jadwal mingguan (Senin - Minggu) dan panduan jam emas peak engagement per platform.
7. **Referensi Desain (`DesignRef.jsx`)**: Standar template visual carousel, cover reels, feed single image, aspek rasio (1:1, 4:5, 9:16, 16:9), dan hierarki teks.
8. **Analisis Kompetitor (`Competitors.jsx`)**: Benchmark positioning vs Inside Niagahoster (Instagram), IDCloudHost (Instagram & TikTok), DomaiNesia (Instagram & TikTok), serta strategi diferensiasi B2B/B2C Computing ID.
9. **Mascot Studio (`MascotStudio.jsx`)**: Karakter maskot Byte (kucing oranye teknisi) & Bit (anjing siber pelindung), panduan pose, suara persona, dan skenario interaksi.

---

## 5. ARSITEKTUR DATABASE NEON POSTGRESQL & REALTIME SYNC
- **Tabel `public.kanban_cards`**:
  ```sql
  CREATE TABLE IF NOT EXISTS public.kanban_cards (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      pillar TEXT NOT NULL DEFAULT 'Edukasi Teknis',
      platform TEXT NOT NULL DEFAULT 'Instagram',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'revision', 'ready', 'published')),
      scheduled_date TEXT NOT NULL,
      scheduled_time TEXT NOT NULL DEFAULT '12:00',
      assignee TEXT NOT NULL DEFAULT 'Tim Kreatif',
      priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
      design_url TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      tags TEXT[] DEFAULT '{}',
      comments JSONB DEFAULT '[]'::jsonb,
      needs_revision BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
  );
  ```
- **Sinkronisasi Ganda (Dual-Layer Sync)**:
  - **BroadcastChannel API**: Sinkronisasi instan 0ms antar-tab browser di perangkat lokal.
  - **Neon Polling Engine (3s)**: Menjamin data tersinkronisasi antar perangkat dan akun berbeda (Pegawai & Atasan).
  - **Auto Schema Migration (`ensureNeonSchema`)**: Menjamin database selalu mengenali status `revision`, kolom `comments JSONB`, dan `needs_revision BOOLEAN`.

---

## 6. LARANGAN KERAS UNTUK ASISTEN AI (INVARIANTS):
1. **JANGAN PERNAH** menghapus kolom `Revisi` atau menukar posisinya kembali ke setelah `Review`. Posisi resmi adalah: `Draft` -> `Revisi` -> `Review` -> `Siap Post` -> `Sudah Post`.
2. **JANGAN PERNAH** mengembalikan emoji ke dalam antarmuka atau database.
3. **JANGAN PERNAH** merusak sistem RBAC: Pegawai tidak boleh bisa memasukkan kartu ke kolom Revisi, dan kartu Revisi tidak boleh bisa diletakkan ke Draft.
4. **JANGAN PERNAH** merusak otomasi tombol *Jadikan Draf* pada halaman 5 Pilar Konten.
5. **JANGAN PERNAH** menghapus durasi 20 detik pada pop-up Undo Delete.
6. **JANGAN PERNAH** mengubah ukuran kolom Kanban menjadi mengecil responsif / squished. Lebar kolom harus selalu tetap (310px-320px) dengan horizontal scroll.
