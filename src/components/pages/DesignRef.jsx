import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiSliders,
  FiType,
  FiCopy,
  FiCheck,
  FiCheckCircle,
  FiXCircle,
  FiLayers,
} from "react-icons/fi";
import { brandColors, typographyGuidelines, logoRules } from "../../data/designTokens";

export default function DesignRef({ onShowToast }) {
  const shouldReduceMotion = useReducedMotion();
  const [copiedHex, setCopiedHex] = useState(null);

  const handleCopyColor = (color) => {
    navigator.clipboard.writeText(color.hex);
    setCopiedHex(color.hex);
    onShowToast?.({
      type: "success",
      message: `Kode warna ${color.name} (${color.hex}) berhasil disalin.`,
    });
    setTimeout(() => setCopiedHex(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Header Info Banner with Cyber Glassmorphism */}
      <div className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 shadow-2xl backdrop-blur-xl">
        <div className="space-y-1.5">
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">Referensi Desain & Identitas Visual</h2>
          <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Standar visual resmi Computing ID untuk perancang grafis, editor video, dan spesialis konten.
            Klik pada swatch warna untuk menyalin kode HEX secara instan.
          </p>
        </div>
      </div>

      {/* Bagian 1: Palet Warna Brand (6 Swatches) */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-white">
            Palet Warna Brand Resmi
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {brandColors.map((color) => (
            <motion.div
              key={color.hex}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={shouldReduceMotion ? {} : { y: -3, transition: { duration: 0.15 } }}
              onClick={() => handleCopyColor(color)}
              className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] overflow-hidden shadow-xl hover:border-[#1571DC] transition-all cursor-pointer group flex flex-col justify-between backdrop-blur-xl"
            >
              {/* Color Visual Block */}
              <div
                className="h-24 relative p-4 flex flex-col justify-between border-b border-[#0A4BA8]"
                style={{ backgroundColor: color.hex }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                      color.isDark
                        ? "bg-black/40 text-white border border-white/20"
                        : "bg-white/80 text-slate-900 border border-black/20"
                    }`}
                  >
                    {color.role}
                  </span>
                  <div
                    className={`p-1.5 rounded-lg ${
                      color.isDark ? "bg-black/40 text-white" : "bg-white/70 text-slate-900"
                    } group-hover:scale-105 transition-transform`}
                  >
                    {copiedHex === color.hex ? (
                      <FiCheck className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <FiCopy className="w-4 h-4" />
                    )}
                  </div>
                </div>

                <div className="flex items-baseline justify-between">
                  <span
                    className={`font-mono text-base font-semibold tracking-wider ${
                      color.isDark ? "text-white" : "text-slate-950"
                    }`}
                  >
                    {color.hex}
                  </span>
                  <span
                    className={`font-mono text-xs ${
                      color.isDark ? "text-white/80" : "text-slate-800"
                    }`}
                  >
                    {color.rgb}
                  </span>
                </div>
              </div>

              {/* Color Details */}
              <div className="p-4 space-y-2 bg-[#010F22]/90 flex-1 flex flex-col justify-between text-left">
                <div>
                  <h4 className="text-sm font-semibold text-white">{color.name}</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{color.usage}</p>
                </div>
                <div className="pt-2 border-t border-[#0A4BA8] flex items-center justify-between text-xs text-[#82C8F9]">
                  <span className="font-medium">Salin HEX</span>
                  <span className="font-mono font-semibold">{color.hex}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bagian 2: Tipografi Standar */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-white">
            Tipografi & Hierarki Teks
          </h3>
        </div>

        <div className="space-y-3">
          {typographyGuidelines.map((typo, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className="p-5 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] hover:border-[#1571DC] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl backdrop-blur-xl transition-all"
            >
              <div className="md:w-1/3 space-y-1.5 text-left">
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#010F22]/80 text-[#82C8F9] border border-[#0A4BA8]">
                  {typo.level}
                </span>
                <h4 className="text-sm font-semibold text-white">{typo.role}</h4>
                <p className="text-xs text-slate-300">
                  {typo.fontFamily}, {typo.weight}, {typo.size}
                </p>
              </div>

              <div className="md:w-2/3 p-3.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] flex items-center text-left shadow-inner">
                <p className={typo.cssClass}>"{typo.sampleText}"</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bagian 3: Panduan Penggunaan Logo */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-white">
            Panduan Penerapan Logo Computing ID
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Logo DO'S */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-emerald-500/30 space-y-3 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
              <FiCheckCircle className="w-4 h-4" />
              <h4>Prinsip Penempatan Logo yang Dianjurkan</h4>
            </div>

            <div className="space-y-2.5">
              {logoRules.dos.map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] shadow-sm">
                  <h5 className="text-xs font-semibold text-emerald-300 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    {item.title}
                  </h5>
                  <p className="text-xs text-slate-300 mt-1 pl-3.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Logo DONT'S */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-rose-500/30 space-y-3 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
              <FiXCircle className="w-4 h-4" />
              <h4>Bentuk Penerapan Logo yang Dilarang</h4>
            </div>

            <div className="space-y-2.5">
              {logoRules.donts.map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] shadow-sm">
                  <h5 className="text-xs font-semibold text-rose-300 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                    {item.title}
                  </h5>
                  <p className="text-xs text-slate-300 mt-1 pl-3.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
