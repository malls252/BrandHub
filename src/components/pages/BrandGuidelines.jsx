import React from "react";
import {
  FiShield,
  FiLock,
  FiHeart,
  FiCheckCircle,
  FiXCircle,
  FiMessageSquare,
  FiHelpCircle,
  FiCheck,
  FiX,
  FiLayers,
  FiTarget,
  FiUsers,
  FiBriefcase,
  FiCpu,
  FiTrendingUp,
  FiAlertCircle,
} from "react-icons/fi";
import { motion, useReducedMotion } from "framer-motion";
import {
  brandCharacters,
  toneOfVoice,
  brandInfo,
  targetAudienceSegments,
} from "../../data/brandData";

export default function BrandGuidelines() {
  const shouldReduceMotion = useReducedMotion();

  const characterIcons = {
    ShieldCheck: FiShield,
    Lock: FiLock,
    HeartHandshake: FiHeart,
  };

  const getSegmentIcon = (id) => {
    switch (id) {
      case "business-owners":
        return <FiBriefcase className="w-5 h-5 text-amber-400" />;
      case "it-managers":
        return <FiShield className="w-5 h-5 text-[#82C8F9]" />;
      case "engineers-sysadmin":
        return <FiCpu className="w-5 h-5 text-cyan-300" />;
      case "developers-agencies":
        return <FiLayers className="w-5 h-5 text-pink-400" />;
      default:
        return <FiUsers className="w-5 h-5 text-white" />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemFadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-10 text-left"
    >
      {/* Header Info Banner with Cyber Glassmorphism */}
      <motion.div
        variants={itemFadeUp}
        className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Standar Karakter, Target Pasar & Tone of Voice
            </h2>
            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Komunikasi resmi Computing ID berakar pada keahlian infrastruktur IT enterprise (Juniper, MikroTik, Proxmox VE, dan cPanel).
              Seluruh materi publikasi harus memancarkan 3 karakter utama dan menyasar kebutuhan spesifik dari 4 segmen target pasar.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] shrink-0 text-left md:text-right shadow-md">
            <span className="text-[11px] text-slate-400 block">Tagline Resmi</span>
            <p className="text-xs font-semibold text-[#82C8F9] mt-0.5">"{brandInfo.tagline}"</p>
          </div>
        </div>
      </motion.div>

      {/* Bagian 1: 3 Karakter Utama Brand */}
      <motion.div variants={itemFadeUp} className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-white">
            3 Karakter Utama Brand
          </h3>
        </div>

        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {brandCharacters.map((char) => {
            const Icon = characterIcons[char.icon] || FiShield;
            return (
              <motion.div
                key={char.id}
                variants={itemFadeUp}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="p-5 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] hover:border-[#1571DC] flex flex-col justify-between shadow-xl backdrop-blur-xl transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#010F22] border border-[#0A4BA8] flex items-center justify-center text-[#82C8F9] shadow">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8]">
                      {char.badge}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-white">{char.title}</h4>
                    <p className="text-xs font-semibold text-[#82C8F9] mt-0.5">{char.subtitle}</p>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{char.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#0A4BA8]/80">
                  <div className="flex items-start gap-2 bg-[#010F22]/80 p-2.5 rounded-xl border border-[#0A4BA8]">
                    <FiHelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-300">
                      <strong className="text-white font-medium">Penerapan:</strong> {char.keyTakeaway}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Bagian 2: Target Pasar Utama Computing ID */}
      <motion.div variants={itemFadeUp} className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-white">
            Target Pasar & Profil Audiens Utama
          </h3>
        </div>

        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {targetAudienceSegments.map((segment) => (
            <motion.div
              key={segment.id}
              variants={itemFadeUp}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] hover:border-[#1571DC] overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col justify-between transition-all"
            >
              {/* Card Header */}
              <div className="p-5 bg-[#010F22]/90 border-b border-[#0A4BA8] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#082466] border border-[#0A4BA8] flex items-center justify-center">
                      {getSegmentIcon(segment.id)}
                    </div>
                    <div>
                      <h4 className="text-sm md:text-base font-bold text-white">{segment.roleTitle}</h4>
                      <span className="text-xs text-slate-300">{segment.avatarLabel}</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
                    {segment.badge}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pt-1">{segment.profile}</p>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-4 text-xs">
                {/* Pain Points */}
                <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-rose-500/20 space-y-2 shadow-sm">
                  <h5 className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                    <FiAlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>Keresahan & Kebutuhan Utama</span>
                  </h5>
                  <ul className="space-y-1.5 text-slate-300 pl-1">
                    {segment.painPoints.map((pain, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{pain}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Computing ID Solutions */}
                <div className="p-3.5 rounded-xl bg-[#010F22]/80 border border-emerald-500/20 space-y-2 shadow-sm">
                  <h5 className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                    <FiCheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Solusi Computing ID yang Relevan</span>
                  </h5>
                  <ul className="space-y-1.5 text-slate-300 pl-1">
                    {segment.computingSolutions.map((sol, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{sol}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tone Approach */}
                <div className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] space-y-1">
                  <span className="text-xs font-semibold text-[#82C8F9] block">
                    Pendekatan Komunikasi
                  </span>
                  <p className="text-slate-300 italic text-[11px] leading-relaxed">
                    "{segment.communicationTone}"
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Bagian 3: Tone of Voice - Panduan Praktis */}
      <motion.div variants={itemFadeUp} className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-white">
            Tone of Voice: Panduan Praktis Penulisan
          </h3>
        </div>

        <motion.div variants={containerVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kolom BOLEH (Do's) */}
          <motion.div
            variants={itemFadeUp}
            className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-emerald-500/30 overflow-hidden shadow-2xl backdrop-blur-xl"
          >
            <div className="px-5 py-3.5 bg-emerald-950/40 border-b border-emerald-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiCheckCircle className="w-4 h-4 text-emerald-400" />
                <h4 className="font-semibold text-white text-sm">Prinsip yang Dianjurkan</h4>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#010F22] text-emerald-300 border border-emerald-500/30">
                Standar Penulisan
              </span>
            </div>

            <div className="p-5 space-y-3.5">
              {toneOfVoice.dos.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] space-y-2 shadow-sm"
                >
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-md bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      <FiCheck className="w-3.5 h-3.5" />
                    </span>
                    <h5 className="text-xs font-semibold text-white leading-snug">{item.rule}</h5>
                  </div>

                  <div className="ml-7 bg-[#082466]/80 p-2.5 rounded-lg border border-[#0A4BA8]">
                    <p className="text-xs text-emerald-200 italic leading-relaxed">{item.example}</p>
                  </div>

                  <p className="ml-7 text-[11px] text-slate-400 leading-relaxed">
                    <strong className="text-slate-300 font-medium">Alasan:</strong> {item.reason}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Kolom HINDARI (Don'ts) */}
          <motion.div
            variants={itemFadeUp}
            className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-rose-500/30 overflow-hidden shadow-2xl backdrop-blur-xl"
          >
            <div className="px-5 py-3.5 bg-rose-950/40 border-b border-rose-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiXCircle className="w-4 h-4 text-rose-400" />
                <h4 className="font-semibold text-white text-sm">Bentuk yang Dihindari</h4>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#010F22] text-rose-300 border border-rose-500/30">
                Larangan Konten
              </span>
            </div>

            <div className="p-5 space-y-3.5">
              {toneOfVoice.donts.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] space-y-2 shadow-sm"
                >
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-md bg-rose-950/60 border border-rose-500/40 text-rose-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      <FiX className="w-3.5 h-3.5" />
                    </span>
                    <h5 className="text-xs font-semibold text-white leading-snug">{item.rule}</h5>
                  </div>

                  <div className="ml-7 bg-[#082466]/80 p-2.5 rounded-lg border border-[#0A4BA8]">
                    <p className="text-xs text-rose-200 italic leading-relaxed">{item.example}</p>
                  </div>

                  <p className="ml-7 text-[11px] text-slate-400 leading-relaxed">
                    <strong className="text-slate-300 font-medium">Dampak:</strong> {item.reason}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
