# Computing ID — Social Media Specialist Brand Hub

Pusat pedoman merek, arsitektur pilar konten, jadwal publikasi, referensi desain visual, benchmark kompetitor, dan galeri aset maskot 3D **CompBot** untuk tim Social Media Specialist **Computing ID**.

---

## Fitur & Modul Utama

1. **Autentikasi Google OAuth 2.0** — Login terpusat menggunakan Google Identity Services (`VITE_GOOGLE_CLIENT_ID`).
2. **Dashboard** — Ringkasan dan navigasi cepat ke seluruh modul kerja tim.
3. **Brand Guidelines** — 3 karakter utama (*Kompeten, Terpercaya, Membumi*) dan panduan *Tone of Voice* (Boleh vs Hindari).
4. **Konten Pilar** — Struktur 5 pilar konten utama, target format, dan bank ide hook.
5. **Jadwal Posting** — Matriks hari dan jam emas (*golden hours* WIB) per platform media sosial.
6. **Referensi Desain** — Palet warna resmi (`#010F22`, `#082466`, `#0A4BA8`, `#1571DC`, `#82C8F9`, `#DAF0FF`), standar tipografi **Poppins** & **JetBrains Mono**, serta aturan penggunaan logo.
7. **Daftar Kompetitor** — Benchmark kompetitor infrastruktur IT/Cloud di Indonesia.
8. **Asset Maskot** — Galeri **41 aset varian pose 3D resmi CompBot** (PNG transparan high-res siap unduh), panduan template prompt generate gambar AI, serta fitur unggah aset kustom tim.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Framer Motion, React Icons
- **Tipografi:** Poppins & JetBrains Mono
- **Database & Auth:** Neon Serverless PostgreSQL (`@neondatabase/serverless`) & Google Identity Services

---

## Menjalankan Proyek Secara Lokal

1. Salin file contoh environment dan isi variabel yang diperlukan:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies dan jalankan server pengembangan:
   ```bash
   # Install dependencies
   npm install

   # Jalankan server pengembangan
   npm run dev

   # Cek lint
   npm run lint

   # Build untuk produksi
   npm run build
   ```
