/**
 * BRAND GUIDELINES DATA - COMPUTING ID
 * Panduan karakter brand, Tone of Voice, dan pemetaan Target Pasar resmi Computing ID.
 */

export const brandInfo = {
  name: "Computing ID",
  tagline: "Infrastruktur IT Andal & Solutif untuk Bisnis Indonesia",
  description:
    "Computing ID adalah penyedia solusi infrastruktur IT enterprise yang berfokus pada integrasi perangkat jaringan Juniper & MikroTik, platform virtualisasi Proxmox VE, serta manajemen web hosting cPanel/WHM.",
  pillarsSummary: ["Juniper Networks", "MikroTik Routing", "Proxmox VE", "cPanel/WHM"],
};

// 4 Segmen Target Pasar Utama Computing ID
export const targetAudienceSegments = [
  {
    id: "business-owners",
    roleTitle: "Business Owners & Startup Founders",
    badge: "Segmen Bisnis & UKM",
    tagline: "Infrastruktur stabil untuk pertumbuhan skala bisnis tanpa risiko downtime.",
    avatarLabel: "Owner / Founder",
    profile: "Pemilik bisnis online, pengelola e-commerce bertrafik tinggi, founder SaaS, dan pelaku UKM yang sedang melakukan transformasi digital.",
    painPoints: [
      "Website sering lambat atau down saat kampanye promosi lonjakan trafik.",
      "Biaya tagihan server membengkak tanpa transparansi penggunaan resource.",
      "Email bisnis sering masuk ke folder spam akibat reputasi IP hosting buruk.",
    ],
    computingSolutions: [
      "Linux/Windows VPS dengan resource dedicated yang fleksibel.",
      "Email Hosting Bisnis bergaransi reputasi IP bersih (SPF, DKIM, DMARC).",
      "S3 Compatible Object Storage untuk memisahkan file besar secara hemat.",
    ],
    communicationTone: "Fokus pada efisiensi biaya, kontinuitas bisnis, dan keamanan data tanpa bahasa teknis yang membingungkan.",
  },
  {
    id: "it-managers",
    roleTitle: "IT Managers, CTO & Lead Architects",
    badge: "Enterprise B2B",
    tagline: "Kepatuhan SLA, arsitektur High Availability, dan lisensi resmi bergaransi.",
    avatarLabel: "CTO / IT Manager",
    profile: "Pengambil keputusan teknologi tingkat korporat, konsultan infrastruktur, dan pimpinan divisi IT instansi/perusahaan.",
    painPoints: [
      "Biaya lisensi proprietary hypervisor yang mahal dan skema tagihan rumit.",
      "Kebutuhan migrasi kluster data puluhan server tanpa mengganggu operasional.",
      "Ketiadaan dukungan teknis lokal saat terjadi insiden jaringan darurat.",
    ],
    computingSolutions: [
      "Implementasi kluster virtualisasi Proxmox VE Enterprise berbiaya efisien.",
      "Penyediaan lisensi resmi cPanel/WHM volume korporasi dengan support 24/7.",
      "Pengadaan switch enterprise & core router Juniper dengan SLA keandalan 99.99%.",
    ],
    communicationTone: "Berbasis data spesifikasi konkret, kepatuhan keamanan data, kepastian SLA, dan keahlian teknis kredibel.",
  },
  {
    id: "engineers-sysadmin",
    roleTitle: "Network Engineers & System Administrators",
    badge: "Praktisi Teknis",
    tagline: "Spesifikasi hardware riil, kendali penuh, dan performa I/O tinggi.",
    avatarLabel: "Engineer / Sysadmin",
    profile: "Insinyur jaringan, DevOps engineer, administrator server data center, dan teknisi lab komputasi.",
    painPoints: [
      "Provider hosting yang menyembunyikan detail arsitektur fisik atau sekadar reseller.",
      "Keterbatasan akses konfigurasi kernel dan protokol routing tingkat lanjut (BGP).",
      "Port bandwidth tercekik dan latency antar-node server yang tidak stabil.",
    ],
    computingSolutions: [
      "Router MikroTik CCR & Cloud Hosted Router (CHR) berkapasitas 10Gbps+.",
      "Akses root penuh pada VPS KVM berbasis storage super cepat NVMe.",
      "Transparansi infrastruktur data center mandiri dan dukungan BGP Anycast.",
    ],
    communicationTone: "Bahasa teknis mendalam, parameter konfigurasi riil, diagram topologi, dan studi kasus praktis.",
  },
  {
    id: "developers-agencies",
    roleTitle: "Web Developers & Digital Agencies",
    badge: "Developer & Agency",
    tagline: "Deploy kilat, kemudahan staging, dan pengelolaan multi-klien.",
    avatarLabel: "Developer / Agency",
    profile: "Pengembang aplikasi web (Node.js/Python/PHP), software house, dan agensi pembuat website klien.",
    painPoints: [
      "Kesulitan mengelola puluhan website klien yang tersebar di banyak hosting berbeda.",
      "Disk storage cepat penuh akibat penumpukan aset media gambar/video klien.",
      "Kebutuhan lingkungan staging container yang mudah di-reset.",
    ],
    computingSolutions: [
      "Multi-Account Hosting cPanel/WHM untuk manajemen terpusat akun klien.",
      "Integrasi Object Storage S3 untuk CDN dan offload media website.",
      "VPS performa tinggi siap Docker untuk automasi pipeline CI/CD.",
    ],
    communicationTone: "Praktis, fokus pada kecepatan deploy, kemudahan automasi, dan performa tinggi stack web modern.",
  },
];

