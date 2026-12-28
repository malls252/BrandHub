-- ==============================================================================
-- SUPABASE & POSTGRESQL SCHEMA FOR CONTENT PLANNER (COMPUTING ID BRAND HUB)
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query
-- ==============================================================================

-- 1. Buat Tabel kanban_cards
CREATE TABLE IF NOT EXISTS public.kanban_cards (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    pillar TEXT NOT NULL DEFAULT 'Edukasi Teknis',
    platform TEXT NOT NULL DEFAULT 'Instagram',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'ready', 'published')),
    scheduled_date TEXT NOT NULL,
    scheduled_time TEXT NOT NULL DEFAULT '12:00',
    assignee TEXT NOT NULL DEFAULT 'Tim Kreatif',
    priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
    design_url TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Aktifkan Fitur Realtime Publication di PostgreSQL
-- Ini wajib agar Supabase dapat mem-broadcast perubahan baris (INSERT/UPDATE/DELETE) via WebSocket
ALTER TABLE public.kanban_cards REPLICA IDENTITY FULL;

-- Tambahkan tabel ke publikasi realtime Supabase jika belum ada
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'kanban_cards'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.kanban_cards;
    END IF;
END $$;

-- 3. Trigger Otomatis untuk memperbarui kolom updated_at saat baris diubah
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON public.kanban_cards;
CREATE TRIGGER set_updated_at
BEFORE UPDATE ON public.kanban_cards
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 4. Konfigurasi Row Level Security (RLS)
ALTER TABLE public.kanban_cards ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses Baca (SELECT) untuk semua pengguna internal yang terautentikasi / anon key
CREATE POLICY "Allow public read access for internal team"
ON public.kanban_cards FOR SELECT
USING (true);

-- Kebijakan Akses Tambah (INSERT)
CREATE POLICY "Allow insert access for internal team"
ON public.kanban_cards FOR INSERT
WITH CHECK (true);

-- Kebijakan Akses Ubah Status & Edit (UPDATE)
CREATE POLICY "Allow update access for internal team"
ON public.kanban_cards FOR UPDATE
USING (true);

-- Kebijakan Akses Hapus (DELETE)
CREATE POLICY "Allow delete access for internal team"
ON public.kanban_cards FOR DELETE
USING (true);

-- 5. Seed Data Awal (Opsional - Masukkan jika tabel masih kosong)
INSERT INTO public.kanban_cards (id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags)
VALUES
    ('card-1', 'Komparasi Arsitektur Hypervisor Type 1 Proxmox VE vs Hypervisor Proprietary', 'Edukasi Teknis', 'Instagram', 'draft', '2026-09-04', '11:30', 'Hikmal', 'High', 'https://www.figma.com/design/sample-proxmox-carousel', 'Fokus komparasi lisensi per-core vs subscription Proxmox VE untuk kluster server.', ARRAY['Proxmox', 'Virtualisasi', 'B2B Cost']),
    ('card-2', 'Prosedur Konfigurasi Firewall Filter MikroTik RouterOS v7 Anti Brute-Force Port 8291', 'Tips & Trik Server', 'TikTok', 'draft', '2026-09-05', '19:00', 'Dimas', 'Medium', 'https://www.canva.com/design/sample-mikrotik-tutorial', 'Rekaman layar antarmuka WinBox dengan alur konfigurasi terstruktur.', ARRAY['MikroTik', 'Cybersecurity', 'RouterOS']),
    ('card-3', 'Panduan Pengelolaan Lisensi Resmi cPanel/WHM untuk Infrastruktur Web Hosting', 'Update Produk & Solusi', 'LinkedIn', 'review', '2026-09-03', '09:00', 'Sarah', 'High', 'https://www.figma.com/design/sample-cpanel-infographic', 'Membutuhkan verifikasi batas kuota akun cPanel oleh Lead Technical Support.', ARRAY['cPanel', 'Web Hosting', 'Sysadmin']),
    ('card-4', 'Spesifikasi dan Pemasangan Switch Enterprise Juniper EX2300 48-Port PoE+', 'Behind The Scene', 'Instagram', 'ready', '2026-09-02', '12:00', 'Tim Kreatif', 'Medium', 'https://www.canva.com/design/sample-juniper-showcase', 'Aset video dan copy caption telah disetujui untuk penayangan istirahat siang.', ARRAY['Juniper', 'Hardware', 'Data Center']),
    ('card-5', 'Implementasi Redundansi Router MikroTik CCR2004 pada Jaringan 200 Titik Cabang', 'Testimoni & Studi Kasus', 'LinkedIn', 'ready', '2026-09-02', '10:00', 'Hikmal', 'High', 'https://www.figma.com/design/sample-case-study-mikrotik', 'Dilengkapi kutipan narasumber IT Director dan diagram topologi jaringan.', ARRAY['Case Study', 'MikroTik', 'High Availability']),
    ('card-6', 'Mekanisme Routing BGP Anycast pada Perangkat Router Juniper MX Series', 'Edukasi Teknis', 'Instagram', 'published', '2026-08-30', '13:00', 'Hikmal', 'High', 'https://www.canva.com/design/sample-bgp-published', 'Performa publikasi: 140+ penyimpanan (saves) dan 35 interaksi diskusi teknis.', ARRAY['Juniper', 'BGP Routing', 'Network'])
ON CONFLICT (id) DO NOTHING;
