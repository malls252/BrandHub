import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiUsers,
  FiSearch,
  FiCheckCircle,
  FiXCircle,
  FiTrendingUp,
  FiTarget,
  FiBriefcase,
} from "react-icons/fi";
import {
  InstagramIcon,
  TikTokIcon,
  YoutubeIcon,
} from "../common/BrandSocialIcons";
import { competitorsData } from "../../data/competitorsData";

export default function Competitors() {
  const shouldReduceMotion = useReducedMotion();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCompetitors = competitorsData.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.targetMarket?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Header Banner with Cyber Glassmorphism */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 space-y-4 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Analisis Benchmark 3 Kompetitor Utama
            </h2>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Pemetaan strategi konten media sosial dari 3 pemain cloud hosting di Indonesia: 
              Inside Niagahoster, IDCloudHost, dan DomaiNesia guna menemukan celah diferensiasi Computing ID.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72 shrink-0">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari kompetitor / target pasar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 text-xs focus:outline-none focus:border-[#82C8F9] focus:ring-2 focus:ring-[#1571DC]/30 transition-all"
            />
          </div>
        </div>
      </motion.div>

      {/* Desktop Table View */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="hidden lg:block rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] overflow-hidden shadow-2xl backdrop-blur-xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#010F22]/90 border-b border-[#0A4BA8] text-xs font-semibold text-slate-300">
                <th className="py-4 px-6 w-1/4">Perusahaan & Kanal Resmi</th>
                <th className="py-4 px-6 w-1/4 text-emerald-300">Kekuatan Konten</th>
                <th className="py-4 px-6 w-1/4 text-rose-300">Kelemahan / Celah Konten</th>
                <th className="py-4 px-6 w-1/4 text-[#82C8F9]">Peluang Diferensiasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A4BA8]/50 text-xs text-slate-200">
              {filteredCompetitors.map((comp) => (
                <tr key={comp.id} className="hover:bg-[#0A4BA8]/20 transition-colors">
                  {/* Nama, Legal & Links */}
                  <td className="py-5 px-6 align-top space-y-2">
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8] inline-block">
                      {comp.category}
                    </span>
                    <div>
                      <h4 className="text-base font-semibold text-white">{comp.name}</h4>
                      <p className="text-xs text-slate-400">{comp.companyLegal}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] text-xs space-y-1 shadow-sm">
                      <span className="text-xs font-medium text-slate-400 block flex items-center gap-1.5">
                        <FiTarget className="w-3 h-3 text-[#82C8F9]" /> Target pasar:
                      </span>
                      <p className="text-slate-200">{comp.targetMarket}</p>
                    </div>

                    {/* Social links */}
                    <div className="flex items-center gap-2 pt-1">
                      {comp.channels.instagram && (
                        <motion.a
                          whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
                          whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                          href={comp.channels.instagram}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-[#010F22] text-pink-400 border border-[#0A4BA8] hover:border-pink-400/50 inline-flex items-center justify-center transition-colors"
                          title="Kunjungi Instagram"
                        >
                          <InstagramIcon className="w-3.5 h-3.5" />
                        </motion.a>
                      )}
                      {comp.channels.tiktok && (
                        <motion.a
                          whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
                          whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                          href={comp.channels.tiktok}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-[#010F22] text-cyan-300 border border-[#0A4BA8] hover:border-cyan-400/50 inline-flex items-center justify-center transition-colors"
                          title="Kunjungi TikTok"
                        >
                          <TikTokIcon className="w-3.5 h-3.5" />
                        </motion.a>
                      )}
                      {comp.channels.youtube && (
                        <motion.a
                          whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
                          whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                          href={comp.channels.youtube}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-[#010F22] text-red-400 border border-[#0A4BA8] hover:border-red-400/50 inline-flex items-center justify-center transition-colors"
                          title="Kunjungi YouTube"
                        >
                          <YoutubeIcon className="w-3.5 h-3.5" />
                        </motion.a>
                      )}
                    </div>
                  </td>

                  {/* Kekuatan */}
                  <td className="py-5 px-6 align-top">
                    <ul className="space-y-2">
                      {comp.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <FiCheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </td>

                  {/* Kelemahan */}
                  <td className="py-5 px-6 align-top">
                    <ul className="space-y-2">
                      {comp.weaknesses.map((w, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <FiXCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                          <span className="text-slate-300">{w}</span>
                        </li>
                      ))}
                    </ul>
                  </td>

                  {/* Peluang Kita */}
                  <td className="py-5 px-6 align-top">
                    <div className="p-3.5 rounded-xl bg-[#010F22]/90 border border-[#1571DC]/40 space-y-1.5 shadow-md">
                      <span className="text-xs font-semibold text-[#82C8F9] block">
                        Strategi Unggulan:
                      </span>
                      <p className="text-xs text-white leading-relaxed font-medium">
                        {comp.opportunityForUs}
                      </p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Mobile Card List View */}
      <div className="lg:hidden space-y-4">
        {filteredCompetitors.map((comp) => (
          <motion.div
            key={comp.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="p-5 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] space-y-4 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8] mb-1 inline-block">
                  {comp.category}
                </span>
                <h4 className="text-base font-semibold text-white">{comp.name}</h4>
                <p className="text-xs text-slate-400">{comp.companyLegal}</p>
              </div>

              {/* Social links */}
              <div className="flex items-center gap-1.5">
                {comp.channels.instagram && (
                  <motion.a
                    whileHover={shouldReduceMotion ? {} : { scale: 1.08 }}
                    whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                    href={comp.channels.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#010F22] text-pink-400 border border-[#0A4BA8] inline-flex items-center justify-center"
                    title="Kunjungi Instagram"
                  >
                    <InstagramIcon className="w-4 h-4" />
                  </motion.a>
                )}
                {comp.channels.tiktok && (
                  <motion.a
                    whileHover={shouldReduceMotion ? {} : { scale: 1.08 }}
                    whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                    href={comp.channels.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#010F22] text-cyan-300 border border-[#0A4BA8] inline-flex items-center justify-center"
                    title="Kunjungi TikTok"
                  >
                    <TikTokIcon className="w-4 h-4" />
                  </motion.a>
                )}
                {comp.channels.youtube && (
                  <motion.a
                    whileHover={shouldReduceMotion ? {} : { scale: 1.08 }}
                    whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                    href={comp.channels.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#010F22] text-red-400 border border-[#0A4BA8] inline-flex items-center justify-center"
                    title="Kunjungi YouTube"
                  >
                    <YoutubeIcon className="w-4 h-4" />
                  </motion.a>
                )}
              </div>
            </div>

            {/* Target Market */}
            <div className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] text-xs">
              <span className="text-xs font-medium text-slate-400 block mb-0.5">
                Target pasar:
              </span>
              <p className="text-slate-200">{comp.targetMarket}</p>
            </div>

            {/* Kekuatan */}
            <div className="p-3 rounded-xl bg-[#010F22]/80 border border-emerald-500/20">
              <span className="text-xs font-semibold text-emerald-300 block mb-1">
                Kekuatan Konten:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {comp.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-snug">
                    <span className="text-emerald-400 font-bold">•</span> {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Kelemahan */}
            <div className="p-3 rounded-xl bg-[#010F22]/80 border border-rose-500/20">
              <span className="text-xs font-semibold text-rose-300 block mb-1">
                Kelemahan / Celah:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {comp.weaknesses.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-snug">
                    <span className="text-rose-400 font-bold">•</span> {w}
                  </li>
                ))}
              </ul>
            </div>

            {/* Peluang */}
            <div className="p-3.5 rounded-xl bg-[#010F22]/90 border border-[#0A4BA8] space-y-1">
              <span className="text-xs font-semibold text-[#82C8F9] block">
                Peluang Diferensiasi:
              </span>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {comp.opportunityForUs}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
