/**
 * DESIGN TOKENS & ASSETS GUIDE - COMPUTING ID
 * File ini berisi daftar palet warna brand resmi, aturan tipografi,
 * dan panduan Do's & Don'ts logo untuk tim kreatif & sosial media.
 */

export const brandColors = [
  {
    name: "Deep Midnight Navy",
    hex: "#010F22",
    rgb: "rgb(1, 15, 34)",
    role: "Background Utama / Dark Canvas",
    usage: "Digunakan sebagai warna dasar latar belakang aplikasi, dark-mode banner, dan backdrop presentasi utama.",
    textColor: "text-white",
    isDark: true,
  },
  {
    name: "Indigo Surface",
    hex: "#082466",
    rgb: "rgb(8, 36, 102)",
    role: "Container, Card & Sidebar Surface",
    usage: "Warna background untuk kartu konten, modal, navbar, dan elemen berlayer sekunder.",
    textColor: "text-white",
    isDark: true,
  },
  {
    name: "Corporate Deep Blue",
    hex: "#0A4BA8",
    rgb: "rgb(10, 75, 168)",
    role: "Elevated Borders & Table Headers",
    usage: "Warna border aktif, header tabel, tombol sekunder, dan garis pemisah visual.",
    textColor: "text-white",
    isDark: true,
  },
  {
    name: "Electric Tech Blue",
    hex: "#1571DC",
    rgb: "rgb(21, 113, 220)",
    role: "Primary Brand CTA & Highlights",
    usage: "Warna tombol utama, ikon aktif, grafik data dominan, dan highlight kalimat kunci.",
    textColor: "text-white",
    isDark: true,
  },
  {
    name: "Sky Cyan Accent",
    hex: "#82C8F9",
    rgb: "rgb(130, 200, 249)",
    role: "Secondary Accent & Data Point",
    usage: "Warna teks highlight sekunder, badge status draft, grafis konektivitas jaringan, dan glow effect.",
    textColor: "text-slate-900",
    isDark: false,
  },
  {
    name: "Ice Blue Light",
    hex: "#DAF0FF",
    rgb: "rgb(218, 240, 255)",
    role: "High-Contrast Text & Soft Pill",
    usage: "Digunakan untuk teks judul di atas background gelap, badge pill ringan, dan elemen fokus lembut.",
    textColor: "text-slate-900",
    isDark: false,
  },
];

export const typographyGuidelines = [
  {
    level: "Display & Headline",
    fontFamily: "Plus Jakarta Sans / Inter",
    weight: "Bold 700 / ExtraBold 800",
    sampleText: "Infrastruktur IT Andal Tanpa Kompromi",
    usage: "Judul cover carousel, thumbnail YouTube/Reels, headline banner promosi.",
    cssClass: "text-2xl md:text-3xl font-extrabold tracking-tight text-white",
  },
  {
    level: "Sub-Headline & Section Titles",
    fontFamily: "Plus Jakarta Sans",
    weight: "SemiBold 600",
    sampleText: "Solusi Juniper & MikroTik untuk Jaringan Skala Besar",
    usage: "Judul slide internal carousel, judul kartu info, sub-heading artikel LinkedIn.",
    cssClass: "text-lg font-semibold text-[#82C8F9]",
  },
  {
    level: "Body Text & Paragraphs",
    fontFamily: "Plus Jakarta Sans",
    weight: "Regular 400 / Medium 500",
    sampleText: "Uptime 99.99% didukung konfigurasi redundant cluster Proxmox VE dan support 24/7.",
    usage: "Deskripsi caption, isi slide presentasi, teks edukasi teknis.",
    cssClass: "text-sm text-slate-300 leading-relaxed",
  },
  {
    level: "Code Snippet & Terminal Output",
    fontFamily: "JetBrains Mono / Consolas",
    weight: "Medium 500",
    sampleText: "/ip firewall filter add chain=forward action=accept",
    usage: "Perintah CLI JunOS, MikroTik terminal syntax, shell script backup, port network.",
    cssClass: "font-mono text-xs text-[#82C8F9] bg-[#010F22] px-2 py-1 rounded border border-[#0A4BA8]",
  },
];

export const logoRules = {
  dos: [
    {
      title: "Jaga Clearspace Minimal",
      desc: "Berikan ruang kosong di sekeliling logo minimal setara dengan tinggi huruf 'C' pada Computing ID.",
    },
    {
      title: "Gunakan Latar Kontras Tinggi",
      desc: "Gunakan logo versi putih/Ice Blue di atas latar belakang Navy gelap (#010F22 / #082466).",
    },
    {
      title: "Pertahankan Rasio Proporsional",
      desc: "Selalu kunci aspect ratio (Shift + Drag) saat mengubah ukuran logo agar tidak terdistorsi.",
    },
  ],
  donts: [
    {
      title: "Jangan Menarik / Mendistorsi Logo",
      desc: "Dilarang memipihkan atau menarik logo secara vertikal/horizontal sembarangan.",
    },
    {
      title: "Jangan Ganti Warna Logo di Luar Palet",
      desc: "Hindari mewarnai logo dengan warna acak seperti merah neon, kuning cerah, atau gradien pelangi.",
    },
    {
      title: "Jangan Beri Drop Shadow Tebal",
      desc: "Hindari bayangan hitam pekat atau glow berlebihan yang membuat logo tampak kotor dan kuno.",
    },
  ],
};
