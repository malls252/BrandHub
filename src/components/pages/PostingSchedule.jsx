import React, { useState, useEffect } from "react";
import {
  FiClock,
  FiZap,
  FiCalendar,
  FiFilter,
  FiPlus,
  FiCheckCircle,
  FiXCircle,
  FiLayers,
  FiTrendingUp,
  FiCompass,
  FiActivity,
  FiInfo,
  FiTarget,
} from "react-icons/fi";
import { motion, useReducedMotion } from "framer-motion";
import {
  InstagramIcon,
  TikTokIcon,
  YoutubeIcon,
} from "../common/BrandSocialIcons";
import {
  weeklyScheduleMatrix,
  platformDeepDive,
} from "../../data/postingSchedule";

export default function PostingSchedule({ onShowToast, onOpenNewContentModal }) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [currentWibTime, setCurrentWibTime] = useState("");
  const [currentDayName, setCurrentDayName] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format WIB (UTC+7)
      const options = { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false };
      const timeString = now.toLocaleTimeString("id-ID", options);
      const dayIndex = now.getDay(); // 0 = Minggu, 1 = Senin, ...
      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      
      setCurrentWibTime(`${timeString} WIB`);
      setCurrentDayName(days[dayIndex]);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getPlatformBadge = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return (
          <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-pink-950/60 text-pink-300 border border-pink-500/30">
            <InstagramIcon className="w-3.5 h-3.5" /> Instagram
          </span>
        );
      case "tiktok":
        return (
          <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-cyan-950/60 text-cyan-300 border border-cyan-500/30">
            <TikTokIcon className="w-3.5 h-3.5" /> TikTok
          </span>
        );
      case "youtube":
        return (
          <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-red-950/60 text-red-300 border border-red-500/30">
            <YoutubeIcon className="w-3.5 h-3.5" /> YouTube
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
            <FiClock className="w-3.5 h-3.5" /> {platform}
          </span>
        );
    }
  };

  const handleScheduleFromSlot = (dayItem, slot) => {
    const dayMap = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 0 };
    const targetDayIndex = dayMap[dayItem.day];
    const now = new Date();
    const currentDayIndex = now.getDay();
    let diff = targetDayIndex - currentDayIndex;
    if (diff < 0) diff += 7; // next week
    const targetDate = new Date(now.getTime() + diff * 24 * 60 * 60 * 1000);
    const dateString = targetDate.toISOString().split("T")[0];

    onOpenNewContentModal?.("draft", {
      title: slot.exampleTopic || `Konten ${slot.contentType} (${dayItem.day})`,
      pillar: slot.pillar || "Edukasi",
      platform: slot.platform,
      scheduledDate: dateString,
      scheduledTime: slot.timeRaw || "12:00",
      notes: `Slot Rekomendasi: ${slot.time} (${slot.format}). Perilaku Audiens: ${slot.audienceBehavior}`,
      tags: [slot.platform, slot.pillar, slot.format?.split(" ")[0]],
    });

    onShowToast?.({
      type: "success",
      message: `Membuka form draf untuk slot ${dayItem.day} pukul ${slot.timeRaw} WIB`,
    });
  };

  const todayMatrix = weeklyScheduleMatrix.find((d) => d.day === currentDayName) || weeklyScheduleMatrix[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Header Info Banner with Cyber Glassmorphism */}
      <div className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 space-y-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Rekomendasi Waktu & Jadwal Unggah Konten
            </h2>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Panduan berbasis riset perilaku pengguna IT, developer, dan pebisnis di Indonesia.
              Unggah konten pada jam emas untuk menjangkau jangkauan (reach) dan interaksi organik tertinggi.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.025, y: -1 }}
            whileTap={{ scale: 0.975 }}
            onClick={() => onOpenNewContentModal?.("draft")}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shrink-0 shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-2 border border-[#82C8F9]/40 self-start md:self-center cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
            <span>Buat Jadwal Konten</span>
          </motion.button>
        </div>

        {/* Live Today Widget Bar */}
        <div className="p-4 rounded-xl bg-[#010F22]/90 border border-[#0A4BA8] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#082466] border border-[#1571DC] flex items-center justify-center text-[#82C8F9] shrink-0 shadow">
              <FiActivity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">
                  Hari Ini: <strong className="text-[#82C8F9]">{currentDayName}</strong>
                </span>
                <span className="text-[11px] font-mono text-slate-400 bg-[#082466] px-2 py-0.5 rounded border border-[#0A4BA8]">
                  {currentWibTime}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Tema Hari Ini: <span className="text-emerald-400 font-semibold">{todayMatrix?.theme}</span> — {todayMatrix?.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center shrink-0 flex-wrap">
            {todayMatrix?.slots.map((s, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleScheduleFromSlot(todayMatrix, s)}
                className="px-3 py-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-slate-200 hover:text-white text-xs font-mono border border-[#0A4BA8] hover:border-[#82C8F9] transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                title="Klik untuk jadwalkan konten di slot ini"
              >
                <FiZap className="w-3.5 h-3.5 text-amber-400" />
                <span>{s.timeRaw} WIB ({s.platform})</span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* PLATFORM FILTER BAR */}
      <div className="p-3 md:p-4 rounded-2xl bg-[#082466]/90 border border-[#0A4BA8] shadow-xl backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <FiFilter className="w-3.5 h-3.5 text-[#82C8F9]" />
          <span>Saring Berdasarkan Platform:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 shrink-0">
          {[
            { id: "all", label: "Semua Platform", icon: null },
            { id: "Instagram", label: "Instagram", icon: <InstagramIcon className="w-3.5 h-3.5 text-pink-400" /> },
            { id: "TikTok", label: "TikTok", icon: <TikTokIcon className="w-3.5 h-3.5 text-cyan-300" /> },
            { id: "YouTube", label: "YouTube", icon: <YoutubeIcon className="w-3.5 h-3.5 text-red-400" /> },
          ].map((plat) => (
            <button
              key={plat.id}
              type="button"
              onClick={() => setSelectedPlatform(plat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                selectedPlatform === plat.id
                  ? "bg-[#1571DC] text-white font-semibold border-[#82C8F9]/60 shadow-md shadow-[#1571DC]/25"
                  : "bg-[#010F22] text-slate-400 hover:text-white border-[#0A4BA8] hover:border-[#1571DC]/60"
              }`}
            >
              {plat.icon}
              <span>{plat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: MATRIKS JADWAL MINGGUAN (SENIN - MINGGU) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-[#0A4BA8] pb-3">
          <div>
            <h3 className="text-base md:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <FiCalendar className="w-5 h-5 text-[#82C8F9]" />
              <span>Matriks Mingguan (Senin – Minggu)</span>
            </h3>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8] shrink-0">
            7 Hari
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {weeklyScheduleMatrix.map((dayItem) => {
            const matchingSlots = dayItem.slots.filter(
              (s) =>
                selectedPlatform === "all" ||
                s.platform.toLowerCase() === selectedPlatform.toLowerCase()
            );

            if (matchingSlots.length === 0 && selectedPlatform !== "all") {
              return null;
            }

            const isToday = dayItem.day === currentDayName;

            return (
              <motion.div
                key={dayItem.dayCode}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className={`rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border overflow-hidden shadow-2xl backdrop-blur-xl transition-all ${
                  isToday
                    ? "border-[#1571DC] ring-2 ring-[#1571DC]/30"
                    : "border-[#0A4BA8]"
                }`}
              >
                {/* Day Header */}
                <div className="p-4 md:p-5 bg-[#010F22]/90 border-b border-[#0A4BA8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-sm font-semibold px-3 py-1 rounded-lg ${
                          isToday
                            ? "bg-[#1571DC] text-white"
                            : "bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]"
                        }`}
                      >
                        {dayItem.day}
                      </span>
                      {isToday && (
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Hari Ini
                        </span>
                      )}
                      <h3 className="text-base font-bold text-white">{dayItem.theme}</h3>
                    </div>
                    <p className="text-xs text-slate-300">{dayItem.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[#082466] text-slate-300 border border-[#0A4BA8]">
                      Intensitas: <strong className="text-[#82C8F9]">{dayItem.intensity}</strong>
                    </span>
                  </div>
                </div>

                {/* Slots List in the Day */}
                <div className="p-4 md:p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {matchingSlots.map((slot) => (
                      <motion.div
                        key={slot.id}
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.15 }}
                        className="p-4 rounded-2xl bg-[#010F22]/80 border border-[#0A4BA8] flex flex-col justify-between hover:border-[#1571DC] transition-all space-y-4 shadow-lg group backdrop-blur-md"
                      >
                        <div className="space-y-3">
                          {/* Top Meta Row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-[#82C8F9] bg-[#082466] px-2.5 py-1 rounded-lg border border-[#0A4BA8] flex items-center gap-1.5">
                                <FiClock className="w-3.5 h-3.5 text-[#82C8F9]" /> {slot.time}
                              </span>
                            </div>
                            {getPlatformBadge(slot.platform)}
                          </div>

                          {/* Format & Pillar Pills */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-emerald-300 border border-emerald-500/30">
                              Pilar: {slot.pillar}
                            </span>
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-slate-300 border border-[#0A4BA8]">
                              Format: {slot.format}
                            </span>
                          </div>

                          {/* Recommended Topic */}
                          <div className="space-y-1">
                            <span className="text-xs text-slate-400 block font-medium">
                              Contoh topik rekomendasi:
                            </span>
                            <h5 className="text-sm font-semibold text-white group-hover:text-[#82C8F9] transition-colors leading-snug">
                              {slot.exampleTopic}
                            </h5>
                          </div>

                          {/* Audience Context / Why this time? */}
                          <div className="p-3 rounded-xl bg-[#082466]/70 border border-[#0A4BA8] space-y-1 text-xs shadow-sm">
                            <span className="text-xs text-[#82C8F9] font-medium flex items-center gap-1.5">
                              <FiInfo className="w-3.5 h-3.5" /> Mengapa jam ini?
                            </span>
                            <p className="text-slate-300 text-xs leading-relaxed">
                              {slot.audienceBehavior}
                            </p>
                          </div>
                        </div>

                        {/* Quick Action Button */}
                        <div className="pt-3 border-t border-[#0A4BA8]/80 flex items-center justify-between">
                          <span className="text-xs text-slate-400">
                            Tingkat interaksi: <strong className="text-emerald-400 font-medium">{slot.engagement}</strong>
                          </span>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleScheduleFromSlot(dayItem, slot)}
                            className="px-3 py-1.5 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-xs font-semibold shadow transition-all flex items-center gap-1.5 border border-[#82C8F9]/30 cursor-pointer"
                          >
                            <FiPlus className="w-3.5 h-3.5" />
                            <span>Jadwalkan di Jam Ini</span>
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: PANDUAN JAM EMAS PER PLATFORM (INSTAGRAM, TIKTOK, YOUTUBE) */}
      <div className="space-y-4 pt-6">
        <div className="flex items-center justify-between gap-2 border-b border-[#0A4BA8] pb-3">
          <div>
            <h3 className="text-base md:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <FiLayers className="w-5 h-5 text-[#82C8F9]" />
              <span>Panduan Jam Emas per Platform</span>
            </h3>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8] shrink-0">
            3 Platform
          </span>
        </div>

        <div className={`grid gap-6 ${
          selectedPlatform === "all"
            ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1 max-w-2xl mx-auto"
        }`}>
          {platformDeepDive
            .filter(
              (p) =>
                selectedPlatform === "all" ||
                p.platformName.toLowerCase().includes(selectedPlatform.toLowerCase())
            )
            .map((plat) => (
              <motion.div
                key={plat.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] hover:border-[#1571DC] transition-all overflow-hidden shadow-2xl flex flex-col justify-between backdrop-blur-xl h-full"
              >
                {/* Platform Header */}
                <div className="p-4 md:p-5 bg-[#010F22]/90 border-b border-[#0A4BA8]">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-[#082466] border border-[#0A4BA8] shrink-0">
                        {plat.id === "instagram" && <InstagramIcon className="w-6 h-6 text-pink-400" />}
                        {plat.id === "tiktok" && <TikTokIcon className="w-6 h-6 text-cyan-300" />}
                        {plat.id === "youtube" && <YoutubeIcon className="w-6 h-6 text-red-400" />}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white leading-tight">
                          {plat.platformName}
                        </h3>
                        <span className="inline-block mt-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
                          {plat.badge}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Target Audience & Best Days */}
                  <div className="space-y-2 pt-2.5 border-t border-[#0A4BA8]/60 text-xs">
                    <div className="flex items-start gap-2 text-slate-300">
                      <FiTarget className="w-3.5 h-3.5 text-[#82C8F9] shrink-0 mt-0.5" />
                      <span className="leading-snug text-slate-300">{plat.targetAudience}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 shrink-0">
                        <FiCalendar className="w-3.5 h-3.5 text-[#82C8F9] shrink-0" />
                        <span>Hari Terbaik:</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {plat.bestDays.map((day, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-lg bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]"
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-4 md:p-5 space-y-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    {/* Golden Hours Section */}
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <FiZap className="w-3.5 h-3.5 text-amber-400" />
                        <span>Slot Jam Emas (Prime Time)</span>
                      </div>
                      <div className="space-y-2">
                        {plat.goldenHours.map((g, gIdx) => (
                          <div
                            key={gIdx}
                            className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] hover:border-[#1571DC] transition-colors space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#82C8F9] bg-[#082466] px-2.5 py-1 rounded-lg border border-[#0A4BA8]">
                                {g.time}
                              </span>
                              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-emerald-300 border border-emerald-500/30 shrink-0">
                                {g.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {g.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Formats */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <FiLayers className="w-3.5 h-3.5 text-[#82C8F9]" />
                        <span>Format Rekomendasi</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {plat.recommendedFormats.map((fmt, fIdx) => (
                          <span
                            key={fIdx}
                            className="text-xs px-2.5 py-1 rounded-lg bg-[#082466] text-slate-200 border border-[#0A4BA8] flex items-center gap-1.5"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#82C8F9] shrink-0" />
                            <span>{fmt}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Do's and Don'ts */}
                  <div className="space-y-3 pt-3 border-t border-[#0A4BA8]">
                    {/* Do's */}
                    <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-emerald-500/20 space-y-2">
                      <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                        <FiCheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Praktik yang Dianjurkan</span>
                      </span>
                      <ul className="text-xs text-slate-300 space-y-1.5 pl-0.5">
                        {plat.dos.map((d, dIdx) => (
                          <li key={dIdx} className="leading-relaxed flex items-start gap-2">
                            <span className="text-emerald-400 font-bold shrink-0">✓</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Don'ts */}
                    <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-rose-500/20 space-y-2">
                      <span className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                        <FiXCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Praktik yang Perlu Dihindari</span>
                      </span>
                      <ul className="text-xs text-slate-300 space-y-1.5 pl-0.5">
                        {plat.donts.map((d, dIdx) => (
                          <li key={dIdx} className="leading-relaxed flex items-start gap-2">
                            <span className="text-rose-400 font-bold shrink-0">✕</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
}

