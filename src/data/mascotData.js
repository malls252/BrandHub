/**
 * MASCOT DATA & OFFICIAL ASSETS - COMPUTING ID
 * Identitas resmi maskot robot ComBot dan katalog aset visual grafis 3D siap pakai.
 */

export const mascotProfile = {
  name: "CompBot",
  role: "Mascot & Server Guardian Computing ID",
  concept:
    "Karakter robot cerdas dengan sasis putih metalik, aksen navy (#082466), visor mata optik bercahaya biru (#82C8F9), dan jet hover pendorong.",
  personality: ["Teknis & Solutif", "Kesiapsiagaan 24/7", "Ramah & Profesional", "Inovatif & Responsif"],
  colorPalette: ["#010F22", "#082466", "#1571DC", "#82C8F9", "#DAF0FF"],
};

export const mascotAssets = [
  {
    id: "mascot-greeting",
    title: "Sambutan & Panduan Sistem",
    subtitle: "Greeting & Laptop Support",
    image: "/mascot/mascot-greeting.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-enthusiastic-wave",
    title: "Sapaan Antusias & Selamat Datang",
    subtitle: "High Energy Wave Greeting",
    image: "/mascot/mascot-enthusiastic-wave.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-thumbsup",
    title: "Rekomendasi & Verifikasi Sukses",
    subtitle: "Double Thumbs Up Approval",
    image: "/mascot/mascot-thumbsup.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-engineer",
    title: "Tim Teknis & Pemeliharaan Server",
    subtitle: "Technician & Safety Helmet",
    image: "/mascot/mascot-engineer.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-idea",
    title: "Inspirasi Solusi & Ide Inovatif",
    subtitle: "Idea Lamp & Direct Pointer",
    image: "/mascot/mascot-idea.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-ecosystem",
    title: "Arsitektur Ekosistem & Solusi IT",
    subtitle: "Full Ecosystem Architecture",
    image: "/mascot/mascot-ecosystem.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-rocket-launch",
    title: "Peluncuran & Performa Tinggi",
    subtitle: "High-Speed Rocket Launch & Scaling",
    image: "/mascot/mascot-rocket-launch.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-speedometer",
    title: "Peringatan Latency & Speedometer (Close-Up)",
    subtitle: "Speedometer Alert & Performance Check",
    image: "/mascot/mascot-speedometer.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-speedometer-full",
    title: "Peringatan Latency & Uji Kecepatan (Full Body)",
    subtitle: "Full Body Speedometer Diagnostics",
    image: "/mascot/mascot-speedometer-full.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-presenting",
    title: "Presentasi & Mempersilakan Konsultasi",
    subtitle: "Open Hand Service Showcase",
    image: "/mascot/mascot-presenting.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-confident-wink",
    title: "Rekomendasi Pro & Kedipan Bintang",
    subtitle: "Confident Wink & Star Eye",
    image: "/mascot/mascot-confident-wink.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-os-choice",
    title: "Komparasi & Dilema OS (Windows vs Linux)",
    subtitle: "OS Dilemma & Selection",
    image: "/mascot/mascot-os-choice.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-os-happy",
    title: "Solusi Dual OS (Windows & Linux Support)",
    subtitle: "Multi-Platform Compatibility",
    image: "/mascot/mascot-os-happy.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-excited",
    title: "Antusiasme & Peluncuran Fitur Baru",
    subtitle: "Star Eyes & Wonder Expression",
    image: "/mascot/mascot-excited.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-error-dizzy",
    title: "Troubleshooting & Penanganan Insiden",
    subtitle: "Dizzy Error & Freeze Resolution",
    image: "/mascot/mascot-error-dizzy.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
  {
    id: "mascot-avatar-wink",
    title: "Avatar Brand & Kedipan Ramah",
    subtitle: "Winking Head Icon",
    image: "/mascot/mascot-avatar-wink.png",
    format: "PNG High-Res (Transparan)",
    specs: "3D Render • Alpha Transparent • High Resolution",
  },
];

export const CUSTOM_MASCOT_KEY = "computing_id_custom_mascot_assets";

export const getCustomMascotAssets = () => {
  try {
    const raw = localStorage.getItem(CUSTOM_MASCOT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error reading custom mascot assets:", e);
    return [];
  }
};

export const saveCustomMascotAsset = (asset) => {
  try {
    const current = getCustomMascotAssets();
    const updated = [asset, ...current.filter((a) => a.id !== asset.id)];
    localStorage.setItem(CUSTOM_MASCOT_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Error saving custom mascot asset:", e);
    return [];
  }
};

export const deleteCustomMascotAsset = (id) => {
  try {
    const current = getCustomMascotAssets();
    const updated = current.filter((a) => a.id !== id);
    localStorage.setItem(CUSTOM_MASCOT_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Error deleting custom mascot asset:", e);
    return [];
  }
};

