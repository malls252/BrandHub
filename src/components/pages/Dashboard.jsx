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
} from "react-icons/fi";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { brandInfo } from "../../data/brandData";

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
  const shouldReduceMotion = useReducedMotion();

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
