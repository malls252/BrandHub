import React, { useState, useEffect, useRef } from "react";
import {
  FiLayers,
  FiColumns,
  FiSliders,
  FiUsers,
  FiCpu,
  FiClock,
  FiBookOpen,
  FiArrowRight,
  FiServer,
  FiShield,
  FiCheckCircle,
  FiEdit,
  FiSend,
  FiZap,
  FiSearch,
  FiRefreshCw,
  FiUserCheck,
  FiUserX,
  FiTrash2,
  FiArrowUp,
  FiArrowDown,
  FiInfo,
  FiKey,
  FiCopy,
  FiCheck,
  FiLock,
} from "react-icons/fi";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { brandInfo } from "../../data/brandData";
import {
  getUniqueRegisteredUsers,
  updateUserRole,
  deleteUserAccount,
  syncUsersFromNeon,
} from "../../utils/authStorage";
import {
  PRIMARY_REVIEWER_EMAIL,
  getActiveRegistrationCode,
  generateNewRegistrationCode,
  syncRegistrationCodeFromNeon,
  subscribeToRegistrationCode,
} from "../../utils/registrationCodeStorage";

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }

    if (!isInView) return;
    const target = parseInt(value, 10) || 0;
    if (target === 0) {
      setDisplayValue(0);
      return;
    }

    let start = 0;
    const duration = 650;
    const stepTime = Math.max(16, Math.floor(duration / target));

    const timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start >= target) clearInterval(timer);
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, value, shouldReduceMotion]);

  return <span ref={ref}>{displayValue}</span>;
}

