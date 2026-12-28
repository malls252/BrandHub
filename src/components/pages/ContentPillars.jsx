import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiLayers,
  FiCopy,
  FiCheck,
  FiVideo,
  FiFilter,
  FiPlus,
  FiCompass,
  FiSearch,
  FiTarget,
  FiTrendingUp,
  FiServer,
  FiTag,
  FiCpu,
  FiCalendar,
  FiShield,
  FiUsers,
  FiActivity,
} from "react-icons/fi";
import {
  InstagramIcon,
  TikTokIcon,
  YoutubeIcon,
} from "../common/BrandSocialIcons";
import {
  contentPillars,
  pillarDistributionMetrics,
} from "../../data/contentPillars";

export default function ContentPillars({
  onShowToast,
  onOpenNewContentModal,
  onAddCard,
  setActiveTab,
  currentUser,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedPillarId, setSelectedPillarId] = useState("all");
  const [selectedTech, setSelectedTech] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const techOptions = [
    "all",
    "VPS",
    "Hosting",
    "Proxmox",
    "MikroTik",
    "Juniper",
    "cPanel",
    "Security",
    "Community",
  ];

  // Helper Platform Icon
  const getPlatformBadge = (platformString) => {
    const isYouTube = platformString?.includes("YouTube");
    const isInstagram = platformString?.includes("Instagram");
    const isTikTok = platformString?.includes("TikTok");

    return (
      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-mono">
        {isInstagram && <InstagramIcon className="w-3.5 h-3.5 text-pink-400" />}
        {isTikTok && <TikTokIcon className="w-3.5 h-3.5 text-cyan-400" />}
        {isYouTube && <YoutubeIcon className="w-3.5 h-3.5 text-red-400" />}
        <span>{platformString}</span>
      </div>
    );
  };

  const handleCopyHook = (idea) => {
    navigator.clipboard.writeText(idea.hook || idea.title);
    setCopiedId(idea.id);
    onShowToast?.({
      type: "success",
      message: `Hook materi untuk "${idea.title.slice(0, 25)}..." berhasil disalin.`,
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Otomatis masukkan ide sebagai draft baru ke Kanban Content Planner
  const handleCreateDraftFromIdea = (idea, pillar) => {
    const newCard = {
      id: `card-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: idea.title,
      pillar: pillar.name,
      platform: idea.platform?.includes("TikTok")
        ? "TikTok"
        : idea.platform?.includes("YouTube")
        ? "YouTube"
        : "Instagram",
      status: "draft",
      scheduledDate: new Date().toISOString().split("T")[0],
      scheduledTime: "12:00",
      assignee: currentUser?.name || "Tim Kreatif",
      priority: "Medium",
      designUrl: "",
      notes: `Hook Pembuka: "${idea.hook}"\nFormat Target: ${idea.format}\nFokus Teknologi: ${idea.techFocus}`,
      tags: [pillar.name, idea.techFocus, ...(idea.tags || [])],
      comments: [],
      needsRevision: false,
    };

    onAddCard?.(newCard);
    onShowToast?.({
      type: "success",
      message: `Draf untuk pilar "${pillar.name}" berhasil otomatis masuk ke Draft Kanban!`,
    });
    setActiveTab?.("content-planner");
  };

  // Filter Pillars and Ideas
  const filteredPillars = contentPillars
    .filter((p) => selectedPillarId === "all" || p.id === selectedPillarId)
    .map((pillar) => {
      const matchingIdeas = pillar.ideas.filter((idea) => {
        const matchesSearch =
          searchQuery.trim() === "" ||
          idea.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          idea.hook?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          idea.techFocus?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (idea.tags && idea.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

        const matchesTech =
          selectedTech === "all" ||
          idea.techFocus?.toLowerCase().includes(selectedTech.toLowerCase()) ||
          (idea.tags && idea.tags.some((t) => t.toLowerCase().includes(selectedTech.toLowerCase())));

        return matchesSearch && matchesTech;
      });

      return {
        ...pillar,
        ideas: matchingIdeas,
      };
    })
    .filter((pillar) => pillar.ideas.length > 0 || searchQuery.trim() === "");

  const totalIdeasCount = contentPillars.reduce((acc, p) => acc + p.ideas.length, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Header Info & Strategy Summary with Cyber Glassmorphism */}
      <div className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 space-y-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              5 Pilar Konten Utama Computing ID
            </h2>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Struktur pembagian konten media sosial Computing ID untuk menjaga keseimbangan antara edukasi teknis,
              solusi kebutuhan produk, kredibilitas infrastruktur, keamanan data, dan kedekatan interaksi komunitas.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.025, y: -1 }}
            whileTap={{ scale: 0.975 }}
            onClick={() => onOpenNewContentModal?.("draft")}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shrink-0 shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-2 border border-[#82C8F9]/40 self-start md:self-center cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
            <span>Buat Konten Baru</span>
          </motion.button>
        </div>

        {/* Visual Ratio Distribution Bar */}
        <div className="space-y-2.5 pt-4 border-t border-[#0A4BA8]/80">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <FiTrendingUp className="w-3.5 h-3.5 text-[#82C8F9]" /> Matriks Rasio Distribusi Publikasi Bulanan:
            </span>
            <span className="text-slate-400 font-medium text-xs">
              Total {totalIdeasCount} Bank Ide Terjadwal
            </span>
          </div>

          {/* Color Progress Bar */}
          <div className="h-3.5 w-full bg-[#010F22]/80 rounded-full overflow-hidden flex border border-[#0A4BA8] p-0.5 shadow-inner">
            <div style={{ width: "30%" }} className="bg-[#1571DC] h-full rounded-l-full" title="Edukasi (30%)"></div>
            <div style={{ width: "25%" }} className="bg-[#82C8F9] h-full" title="Solusi (25%)"></div>
            <div style={{ width: "20%" }} className="bg-[#0A4BA8] h-full" title="Infrastruktur (20%)"></div>
            <div style={{ width: "15%" }} className="bg-emerald-500 h-full" title="Trust & Security (15%)"></div>
            <div style={{ width: "10%" }} className="bg-cyan-500 h-full rounded-r-full" title="Engagement & Brand (10%)"></div>
          </div>

          {/* Distribution Legend Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
            {pillarDistributionMetrics.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedPillarId(item.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer space-y-1 shadow-sm ${
                  selectedPillarId === item.id
                    ? "bg-[#082466] border-[#1571DC] ring-1 ring-[#1571DC]"
                    : "bg-[#010F22]/80 border-[#0A4BA8] hover:border-[#1571DC]/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white truncate">
                    {item.number}. {item.label}
                  </span>
                  <span className="text-xs font-semibold text-[#82C8F9]">{item.percentage}</span>
                </div>
                <span className="text-[11px] text-slate-400 block truncate">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar with Glassmorphism */}
      <div className="bg-gradient-to-r from-[#082466]/90 to-[#010F22]/90 p-4 rounded-2xl border border-[#0A4BA8] space-y-3 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Tech Tag Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0 font-medium">
              <FiTag className="w-3.5 h-3.5 text-[#82C8F9]" /> Filter Topik:
            </span>
            {techOptions.map((tech) => (
              <button
                key={tech}
                onClick={() => setSelectedTech(tech)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer ${
                  selectedTech.toLowerCase() === tech.toLowerCase()
                    ? "bg-[#1571DC] text-white font-bold shadow"
                    : "bg-[#010F22]/80 text-slate-300 hover:text-white border border-[#0A4BA8]"
                }`}
              >
                {tech === "all" ? "Semua Topik" : tech}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64 shrink-0">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ide, topik, hook..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 text-xs focus:outline-none focus:border-[#82C8F9] focus:ring-2 focus:ring-[#1571DC]/30 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-slate-400 hover:text-white absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Pillar Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-[#0A4BA8]/60">
          <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0 font-medium">
            <FiFilter className="w-3.5 h-3.5" /> Pilih Pilar:
          </span>
          <button
            onClick={() => setSelectedPillarId("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
              selectedPillarId === "all"
                ? "bg-[#1571DC] text-white font-bold shadow"
                : "bg-[#010F22]/80 text-slate-300 hover:text-white border border-[#0A4BA8]"
            }`}
          >
            Semua Pilar ({contentPillars.length})
          </button>
          {contentPillars.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPillarId(p.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                selectedPillarId === p.id
                  ? "bg-[#1571DC] text-white font-bold shadow"
                  : "bg-[#010F22]/80 text-slate-300 hover:text-white border border-[#0A4BA8]"
              }`}
            >
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30 text-[#82C8F9]">
                {p.number}
              </span>
              <span>{p.name}</span>
              <span className="text-[11px] opacity-75">({p.ratio})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Structured Content Pillars List */}
      <div className="space-y-8">
        {filteredPillars.map((pillar) => (
          <motion.div
            key={pillar.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] overflow-hidden shadow-2xl backdrop-blur-xl"
          >
            {/* Pillar Section Header */}
            <div className="p-5 md:p-6 bg-[#010F22]/90 border-b border-[#0A4BA8] space-y-4">
              {/* Row 1: Header Meta & Badges */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-lg bg-[#1571DC]/20 border border-[#1571DC]/50 text-[#82C8F9] font-mono font-bold text-xs tracking-wide">
                    {pillar.pillarTag || `PILAR ${pillar.number}`}
                  </span>
                  <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
                    {pillar.name}{" "}
                    <span className="text-xs md:text-sm text-slate-400 font-normal">
                      ({pillar.englishName})
                    </span>
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
                    {pillar.stage}
                  </span>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[#082466] text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <FiCalendar className="w-3.5 h-3.5" /> {pillar.frequency}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#1571DC] text-white shadow">
                    {pillar.ratio} Distribusi
                  </span>
                </div>
              </div>

              {/* Row 2: Tagline Quote & Clean Description */}
              <div className="p-3.5 rounded-xl bg-[#082466]/50 border border-[#0A4BA8] space-y-1.5">
                <p className="text-xs md:text-sm font-semibold text-[#82C8F9] italic">
                  "{pillar.tagline}"
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              {/* Row 3: 3 Highlight Cards (Target Audiens, Format Utama, Topik Kunci) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {/* Target Audiens */}
                <div className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Target Audiens
                  </span>
                  <p className="text-xs text-slate-200 leading-snug">
                    {pillar.targetAudience}
                  </p>
                </div>

                {/* Format Utama */}
                <div className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Format Utama
                  </span>
                  <p className="text-xs text-slate-200 leading-snug">
                    {Array.isArray(pillar.preferredFormats)
                      ? pillar.preferredFormats.join(" • ")
                      : pillar.preferredFormats}
                  </p>
                </div>

                {/* Fokus Topik */}
                <div className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Fokus Topik
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {pillar.focusTopics?.slice(0, 4).map((topic, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]"
                      >
                        {topic}
                      </span>
                    ))}
                    {pillar.focusTopics?.length > 4 && (
                      <span className="text-[10px] text-slate-400 px-1 py-0.5 self-center">
                        +{pillar.focusTopics.length - 4} lainnya
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Pillar Ideas Grid */}
            <div className="p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">
                  Bank Ide Hook & Konsep Siap Produksi ({pillar.ideas.length} Materi)
                </h4>
              </div>

              {pillar.ideas.length === 0 ? (
                <div className="p-8 text-center bg-[#010F22]/80 rounded-xl border border-dashed border-[#0A4BA8] text-xs text-slate-400">
                  Tidak ada materi yang cocok dengan pencarian / filter topik pada pilar ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pillar.ideas.map((idea) => (
                    <motion.div
                      key={idea.id}
                      whileHover={
                        shouldReduceMotion
                          ? {}
                          : {
                              scale: 1.02,
                              borderColor: "#82C8F9",
                              boxShadow: "0 0 16px rgba(21, 113, 220, 0.25)",
                            }
                      }
                      transition={{ duration: 0.2 }}
                      className="p-5 rounded-2xl bg-[#010F22]/80 border border-[#0A4BA8] flex flex-col justify-between transition-all group space-y-4 shadow-lg backdrop-blur-md"
                    >
                      <div className="space-y-3">
                        {/* Meta Tags Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
                            {idea.techFocus}
                          </span>
                          {getPlatformBadge(idea.platform)}
                        </div>

                        {/* Title */}
                        <h5 className="text-xs md:text-sm font-semibold text-white group-hover:text-[#82C8F9] transition-colors leading-snug">
                          {idea.title}
                        </h5>

                        {/* Format Indicator */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <FiVideo className="w-3.5 h-3.5 text-[#82C8F9]" />
                          <span>{idea.format}</span>
                        </div>

                        {/* Hook Box */}
                        {idea.hook && (
                          <div className="p-3 rounded-xl bg-[#082466]/80 border border-[#0A4BA8] space-y-1">
                            <span className="text-xs text-slate-400 block font-medium">
                              Naskah hook pembuka:
                            </span>
                            <p className="text-xs text-slate-200 italic leading-relaxed">
                              "{idea.hook}"
                            </p>
                          </div>
                        )}

                        {/* Tag Pills */}
                        {idea.tags && idea.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {idea.tags.map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#082466]/40 text-slate-400 border border-[#0A4BA8]/50"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons Row */}
                      <div className="pt-3 border-t border-[#0A4BA8]/80 grid grid-cols-2 gap-2">
                        <motion.button
                          whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                          onClick={() => handleCopyHook(idea)}
                          className="py-1.5 px-2 rounded-xl bg-[#082466] hover:bg-[#1571DC] text-slate-300 hover:text-white text-xs font-medium transition-colors flex items-center justify-center gap-1 border border-[#0A4BA8] cursor-pointer"
                        >
                          {copiedId === idea.id ? (
                            <>
                              <FiCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <FiCopy className="w-3.5 h-3.5" />
                              <span>Salin Hook</span>
                            </>
                          )}
                        </motion.button>

                        <motion.button
                          whileHover={shouldReduceMotion ? {} : { scale: 1.02 }}
                          whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                          onClick={() => handleCreateDraftFromIdea(idea, pillar)}
                          className="py-1.5 px-2 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-xs font-semibold shadow transition-all flex items-center justify-center gap-1 border border-[#82C8F9]/30 cursor-pointer"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                          <span>Jadikan Draf</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
