/**
 * AUTHENTICATION & ROLES DATA - COMPUTING ID
 * Data akun resmi cadangan perusahaan untuk Reviewer
 * dan konfigurasi hak akses role Anggota & Reviewer.
 */

export const companyAdminAccounts = [
  {
    id: "admin-1",
    name: "Leader",
    email: "lead@computing.id",
    password: "ComputingID",
    role: "Leader Reviewer",
    title: "Lead Social Media & Content Strategist",
    badge: "Lead Reviewer",
    avatar: "/default-avatar.png",
    isCompanyDefault: true,
  },
];

export const defaultStaffAccounts = [];


export const roleDescriptions = {
  atasan: {
    label: "Reviewer",
    description: "Memiliki wewenang peninjauan konten, persetujuan status ke Siap Post, publikasi, dan pengaturan penuh pada papan kerja.",
    badgeClass: "bg-[#0A4BA8] text-[#82C8F9] border border-[#1571DC]/40",
  },
  pegawai: {
    label: "Anggota (Kontributor)",
    description: "Dapat membuat draf ide konten, menyusun naskah dan aset visual, serta mengajukan draf ke peninjauan Reviewer.",
    badgeClass: "bg-[#082466] text-slate-300 border border-[#0A4BA8]",
  },
};
