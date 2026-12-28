import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FiSend,
  FiPlus,
  FiSearch,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiUser,
  FiTag,
  FiCheck,
  FiX,
  FiLayers,
  FiMessageSquare,
  FiCalendar,
  FiColumns,
  FiTrash2,
  FiInfo,
  FiFilter,
} from "react-icons/fi";
import {
  InstagramIcon,
  TikTokIcon,
  YoutubeIcon,
} from "../common/BrandSocialIcons";
import { contentPillars } from "../../data/contentPillars";

const PLATFORMS = ["Instagram", "TikTok", "YouTube"];

export default function ContentIdeas({
  ideas = [],
  onAddIdea,
  onApproveIdea,
  onRejectIdea,
  onDeleteIdea,
  onConvertToDraft,
  currentUser,
  onShowToast,
  setActiveTab,
}) {
  const isAtasan = currentUser?.role === "atasan";
  const isPegawai = currentUser?.role === "pegawai";
  const shouldReduceMotion = useReducedMotion();

  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "pending" | "approved" | "rejected"
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // Rejection Note Modal State
  const [rejectModalIdea, setRejectModalIdea] = useState(null);
  const [rejectNote, setRejectNote] = useState("");

  // New Idea Form State
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    pillar: contentPillars[0]?.name || "Edukasi",
    platform: "Instagram",
  });
  const [formErrors, setFormErrors] = useState({});

  // Stats
  const stats = {
    total: ideas.length,
    pending: ideas.filter((i) => i.status === "pending").length,
    approved: ideas.filter((i) => i.status === "approved").length,
    rejected: ideas.filter((i) => i.status === "rejected").length,
  };

  // Filter ideas
  const filteredIdeas = ideas.filter((item) => {
    const matchesFilter =
      activeFilter === "all" || item.status === activeFilter;

    const matchesSearch =
      searchQuery.trim() === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.pillar.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const handleOpenSubmitModal = () => {
    setFormData({
      title: "",
      description: "",
      pillar: contentPillars[0]?.name || "Edukasi",
      platform: "Instagram",
    });
    setFormErrors({});
    setIsSubmitModalOpen(true);
  };

  const handleSubmitNewIdea = (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = "Judul ide konten wajib diisi";
    }
    if (!formData.description.trim()) {
      errors.description = "Pembahasan singkat konsep wajib diisi";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const newIdea = {
      id: `idea-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: formData.title.trim(),
      description: formData.description.trim(),
      pillar: formData.pillar,
      platform: formData.platform,
      author: currentUser?.name || "Anggota",
      authorRole: currentUser?.role || "pegawai",
      status: "pending",
      adminNote: "",
      createdAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
    };

    onAddIdea?.(newIdea);
    setIsSubmitModalOpen(false);
    onShowToast?.({
      type: "success",
      message: "Ide konten baru berhasil diajukan dan menunggu peninjauan Reviewer.",
    });
  };

  const handleConfirmReject = () => {
    if (!rejectModalIdea) return;
    onRejectIdea?.(rejectModalIdea.id, rejectNote.trim() || "Belum sesuai dengan fokus konten saat ini.");
    onShowToast?.({
      type: "info",
      message: `Pengajuan ide "${rejectModalIdea.title.slice(0, 24)}..." telah ditandai ditolak.`,
    });
    setRejectModalIdea(null);
    setRejectNote("");
  };

  const handleApproveAndDraft = (idea) => {
    onApproveIdea?.(idea.id);
    onConvertToDraft?.(idea);
  };

  const getPlatformIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return <InstagramIcon className="w-3.5 h-3.5 text-pink-400 shrink-0" />;
      case "tiktok":
        return <TikTokIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case "youtube":
        return <YoutubeIcon className="w-3.5 h-3.5 text-red-400 shrink-0" />;
      default:
        return <FiTag className="w-3.5 h-3.5 text-[#82C8F9] shrink-0" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Top Banner & Strategy Info with Cyber Glassmorphism */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 shadow-2xl backdrop-blur-xl space-y-4 relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Pengajuan & Bank Ide Konten Tim
            </h2>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Ruang kolaborasi tim pelaksana untuk mengusulkan ide topik, judul, dan konsep pembahasan konten.
              Reviewer dapat memberikan konfirmasi (ACC) untuk otomatis masuk ke kolom Draft Kanban atau memberikan catatan penyesuaian.
            </p>
          </div>

          <motion.button
            whileHover={shouldReduceMotion ? {} : { scale: 1.025, y: -1 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.975 }}
            onClick={handleOpenSubmitModal}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white font-semibold text-xs shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-2 border border-[#82C8F9]/40 self-start md:self-center cursor-pointer shrink-0"
          >
            <FiPlus className="w-4 h-4" />
            <span>Ajukan Ide Baru</span>
          </motion.button>
        </div>

        {/* Quick Status Counters Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#0A4BA8]">
          <div
            onClick={() => setActiveFilter("all")}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              activeFilter === "all"
                ? "bg-[#010F22] border-[#1571DC] ring-1 ring-[#1571DC]"
                : "bg-[#010F22]/60 border-[#0A4BA8] hover:border-[#1571DC]/50"
            }`}
          >
            <span className="text-[11px] font-semibold text-slate-400 block">Total Pengajuan</span>
            <span className="text-xl font-bold text-white mt-0.5 block">{stats.total} Ide</span>
          </div>

          <div
            onClick={() => setActiveFilter("pending")}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              activeFilter === "pending"
                ? "bg-[#010F22] border-amber-500 ring-1 ring-amber-500/50"
                : "bg-[#010F22]/60 border-[#0A4BA8] hover:border-amber-500/50"
            }`}
          >
            <span className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
              <FiClock className="w-3 h-3" /> Menunggu ACC
            </span>
            <span className="text-xl font-bold text-white mt-0.5 block">{stats.pending} Ide</span>
          </div>

          <div
            onClick={() => setActiveFilter("approved")}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              activeFilter === "approved"
                ? "bg-[#010F22] border-emerald-500 ring-1 ring-emerald-500/50"
                : "bg-[#010F22]/60 border-[#0A4BA8] hover:border-emerald-500/50"
            }`}
          >
            <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
              <FiCheckCircle className="w-3 h-3" /> Disetujui
            </span>
            <span className="text-xl font-bold text-white mt-0.5 block">{stats.approved} Ide</span>
          </div>

          <div
            onClick={() => setActiveFilter("rejected")}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              activeFilter === "rejected"
                ? "bg-[#010F22] border-rose-500 ring-1 ring-rose-500/50"
                : "bg-[#010F22]/60 border-[#0A4BA8] hover:border-rose-500/50"
            }`}
          >
            <span className="text-[11px] font-semibold text-rose-300 flex items-center gap-1">
              <FiXCircle className="w-3 h-3" /> Belum disetujui
            </span>
            <span className="text-xl font-bold text-white mt-0.5 block">{stats.rejected} Ide</span>
          </div>
        </div>
      </motion.div>

      {/* Filter and Search Bar */}
      <div className="bg-[#082466] p-4 rounded-2xl border border-[#0A4BA8] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
            <FiFilter className="w-3.5 h-3.5 text-[#82C8F9]" /> Status:
          </span>
          {[
            { id: "all", label: `Semua (${stats.total})` },
            { id: "pending", label: `Menunggu ACC (${stats.pending})` },
            { id: "approved", label: `Disetujui (${stats.approved})` },
            { id: "rejected", label: `Ditolak (${stats.rejected})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
                activeFilter === tab.id
                  ? "bg-[#1571DC] text-white font-bold shadow"
                  : "bg-[#010F22] text-slate-300 hover:text-white border border-[#0A4BA8]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full md:w-72 shrink-0">
          <FiSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari ide / pengusul / topik..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 text-xs focus:outline-none focus:border-[#1571DC]"
          />
        </div>
      </div>

      {/* Content Ideas Grid */}
      <div className="space-y-4">
        {filteredIdeas.length === 0 ? (
          <div className="p-12 text-center bg-[#082466] rounded-2xl border border-dashed border-[#0A4BA8] space-y-3">
            <FiSend className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">
              Tidak ada ide konten yang sesuai dengan filter atau pencarian saat ini.
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Ajukan ide topik baru untuk memperkaya bank konten media sosial Computing ID.
            </p>
            <button
              onClick={handleOpenSubmitModal}
              className="px-4 py-2 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer mt-2"
            >
              <FiPlus className="w-4 h-4" />
              <span>Ajukan Ide Sekarang</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredIdeas.map((idea) => {
                const isOwner = currentUser?.name === idea.author;
                const canDelete = isAtasan || (isPegawai && isOwner && idea.status === "pending");

                return (
                  <motion.div
                    key={idea.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    whileHover={shouldReduceMotion ? {} : { y: -2, transition: { duration: 0.15 } }}
                    className={`p-5 rounded-2xl bg-gradient-to-b from-[#082466] to-[#010F22] border flex flex-col justify-between space-y-4 shadow-xl transition-all relative overflow-hidden group ${
                      idea.status === "approved"
                        ? "border-emerald-500/50 hover:border-emerald-400"
                        : idea.status === "rejected"
                        ? "border-rose-500/50 hover:border-rose-400"
                        : "border-[#0A4BA8] hover:border-[#1571DC]"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Status & Platform Tag Header */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#010F22] text-[11px] font-medium border border-[#0A4BA8] text-slate-300">
                            {getPlatformIcon(idea.platform)}
                            <span>{idea.platform}</span>
                          </span>
                          <span className="text-[11px] font-medium text-[#82C8F9] bg-[#010F22] px-2.5 py-0.5 rounded-full border border-[#0A4BA8]">
                            {idea.pillar}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {idea.status === "pending" && (
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                              <FiClock className="w-3 h-3" /> Menunggu Disetujui
                            </span>
                          )}
                          {idea.status === "approved" && (
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                              <FiCheck className="w-3 h-3" /> Disetujui
                            </span>
                          )}
                          {idea.status === "rejected" && (
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-rose-950/60 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                              <FiX className="w-3 h-3" /> Belum Disetujui
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Idea Title */}
                      <h4 className="text-sm md:text-base font-semibold text-white leading-snug break-words">
                        {idea.title}
                      </h4>

                      {/* Brief Discussion / Concept Box */}
                      <div className="p-3 rounded-xl bg-[#010F22] border border-[#0A4BA8] space-y-1">
                        <span className="text-xs font-medium text-slate-400 block">
                          Pembahasan singkat konsep:
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed break-words whitespace-pre-line">
                          {idea.description}
                        </p>
                      </div>

                      {/* Catatan Penyesuaian hanya jika ditolak */}
                      {idea.status === "rejected" && idea.adminNote && (
                        <div className="p-2.5 rounded-xl border text-xs space-y-0.5 bg-rose-950/30 border-rose-500/30 text-rose-200">
                          <span className="text-xs font-semibold block text-rose-300">
                            Catatan penyesuaian reviewer:
                          </span>
                          <p className="leading-snug italic">"{idea.adminNote}"</p>
                        </div>
                      )}
                    </div>

                    {/* Footer Meta & Actions */}
                    <div className="pt-3 border-t border-[#0A4BA8] space-y-3">
                      {/* Author & Date info */}
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <FiUser className="w-3 h-3 text-[#82C8F9]" />
                          <span className="text-slate-300 font-medium">{idea.author}</span>
                          <span className="text-[10px] text-slate-500">
                            ({idea.authorRole === "atasan" ? "Reviewer" : "Anggota"})
                          </span>
                        </span>
                        <span>
                          {new Date(idea.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>

                      {/* Action Buttons Row */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* 1. REVIEWER ACTIONS */}
                        {isAtasan && idea.status === "pending" && (
                          <div className="grid grid-cols-2 gap-2 w-full">
                            <motion.button
                              whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                              onClick={() => setRejectModalIdea(idea)}
                              className="py-1.5 px-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/40 text-xs font-medium transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <FiX className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </motion.button>

                            <motion.button
                              whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                              onClick={() => handleApproveAndDraft(idea)}
                              className="py-1.5 px-2 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-xs font-semibold shadow transition-all flex items-center justify-center gap-1 border border-[#82C8F9]/30 cursor-pointer"
                            >
                              <FiCheck className="w-3.5 h-3.5" />
                              <span>Setujui</span>
                            </motion.button>
                          </div>
                        )}

                        {/* If already approved -> Option to turn into Kanban Draft */}
                        {idea.status === "approved" && (
                          <div className="w-full py-1.5 px-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                            <FiCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Telah Disetujui & Masuk Kanban</span>
                          </div>
                        )}

                        {idea.status === "rejected" && (
                           <div className="w-full py-1 px-2 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-[11px] font-medium text-center">
                            Belum Disetujui
                          </div>
                        )}

                        {/* Anggota delete own pending idea / Reviewer delete */}
                        {canDelete && (
                          <button
                            onClick={() => {
                              if (window.confirm(`Hapus pengajuan ide "${idea.title}"?`)) {
                                onDeleteIdea?.(idea.id);
                                onShowToast?.({
                                  type: "info",
                                  message: "Pengajuan ide konten berhasil dihapus.",
                                });
                              }
                            }}
                            className="p-1.5 rounded-lg bg-[#010F22] hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-[#0A4BA8] text-xs transition-colors cursor-pointer ml-auto"
                            title="Hapus Pengajuan Ide"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* SUBMIT NEW IDEA MODAL */}
      <AnimatePresence>
        {isSubmitModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg rounded-2xl bg-[#082466] border border-[#1571DC]/50 p-6 shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#0A4BA8]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#1571DC] border border-[#82C8F9]/40 flex items-center justify-center text-white shadow">
                    <FiSend className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Ajukan Ide Konten Baru</h3>
                    <p className="text-[11px] text-slate-300">Pengusul: {currentUser?.name || "Anggota"}</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitNewIdea} className="space-y-4">
                {/* Judul Ide Konten */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Judul Ide Konten <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Masukan judul Ide-ide anda..."
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border text-white placeholder:text-slate-500 text-xs md:text-sm focus:outline-none focus:border-[#1571DC] ${
                      formErrors.title ? "border-rose-500" : "border-[#0A4BA8]"
                    }`}
                  />
                  {formErrors.title && (
                    <span className="text-[11px] text-rose-400 mt-1 block">{formErrors.title}</span>
                  )}
                </div>

                {/* Pembahasan Singkat */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Pembahasan Singkat / Konsep Pokok <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Jelaskan ringkadan dan poin-poin pembahasan..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border text-white placeholder:text-slate-500 text-xs md:text-sm focus:outline-none focus:border-[#1571DC] ${
                      formErrors.description ? "border-rose-500" : "border-[#0A4BA8]"
                    }`}
                  />
                  {formErrors.description && (
                    <span className="text-[11px] text-rose-400 mt-1 block">{formErrors.description}</span>
                  )}
                </div>

                {/* Platform & Pilar Selector Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                      Target Platform
                    </label>
                    <select
                      value={formData.platform}
                      onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white text-xs md:text-sm focus:outline-none focus:border-[#1571DC]"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                      Pilar Konten
                    </label>
                    <select
                      value={formData.pillar}
                      onChange={(e) => setFormData({ ...formData, pillar: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white text-xs md:text-sm focus:outline-none focus:border-[#1571DC]"
                    >
                      {contentPillars.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="pt-3 border-t border-[#0A4BA8] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#010F22] hover:bg-[#082466] text-slate-300 hover:text-white border border-[#0A4BA8] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>

                  <motion.button
                    whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-xs font-bold shadow-lg transition-all flex items-center gap-2 border border-[#82C8F9]/30 cursor-pointer"
                  >
                    <FiSend className="w-3.5 h-3.5" />
                    <span>Kirim Pengajuan Ide</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REJECTION REASON MODAL (KHUSUS ATASAN) */}
      <AnimatePresence>
        {rejectModalIdea && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md rounded-2xl bg-[#082466] border border-rose-500/50 p-6 shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#0A4BA8]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-950 border border-rose-500/50 flex items-center justify-center text-rose-300">
                    <FiX className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Belum dapat disetujui</h3>
                    <p className="text-[11px] text-slate-300 truncate max-w-[240px]">
                      {rejectModalIdea.title}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setRejectModalIdea(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Catatan :
                </label>
                <textarea
                  rows={3}
                  placeholder="Contoh: Topik ini sudah pernah dibahas minggu lalu, mohon cari sudut pandang lain..."
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 text-xs md:text-sm focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="pt-3 border-t border-[#0A4BA8] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRejectModalIdea(null)}
                  className="px-4 py-2 rounded-xl bg-[#010F22] hover:bg-[#082466] text-slate-300 hover:text-white border border-[#0A4BA8] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>

                <motion.button
                  whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                  onClick={handleConfirmReject}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold shadow-lg transition-all flex items-center gap-1.5 border border-rose-400/40 cursor-pointer"
                >
                  <FiX className="w-3.5 h-3.5" />
                  <span>Konfirmasi Tolak</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