export default function Dashboard({
  setActiveTab,
  kanbanCards,
  onOpenNewContentModal,
  currentUser,
  onOpenProfileModal,
  onShowToast,
}) {
  const isAtasan = currentUser?.role === "atasan";
  const isPrimaryReviewer = currentUser?.email?.trim().toLowerCase() === PRIMARY_REVIEWER_EMAIL;
  const shouldReduceMotion = useReducedMotion();

  // State untuk Manajemen Tim & Otorisasi Pengguna (Admin Approval Workflow)
  const [teamUsers, setTeamUsers] = useState(() => getUniqueRegisteredUsers());
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all"); // "all" | "pegawai" | "atasan"
  const [isSyncingUsers, setIsSyncingUsers] = useState(false);

  // State untuk Kode Akses Pendaftaran Tim (1x24 Jam)
  const [activeCodeInfo, setActiveCodeInfo] = useState(() => getActiveRegistrationCode());
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Muat data user dan sinkronkan dengan Neon PostgreSQL
  const refreshUsersList = async () => {
    setIsSyncingUsers(true);
    try {
      await syncUsersFromNeon();
      const updated = getUniqueRegisteredUsers();
      setTeamUsers(updated);
    } catch (err) {
      console.warn("Gagal refresh user list:", err);
      setTeamUsers(getUniqueRegisteredUsers());
    } finally {
      setIsSyncingUsers(false);
    }
  };

  useEffect(() => {
    refreshUsersList();

    // Sinkronisasi kode pendaftaran dari Neon
    syncRegistrationCodeFromNeon().then((code) => {
      if (code) setActiveCodeInfo(code);
    });

    // Langganan pembaruan kode antar-tab
    const unsubscribe = subscribeToRegistrationCode((updatedCode) => {
      setActiveCodeInfo(updatedCode);
    });

    // Interval countdown 1 detik untuk sisa waktu aktif
    const codeTimer = setInterval(() => {
      setActiveCodeInfo(getActiveRegistrationCode());
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(codeTimer);
    };
  }, []);

  // Handler: Generate Kode Akses Pendaftaran Baru (Khusus Reviewer Utama)
  const handleGenerateCode = async () => {
    if (!isPrimaryReviewer) {
      onShowToast?.({
        type: "error",
        message: "Hanya Reviewer Utama yang berwenang membuat kode akses pendaftaran.",
      });
      return;
    }

    setIsGeneratingCode(true);
    try {
      const res = await generateNewRegistrationCode(currentUser);
      if (res.success) {
        setActiveCodeInfo(res.data);
        onShowToast?.({
          type: "success",
          message: `Kode pendaftaran baru aktif: ${res.data.code} (Berlaku 1x24 Jam).`,
        });
      } else {
        onShowToast?.({
          type: "error",
          message: res.message || "Gagal membuat token pendaftaran.",
        });
      }
    } catch (err) {
      console.error("Gagal generate kode pendaftaran:", err);
      onShowToast?.({
        type: "error",
        message: "Terjadi kesalahan saat membuat kode pendaftaran.",
      });
    } finally {
      setIsGeneratingCode(false);
    }
  };

  // Handler: Salin Kode ke Clipboard
  const handleCopyCode = () => {
    if (!activeCodeInfo?.code) return;
    navigator.clipboard.writeText(activeCodeInfo.code);
    setCopiedCode(true);
    onShowToast?.({
      type: "success",
      message: `Kode pendaftaran ${activeCodeInfo.code} berhasil disalin!`,
    });
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Handler: Naikkan Jabatan ke Reviewer (Promote to Reviewer)
  const handlePromote = async (user) => {
    const confirm = window.confirm(
      `Setujui & jadikan "${user.name}" (${user.email}) sebagai Reviewer? Pengguna akan mendapatkan hak approval draf konten & manajemen ide.`
    );
    if (!confirm) return;

    const res = await updateUserRole(user.email, "atasan");
    if (res.success) {
      onShowToast?.({
        type: "success",
        message: `Akun ${user.name} berhasil dinaikkan menjadi Reviewer.`,
      });
      refreshUsersList();
    }
  };

  // Handler: Turunkan Jabatan ke Anggota (Demote to Anggota)
  const handleDemote = async (user) => {
    const emailKey = (user.email || "").trim().toLowerCase();
    if (emailKey === PRIMARY_REVIEWER_EMAIL || emailKey === "admin@computing.id") {
      alert("Akun Reviewer Utama tidak dapat diturunkan.");
      return;
    }

    const confirm = window.confirm(
      `Turunkan jabatan "${user.name}" (${user.email}) kembali menjadi Anggota (Kontributor)?`
    );
    if (!confirm) return;

    const res = await updateUserRole(user.email, "pegawai");
    if (res.success) {
      onShowToast?.({
        type: "info",
        message: `Akun ${user.name} kini berstatus Anggota (Kontributor).`,
      });
      refreshUsersList();
    } else {
      onShowToast?.({
        type: "error",
        message: res.message || "Gagal mengubah status akun.",
      });
    }
  };

  // Handler: Hapus Akun Pengguna
  const handleDeleteUser = async (user) => {
    const emailKey = (user.email || "").trim().toLowerCase();
    if (emailKey === PRIMARY_REVIEWER_EMAIL || emailKey === "admin@computing.id") {
      alert("Akun Reviewer Utama tidak dapat dihapus.");
      return;
    }

    const confirm = window.confirm(
      `Hapus permanen akun "${user.name}" (${user.email}) dari sistem?`
    );
    if (!confirm) return;

    const res = await deleteUserAccount(user.email);
    if (res.success) {
      onShowToast?.({
        type: "success",
        message: `Akun ${user.name} berhasil dihapus dari sistem.`,
      });
      refreshUsersList();
    }
  };

  // Filter User List
  const filteredUsers = teamUsers.filter((u) => {
    const matchesSearch =
      (u.name || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.division || "").toLowerCase().includes(userSearch.toLowerCase());

    const matchesRole =
      userRoleFilter === "all" ? true : u.role === userRoleFilter;

    return matchesSearch && matchesRole;
  });

  const totalStaffCount = teamUsers.filter((u) => u.role === "pegawai").length;
  const totalReviewerCount = teamUsers.filter((u) => u.role === "atasan").length;

  // Hitung metrik pipeline (Draft -> Revisi -> Review -> Siap Post -> Sudah Post)
  const stats = {
    draft: kanbanCards.filter((c) => c.status === "draft").length,
    revision: kanbanCards.filter((c) => c.status === "revision").length,
    review: kanbanCards.filter((c) => c.status === "review").length,
    ready: kanbanCards.filter((c) => c.status === "ready").length,
    published: kanbanCards.filter((c) => c.status === "published").length,
  };

  const quickLinks = [
    {
      id: "brand-guidelines",
      title: "Brand Guidelines",
      desc: "3 Karakter Brand (Kompeten, Terpercaya, Membumi) dan standar Tone of Voice.",
      icon: FiBookOpen,
      badge: "Standar",
    },
    {
      id: "content-pillars",
      title: "5 Pilar Konten Utama",
      desc: "Struktur materi: Edukasi, Solusi, Infrastruktur, Trust & Security, Engagement & Brand.",
      icon: FiLayers,
      badge: "5 Pilar",
    },
    {
      id: "content-ideas",
      title: "Pengajuan Ide Konten",
      desc: "Bank ide dan usulan konten baru dari tim pelaksana untuk ditinjau dan disetujui Reviewer.",
      icon: FiSend,
      badge: "Ide & Review",
    },
    {
      id: "content-planner",
      title: "Content Planner Kanban",
      desc: "Alur kerja 5 kolom: Draft Design -> Revisi -> Review -> Siap Post -> Sudah Post.",
      icon: FiColumns,
      badge: "Papan Kerja",
    },
    {
      id: "posting-schedule",
      title: "Rekomendasi Jadwal Posting",
      desc: "Matriks jam emas (golden hours) dan hari terbaik publikasi konten per platform media sosial.",
      icon: FiClock,
      badge: "Jam Emas",
    },
    {
      id: "design-ref",
      title: "Referensi Desain",
      desc: "Palet warna resmi (#010F22 - #DAF0FF), tipografi Plus Jakarta Sans, dan aset logo.",
      icon: FiSliders,
      badge: "Visual System",
    },
    {
      id: "competitors",
      title: "Benchmark Kompetitor",
      desc: "Analisis kelebihan, kelemahan, dan celah strategi kompetitor hosting/cloud di Indonesia.",
      icon: FiUsers,
      badge: "Analisis Pasar",
    },
    {
      id: "mascot-studio",
      title: "Daftar Maskot 3D",
      desc: "Galeri 16 varian pose resmi CompBot (PNG Transparan High-Res) untuk kebutuhan visual konten.",
      icon: FiCpu,
      badge: "16 Pose 3D",
    },
  ];

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemFadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Welcome Banner Card with Glassmorphism */}
      <div className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 space-y-4 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Selamat Datang, {currentUser?.name || "Anggota Tim"}
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Pusat standardisasi identitas visual, pilar konten teknis, dan koordinasi alur kerja publikasi media sosial Computing ID.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap self-start md:self-center shrink-0">
            <motion.button
              whileHover={shouldReduceMotion ? {} : { scale: 1.025, y: -1 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.975 }}
              onClick={() => onOpenNewContentModal("draft")}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow-lg shadow-[#1571DC]/25 transition-all flex items-center gap-2 border border-[#82C8F9]/40 cursor-pointer"
            >
              <FiEdit className="w-4 h-4" />
              <span>Buat Draf Konten Baru</span>
            </motion.button>
          </div>
        </div>
      </div>


      {/* Pipeline Status Summary Bar (5 Tahapan Kanban) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Pipeline Alur Kerja Konten
          </h3>
          <span className="text-xs text-[#82C8F9] font-medium">5 Status Publikasi</span>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5"
        >
          {/* 1. DRAFT */}
          <motion.div
            variants={itemFadeUp}
            onClick={() => setActiveTab("content-planner")}
            className="p-4 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] hover:border-[#1571DC] transition-all cursor-pointer space-y-1 shadow-lg backdrop-blur-xl group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">Draft</span>
              <span className="w-2 h-2 rounded-full bg-slate-400 group-hover:scale-125 transition-transform" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              <AnimatedNumber value={stats.draft} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Perlu diselesaikan</p>
          </motion.div>

          {/* 2. REVISI */}
          <motion.div
            variants={itemFadeUp}
            onClick={() => setActiveTab("content-planner")}
            className="p-4 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-rose-500/40 hover:border-rose-400 transition-all cursor-pointer space-y-1 shadow-lg backdrop-blur-xl group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-300">Revisi</span>
              <span className="w-2 h-2 rounded-full bg-rose-400 group-hover:scale-125 transition-transform" />
            </div>
            <div className="text-2xl font-bold font-mono text-rose-300">
              <AnimatedNumber value={stats.revision} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Perlu perbaikan</p>
          </motion.div>

          {/* 3. REVIEW */}
          <motion.div
            variants={itemFadeUp}
            onClick={() => setActiveTab("content-planner")}
            className="p-4 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-amber-500/40 hover:border-amber-400 transition-all cursor-pointer space-y-1 shadow-lg backdrop-blur-xl group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300">Review</span>
              <span className="w-2 h-2 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
            </div>
            <div className="text-2xl font-bold font-mono text-amber-300">
              <AnimatedNumber value={stats.review} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Menunggu approval</p>
          </motion.div>

          {/* 4. SIAP POST */}
          <motion.div
            variants={itemFadeUp}
            onClick={() => setActiveTab("content-planner")}
            className="p-4 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-cyan-500/40 hover:border-cyan-400 transition-all cursor-pointer space-y-1 shadow-lg backdrop-blur-xl group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300">Siap Post</span>
              <span className="w-2 h-2 rounded-full bg-cyan-400 group-hover:scale-125 transition-transform" />
            </div>
            <div className="text-2xl font-bold font-mono text-cyan-300">
              <AnimatedNumber value={stats.ready} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Sudah disetujui</p>
          </motion.div>

          {/* 5. SUDAH POST */}
          <motion.div
            variants={itemFadeUp}
            onClick={() => setActiveTab("content-planner")}
            className="p-4 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-emerald-500/40 hover:border-emerald-400 transition-all cursor-pointer space-y-1 shadow-lg backdrop-blur-xl group col-span-2 sm:col-span-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300">Sudah Post</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 group-hover:scale-125 transition-transform" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-300">
              <AnimatedNumber value={stats.published} />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Telah tayang</p>
          </motion.div>
        </motion.div>
      </div>

      {/* ========================================================================= */}
      {/* KHUSUS REVIEWER / ADMIN: PANEL MANAJEMEN TIM & OTORISASI PENGGUNA (RBAC) */}
      {/* ========================================================================= */}
      {isAtasan && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-white">
              Panel Otorisasi & Manajemen Tim (Admin Approval Workflow)
            </h3>
          </div>

          <div className="p-5 md:p-6 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#1571DC]/40 shadow-2xl backdrop-blur-xl space-y-5">
            {/* Quick Metrics & Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium">Total Anggota Tim</span>
                  <p className="text-xl font-bold font-mono text-white">{teamUsers.length}</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-[#082466] border border-[#0A4BA8] flex items-center justify-center text-[#82C8F9]">
                  <FiUsers className="w-4 h-4" />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium">Anggota (Kontributor)</span>
                  <p className="text-xl font-bold font-mono text-[#DAF0FF]">{totalStaffCount}</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-[#082466] border border-[#0A4BA8] flex items-center justify-center text-[#82C8F9]">
                  <FiUserCheck className="w-4 h-4" />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium">Reviewer</span>
                  <p className="text-xl font-bold font-mono text-emerald-400">{totalReviewerCount}</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-[#082466] border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <FiShield className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Generator & Otorisasi Kode Akses Tim (1x24 Jam) */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#010F22]/90 border border-[#0A4BA8] shadow-inner space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[#0A4BA8]/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#082466] border border-[#1571DC]/40 flex items-center justify-center text-[#82C8F9] shadow-sm">
                    <FiKey className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-white">Kode Akses Pendaftaran Tim (1x24 Jam)</h4>
                      {isPrimaryReviewer ? (
                        activeCodeInfo && !activeCodeInfo.isExpired ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Aktif
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                            {activeCodeInfo?.isExpired ? "Kedaluwarsa" : "Belum Dibuat"}
                          </span>
                        )
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                          <FiLock className="w-3 h-3" /> Khusus Reviewer Utama
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tombol Generate Kode Baru (HANYA REVIEWER UTAMA) */}
                {isPrimaryReviewer && (
                  <button
                    type="button"
                    onClick={handleGenerateCode}
                    disabled={isGeneratingCode}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-bold shadow-md shadow-[#1571DC]/30 border border-[#82C8F9]/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <FiRefreshCw className={`w-3.5 h-3.5 ${isGeneratingCode ? "animate-spin" : ""}`} />
                    <span>{isGeneratingCode ? "Membuat Kode..." : "Generate Kode Baru (1x24 Jam)"}</span>
                  </button>
                )}
              </div>

              {/* Tampilan Konten Berdasarkan Hak Otorisasi */}
              {isPrimaryReviewer ? (
                /* Kotak Token */
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#082466]/60 border border-[#1571DC]/30">
                  <div className="flex-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                      Token Registrasi Aktif:
                    </span>
                    {activeCodeInfo?.code ? (
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xl md:text-2xl font-black text-white tracking-widest bg-[#010F22] px-3 py-1 rounded-lg border border-[#0A4BA8] select-all">
                          {activeCodeInfo.code}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyCode}
                          className="px-3 py-1.5 rounded-lg bg-[#0A4BA8]/80 hover:bg-[#1571DC] text-white text-xs font-semibold flex items-center gap-1.5 transition-all border border-[#82C8F9]/30 cursor-pointer shadow-sm"
                          title="Salin Kode ke Clipboard"
                        >
                          {copiedCode ? (
                            <>
                              <FiCheck className="w-3.5 h-3.5 text-emerald-300" />
                              <span className="text-emerald-300">Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <FiCopy className="w-3.5 h-3.5 text-[#82C8F9]" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-amber-300 font-medium">
                        Belum ada kode aktif. Klik &quot;Generate Kode Baru (1x24 Jam)&quot; untuk membuat kode akses pendaftaran.
                      </span>
                    )}
                  </div>

                  {/* Informasi Waktu Kedaluwarsa */}
                  {activeCodeInfo?.code && (
                    <div className="sm:border-l sm:border-[#0A4BA8] sm:pl-4 space-y-1 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs">
                        <FiClock className={`w-3.5 h-3.5 ${activeCodeInfo.isExpired ? "text-rose-400" : "text-[#82C8F9]"}`} />
                        <span className="text-slate-300">
                          Sisa:{" "}
                          <strong className={activeCodeInfo.isExpired ? "text-rose-400" : "text-emerald-300 font-mono"}>
                            {activeCodeInfo.remainingFormatted}
                          </strong>
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        {activeCodeInfo.isExpired
                          ? "Kode telah melewati 24 jam dan kedaluwarsa."
                          : `Berakhir: ${new Date(activeCodeInfo.expiresAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB (${new Date(activeCodeInfo.expiresAt).toLocaleDateString("id-ID")})`}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* TAMPILAN UNTUK REVIEWER NON-LEAD (Jalur Undangan / Promosi) */
                <div className="p-3.5 rounded-xl bg-[#082466]/40 border border-amber-500/30 flex items-start gap-3 text-left">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                    <FiLock className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <p className="text-xs font-bold text-amber-200">
                      Akses Token Dibatasi Khusus Reviewer Utama
                    </p>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Sesuai kebijakan otorisasi tim, Reviewer jalur invite/promosi tidak dapat melihat ataupun membuat token pendaftaran.
                      Hak pembuatan dan pembagian kode akses pendaftaran 1x24 jam dipegang eksklusif oleh <strong>Reviewer Utama</strong>(<code className="text-[#82C8F9] font-mono"></code>).
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#0A4BA8]/80">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <FiSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Cari nama, email, atau divisi..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#82C8F9] focus:ring-2 focus:ring-[#1571DC]/30 transition-all"
                />
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: "all", label: `Semua (${teamUsers.length})` },
                  { id: "pegawai", label: `Anggota (${totalStaffCount})` },
                  { id: "atasan", label: `Reviewer (${totalReviewerCount})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setUserRoleFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      userRoleFilter === f.id
                        ? "bg-[#1571DC] text-white shadow font-bold"
                        : "bg-[#010F22]/80 text-slate-400 hover:text-white border border-[#0A4BA8]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* User List Grid / Table */}
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredUsers.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#010F22]/60 border border-[#0A4BA8] text-xs text-slate-400">
                  Tidak ada anggota tim yang cocok dengan kriteria pencarian.
                </div>
              ) : (
                filteredUsers.map((user) => {
                  const isUserAtasan = user.role === "atasan";
                  const isLeadReviewer = (user.email || "").trim().toLowerCase() === PRIMARY_REVIEWER_EMAIL;
                  const isMasterAdmin = user.email === "admin@computing.id";
                  const isCurrentSessionUser = user.email === currentUser?.email;

                  return (
                    <motion.div
                      key={user.email}
                      initial={shouldReduceMotion ? {} : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] hover:border-[#1571DC] transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md backdrop-blur-md"
                    >
                      {/* User Identity */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#082466] border border-[#0A4BA8] overflow-hidden flex items-center justify-center shrink-0 shadow">
                          <img
                            src={user.avatar && !user.avatar.includes("dicebear") ? user.avatar : "/default-avatar.png"}
                            alt={user.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "/default-avatar.png";
                            }}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h5 className="text-sm font-semibold text-white truncate">
                              {user.name}
                            </h5>
                            {isCurrentSessionUser && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#1571DC]/30 text-[#82C8F9] border border-[#1571DC]/50">
                                Anda
                              </span>
                            )}
                            {isLeadReviewer && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                                <FiShield className="w-3 h-3" /> Reviewer Utama
                              </span>
                            )}
                            {isMasterAdmin && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                Master Admin
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 flex-wrap">
                            <span className="text-slate-300">{user.email}</span>
                            <span className="text-slate-500">/</span>
                            <span>{user.division || "Social Media Specialist"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Role Status Badge & Action Buttons */}
                      <div className="flex items-center gap-2 self-start md:self-center shrink-0 flex-wrap">
                        {/* Role Status Pill */}
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                            isUserAtasan
                              ? "bg-[#0A4BA8] text-[#82C8F9] border-[#1571DC]"
                              : "bg-[#082466] text-slate-300 border-[#0A4BA8]"
                          }`}
                        >
                          {isUserAtasan ? (
                            <>
                              <FiShield className="w-3.5 h-3.5 text-[#82C8F9]" />
                              <span>Reviewer</span>
                            </>
                          ) : (
                            <>
                              <FiUserCheck className="w-3.5 h-3.5 text-slate-400" />
                              <span>Anggota</span>
                            </>
                          )}
                        </span>

                        {/* Action: Promote to Reviewer */}
                        {!isUserAtasan && (
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handlePromote(user)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow transition-all flex items-center gap-1 border border-[#82C8F9]/40 cursor-pointer"
                            title="Setujui dan jadikan Reviewer"
                          >
                            <FiArrowUp className="w-3.5 h-3.5" />
                            <span>Jadikan Reviewer</span>
                          </motion.button>
                        )}

                        {/* Action: Demote to Anggota (Kecuali Reviewer Utama) */}
                        {isUserAtasan && !isLeadReviewer && !isMasterAdmin && (
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleDemote(user)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#082466] hover:bg-rose-950/80 hover:text-rose-300 text-slate-300 text-xs font-medium border border-[#0A4BA8] hover:border-rose-500/40 transition-all flex items-center gap-1 cursor-pointer"
                            title="Kembalikan ke status Anggota"
                          >
                            <FiArrowDown className="w-3.5 h-3.5" />
                            <span>Turunkan ke Anggota</span>
                          </motion.button>
                        )}

                        {/* Action: Delete Account */}
                        {!isLeadReviewer && !isMasterAdmin && !isCurrentSessionUser && (
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Hapus akun"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Access Grid (8 Modul Utama) */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">
          Modul Kerja & Navigasi Cepat
        </h3>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                variants={itemFadeUp}
                whileHover={shouldReduceMotion ? {} : { y: -4, transition: { duration: 0.2 } }}
                onClick={() => setActiveTab(item.id)}
                className="group p-5 rounded-2xl bg-gradient-to-b from-[#082466] to-[#010F22] border border-[#0A4BA8] hover:border-[#1571DC] transition-all cursor-pointer flex flex-col justify-between space-y-4 shadow-xl relative overflow-hidden"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#010F22] border border-[#0A4BA8] flex items-center justify-center text-[#82C8F9] group-hover:bg-[#1571DC] group-hover:text-white transition-all shadow">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8]">
                      {item.badge}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-semibold text-white text-base group-hover:text-[#82C8F9] transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-slate-300 text-xs mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-[#82C8F9] group-hover:text-white transition-colors pt-2 border-t border-[#0A4BA8]">
                  <span>Akses Modul</span>
                  <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Brand Identity Snapshot Bar */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.4 }}
        className="p-6 rounded-2xl bg-gradient-to-r from-[#082466] to-[#010F22] border border-[#0A4BA8] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl relative overflow-hidden"
      >
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-white">
            Prinsip Komunikasi Brand
          </h4>
          <p className="text-xs text-slate-300">
            Pilar komunikasi Computing ID: Edukasi mendalam, solusi terpercaya, dan kredibilitas teknis.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs px-3 py-1 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8] font-medium">
            Kompeten
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8] font-medium">
            Terpercaya
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8] font-medium">
            Membumi
          </span>
        </div>
      </motion.div>
    </div>
  );
}