// 3 Karakter Utama Brand
export const brandCharacters = [
  {
    id: "kompeten",
    title: "Kompeten",
    subtitle: "Teknis Berbobot & Solutif",
    badge: "Technical Depth",
    color: "bg-[#082466] text-[#82C8F9] border-[#0A4BA8]",
    borderAccent: "border-[#1571DC]/40",
    description:
      "Memahami arsitektur server, routing BGP, virtualisasi VM/LXC, dan keamanan jaringan secara mendalam. Setiap materi konten menyajikan wawasan teknis yang presisi dan aplikatif.",
    keyTakeaway: "Tunjukkan keahlian teknis melalui studi kasus, parameter konfigurasi riil, dan praktik terbaik industri.",
  },
  {
    id: "terpercaya",
    title: "Terpercaya",
    subtitle: "Stabil, Transparan & Teruji",
    badge: "Reliability & SLA",
    color: "bg-[#082466] text-[#82C8F9] border-[#0A4BA8]",
    borderAccent: "border-[#1571DC]/40",
    description:
      "Berkomitmen pada kestabilan operasional, integritas data klien, dan jaminan perangkat keras resmi bergaransi. Menyajikan spesifikasi dan metrik riil tanpa klaim berlebihan.",
    keyTakeaway: "Gunakan data konkret (SLA 99.99%, latency milidetik, kapasitas throughput, sertifikasi engineer) sebagai dasar argumen.",
  },
  {
    id: "membumi",
    title: "Membumi",
    subtitle: "Komunikatif & Mudah Dipahami",
    badge: "Approachable",
    color: "bg-[#082466] text-[#82C8F9] border-[#0A4BA8]",
    borderAccent: "border-[#1571DC]/40",
    description:
      "Mampu menyederhanakan konsep infrastruktur yang kompleks menjadi penjelasan terstruktur yang mudah dipahami pengambil keputusan bisnis tanpa nada merendahkan.",
    keyTakeaway: "Gunakan bahasa komunikatif, buka ruang diskusi dua arah, dan tanggapi setiap pertanyaan teknis audiens secara profesional.",
  },
];

