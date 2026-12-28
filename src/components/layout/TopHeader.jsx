import React from "react";
import { FiPlus } from "react-icons/fi";
import { motion } from "framer-motion";

export default function TopHeader({
  activeTitle,
  subtitle,
  onOpenNewContentModal,
  currentUser,
  onLogout,
  onOpenProfileModal,
}) {
  const isAtasan = currentUser?.role === "atasan";

  return (
    <header className="hidden lg:flex items-center justify-between px-8 py-4 border-b border-[#0A4BA8]/80 bg-[#010F22]/85 backdrop-blur-xl sticky top-0 z-20 relative">
      <div className="text-left">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="text-[#82C8F9] font-semibold">Computing ID</span>
          <span className="text-slate-500">/</span>
          <span className="text-slate-300 font-medium">{activeTitle}</span>
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight mt-0.5">{activeTitle}</h1>
        {subtitle && <p className="text-xs text-slate-300 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Buat Konten Baru Button with Micro-motion */}
        <motion.button
          whileHover={{ scale: 1.025, y: -1 }}
          whileTap={{ scale: 0.975 }}
          onClick={onOpenNewContentModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-2 border border-[#82C8F9]/40 cursor-pointer"
        >
          <FiPlus className="w-4 h-4 text-white" />
          <span>Buat Konten Baru</span>
        </motion.button>
      </div>
    </header>
  );
}

