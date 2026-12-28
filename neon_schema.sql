-- ==============================================================================
-- NEON.TECH POSTGRESQL SCHEMA FOR CONTENT PLANNER (COMPUTING ID BRAND HUB)
-- Jalankan skrip ini di: Neon Dashboard -> SQL Editor (atau via psql)
-- ==============================================================================

-- 1. Buat Tabel kanban_cards dengan dukungan kolom status 'revision' & comments JSONB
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

-- 2. Migrasi Keamanan jika tabel sudah ada sebelumnya
DO $$ 
BEGIN 
    ALTER TABLE public.kanban_cards DROP CONSTRAINT IF EXISTS kanban_cards_status_check;
    ALTER TABLE public.kanban_cards ADD CONSTRAINT kanban_cards_status_check 
      CHECK (status IN ('draft', 'review', 'revision', 'ready', 'published'));
    ALTER TABLE public.kanban_cards ADD COLUMN IF NOT EXISTS comments JSONB DEFAULT '[]'::jsonb;
    ALTER TABLE public.kanban_cards ADD COLUMN IF NOT EXISTS needs_revision BOOLEAN DEFAULT FALSE;
EXCEPTION
    WHEN OTHERS THEN 
        NULL;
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

-- 4. Seed Data Awal (Opsional - Masukkan jika tabel masih kosong)
INSERT INTO public.kanban_cards (id, title, pillar, platform, status, scheduled_date, scheduled_time, assignee, priority, design_url, notes, tags, comments, needs_revision)
VALUES
    ('card-1', 'Komparasi Arsitektur Hypervisor Type 1 Proxmox VE vs Hypervisor Proprietary', 'Edukasi Teknis', 'Instagram', 'draft', '2026-09-04', '11:30', 'Hikmal', 'High', 'https://www.figma.com/design/sample-proxmox-carousel', 'Fokus komparasi lisensi per-core vs subscription Proxmox VE untuk kluster server.', ARRAY['Proxmox', 'Virtualisasi', 'B2B Cost'], '[]'::jsonb, FALSE),
    ('card-2', 'Prosedur Konfigurasi Firewall Filter MikroTik RouterOS v7 Anti Brute-Force Port 8291', 'Tips & Trik Server', 'TikTok', 'draft', '2026-09-05', '19:00', 'Dimas', 'Medium', 'https://www.canva.com/design/sample-mikrotik-tutorial', 'Rekaman layar antarmuka WinBox dengan alur konfigurasi terstruktur.', ARRAY['MikroTik', 'Cybersecurity', 'RouterOS'], '[]'::jsonb, FALSE),
    ('card-3', 'Panduan Pengelolaan Lisensi Resmi cPanel/WHM untuk Infrastruktur Web Hosting', 'Update Produk & Solusi', 'Instagram', 'review', '2026-09-03', '09:00', 'Sarah', 'High', 'https://www.figma.com/design/sample-cpanel-infographic', 'Membutuhkan verifikasi batas kuota akun cPanel oleh Lead Technical Support.', ARRAY['cPanel', 'Web Hosting', 'Sysadmin'], '[]'::jsonb, FALSE),
    ('card-4', 'Spesifikasi dan Pemasangan Switch Enterprise Juniper EX2300 48-Port PoE+', 'Behind The Scene', 'Instagram', 'ready', '2026-09-02', '12:00', 'Tim Kreatif', 'Medium', 'https://www.canva.com/design/sample-juniper-showcase', 'Aset video dan copy caption telah disetujui untuk penayangan istirahat siang.', ARRAY['Juniper', 'Hardware', 'Data Center'], '[]'::jsonb, FALSE),
    ('card-5', 'Implementasi Redundansi Router MikroTik CCR2004 pada Jaringan 200 Titik Cabang', 'Testimoni & Studi Kasus', 'YouTube', 'ready', '2026-09-02', '10:00', 'Hikmal', 'High', 'https://www.figma.com/design/sample-case-study-mikrotik', 'Dilengkapi kutipan narasumber IT Director dan diagram topologi jaringan.', ARRAY['Case Study', 'MikroTik', 'High Availability'], '[]'::jsonb, FALSE),
    ('card-6', 'Mekanisme Routing BGP Anycast pada Perangkat Router Juniper MX Series', 'Edukasi Teknis', 'Instagram', 'published', '2026-08-30', '13:00', 'Hikmal', 'High', 'https://www.canva.com/design/sample-bgp-published', 'Performa publikasi: 140+ penyimpanan (saves) dan 35 interaksi diskusi teknis.', ARRAY['Juniper', 'BGP Routing', 'Network'], '[]'::jsonb, FALSE)
ON CONFLICT (id) DO NOTHING;
