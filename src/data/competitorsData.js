/**
 * COMPETITORS BENCHMARK DATA - COMPUTING ID
 * Pemetaan perbandingan 3 kompetitor utama industri IT, cloud hosting, dan infrastruktur di Indonesia:
 * 1. Inside Niagahoster (Hostinger Group)
 * 2. IDCloudHost (PT Awan Hosting Indonesia)
 * 3. DomaiNesia (PT Deneva)
 */

export const competitorsData = [
  {
    id: "comp-niagahoster",
    name: "Inside Niagahoster",
    companyLegal: "PT Web Media Technology Indonesia (Hostinger Group)",
    category: "Web Hosting & Cloud VPS",
    channels: {
      instagram: "https://www.instagram.com/insideniagahoster/",
    },
    targetMarket: "Pemula, UMKM, Web Developer Freelance, Blogger & Praktisi SEO",
    strengths: [
      "Produksi konten edukasi visual & behind the scenes tim internal sangat aktif dan konsisten.",
      "Materi pembagian tips pengembangan web dan pengelolaan hosting disajikan secara komunikatif.",
      "Komunitas pengguna dan interaksi audiens sangat solid di media sosial.",
    ],
    weaknesses: [
      "Fokus materi dominan pada segmen dasar hingga menengah (entry-level), jarang membahas arsitektur enterprise.",
      "Tidak pernah mempublikasikan infrastruktur fisik perangkat keras jaringan (seperti routing BGP atau switch Juniper).",
      "Pendekatan komunikasi sangat informal sehingga kurang menyasar level manajerial korporat (CTO / Lead Sysadmin).",
    ],
    opportunityForUs:
      "Memposisikan Computing ID sebagai mitra infrastruktur IT enterprise: penyediaan lisensi resmi cPanel volume besar, kluster virtualisasi Proxmox VE, dan integrasi hardware Juniper/MikroTik performa tinggi.",
  },
  {
    id: "comp-idcloudhost",
    name: "IDCloudHost",
    companyLegal: "PT Awan Hosting Indonesia",
    category: "Cloud Provider & Bare Metal",
    channels: {
      instagram: "https://www.instagram.com/idcloudhost/",
      tiktok: "https://www.tiktok.com/@idcloudhost?_r=1&_t=ZS-99PxGbSSUWT",
    },
    targetMarket: "Startup, Developer, Digital Agency, Institusi Pendidikan & Pemerintahan",
    strengths: [
      "Portofolio produk cloud modern sangat beragam (S3 Object Storage, Bare Metal, App Catalog, Cloud VPS).",
      "Rutin menyelenggarakan sesi webinar teknis 'IDCH Talk' dan kolaborasi edukasi teknologi.",
      "Tata visual feed Instagram sangat rapi dan konsisten dengan tema teknologi siber modern.",
    ],
    weaknesses: [
      "Jarang menampilkan dokumentasi nyata operasional data center mandiri, penataan rak server 42U, dan aktivitas tim NOC.",
      "Pembahasan arsitektur jaringan mendalam (seperti redundansi BGP atau konfigurasi switch) masih minim di media sosial.",
      "Kepadatan teks pada beberapa slide carousel terkadang mengurangi keterbacaan pada layar smartphone.",
    ],
    opportunityForUs:
      "Memperbanyak konten Behind The Scenes nyata di ruang data center: standardisasi cable management 42U, uji failover kluster Proxmox VE, dan transparansi arsitektur jaringan mandiri (bukan sekadar reseller).",
  },
  {
    id: "comp-domainesia",
    name: "DomaiNesia",
    companyLegal: "PT Deneva",
    category: "Cloud Hosting NVMe & Instant Deploy",
    channels: {
      instagram: "https://www.instagram.com/domainesia/",
      tiktok: "https://www.tiktok.com/@domainesia_?_r=1&_t=ZS-99PxEDva5kD",
    },
    targetMarket: "Kreator Konten, Pelaku Bisnis Online, Freelancer, Mahasiswa IT",
    strengths: [
      "Fokus kuat pada edukasi kemudahan penggunaan (Instant Deploy, WordPress NVMe, Email Bisnis).",
      "Basis panduan dokumentasi tertulis dan visual sangat runut dan ramah pemula.",
      "Layanan pelanggan dan dukungan teknis 24/7 aktif disorot dan memiliki reputasi responsif.",
    ],
    weaknesses: [
      "Penetrasi video pendek di platform TikTok masih belum konsisten dan kurang mengeksplorasi tren teknologi baru.",
      "Jarang menyajikan materi arsitektur multi-vendor tingkat lanjut (seperti switch core Juniper atau kluster Proxmox).",
      "Kurang menyentuh audiens level sysadmin senior atau pengelola infrastruktur jaringan korporasi skala besar.",
    ],
    opportunityForUs:
      "Menghubungkan kebutuhan cloud hosting dengan kapabilitas jaringan tingkat lanjut: edukasi keamanan email mendalam (SPF/DKIM/DMARC), proteksi DDoS, dan penyediaan infrastruktur hybrid enterprise terintegrasi.",
  },
];