// Panduan Tone of Voice: Boleh vs Hindari
export const toneOfVoice = {
  dos: [
    {
      id: 1,
      rule: "Gunakan Bahasa Indonesia Formal-Santai yang Sopan",
      example: "Contoh: 'Rekan IT, saat traffic server meningkat signifikan, berikut prosedur mitigasi yang dapat diterapkan...'",
      reason: "Menjaga profesionalitas komunikasi B2B namun tetap terbuka untuk interaksi komunitas.",
    },
    {
      id: 2,
      rule: "Jelaskan Istilah Teknis dengan Analogi Terstruktur",
      example: "Contoh: 'Routing BGP berfungsi layaknya sistem navigasi cerdas yang menentukan jalur data paling optimal bagi server Anda.'",
      reason: "Membantu pengambil keputusan non-teknis memahami nilai fungsional dari solusi yang ditawarkan.",
    },
    {
      id: 3,
      rule: "Sampaikan Informasi dengan Keyakinan Berbasis Spesifikasi Produk",
      example: "Contoh: 'Didukung prosesor dual-core dan RouterOS v7, MikroTik CCR2004 memproses throughput routing hingga 20Gbps secara stabil.'",
      reason: "Membangun kepercayaan audiens terhadap kapabilitas teknis dan keandalan perangkat yang didistribusikan.",
    },
    {
      id: 4,
      rule: "Dorong Diskusi Dua Arah dengan Pertanyaan Relevan",
      example: "Contoh: 'Bagaimana pendekatan arsitektur backup yang saat ini diterapkan pada kluster Proxmox di kantor Anda? Silakan bagikan pengalaman Anda.'",
      reason: "Meningkatkan metrik interaksi dan mengidentifikasi kebutuhan infrastruktur calon klien.",
    },
    {
      id: 5,
      rule: "Sertakan Metrik, Data Kuantitatif, dan Fakta Konkret",
      example: "Contoh: 'Hasil pengujian migrasi mencatat efisiensi penggunaan memori sebesar 40% pada lingkungan kluster Proxmox VE.'",
      reason: "Audiens profesional dan praktisi IT membutuhkan validasi data nyata daripada sekadar pernyataan umum.",
    },
  ],
  donts: [
    {
      id: 1,
      rule: "Hindari Penggunaan Slang atau Panggilan Informal Berlebihan",
      example: "Hindari: 'Halo bro/sis, server lu sering ngadat? Santai aja kali...'",
      reason: "Dapat mengurangi kredibilitas dan citra profesional perusahaan infrastruktur IT enterprise.",
    },
    {
      id: 2,
      rule: "Hindari Penggunaan Jargon Teknis Tanpa Penjelasan Konteks",
      example: "Hindari: 'Implementasi LACP 802.3ad dengan MTU 9000 dan eBGP multi-hop.' (tanpa penjelasan manfaat fungsional)",
      reason: "Menyulitkan pemahaman bagi pengambil keputusan yang tidak berlatar belakang teknis murni.",
    },
    {
      id: 3,
      rule: "Hindari Pernyataan Bombastis dan Klaim Berlebihan",
      example: "Hindari: 'Solusi router terbaik sepanjang masa, dijamin bebas gangguan selamanya.'",
      reason: "Klaim yang tidak realistis justru menurunkan tingkat kepercayaan praktisi IT berpengalaman.",
    },
    {
      id: 4,
      rule: "Hindari Nada Menggurui atau Menghakimi Pertanyaan Dasar",
      example: "Hindari: 'Hal mendasar seperti ini seharusnya sudah dikuasai sebelum mengelola server.'",
      reason: "Menciptakan kesan arogansi dan menghambat terjalinnya relasi profesional dengan calon mitra.",
    },
    {
      id: 5,
      rule: "Hindari Klaim Kinerja Tanpa Pembuktian Data",
      example: "Hindari: 'Layanan kami tercepat dan paling efisien tanpa tandingan.'",
      reason: "Klaim tanpa dasar metrik terukur mudah diperdebatkan dan berpotensi merusak reputasi brand.",
    },
  ],
};
