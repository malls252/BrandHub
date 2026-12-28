import React from "react";
import {
  FiLayers,
  FiSliders,
  FiUsers,
  FiCpu,
  FiClock,
  FiBookOpen,
  FiArrowRight,
} from "react-icons/fi";
import { motion, useReducedMotion } from "framer-motion";

export default function Dashboard({
  setActiveTab,
  currentUser,
}) {
  const shouldReduceMotion = useReducedMotion();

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
        </div>
      </div>

      {/* Quick Access Grid (6 Modul Utama) */}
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
