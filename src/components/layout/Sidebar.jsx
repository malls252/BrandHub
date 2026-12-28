import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiLayout,
  FiBookOpen,
  FiLayers,
  FiSliders,
  FiUsers,
  FiCpu,
  FiColumns,
  FiClock,
  FiServer,
  FiActivity,
  FiLogOut,
  FiShield,
  FiUser,
  FiSend,
  FiEdit,
} from "react-icons/fi";

export const navItems = [
  { id: "dashboard", label: "Dashboard", icon: FiLayout },
  { id: "brand-guidelines", label: "Brand Guidelines", icon: FiBookOpen },
  { id: "content-pillars", label: "Konten Pilar", icon: FiLayers },
  { id: "content-ideas", label: "Pengajuan Ide", icon: FiSend },
  { id: "content-planner", label: "Content Planner", icon: FiColumns, isPrimary: true },
  { id: "posting-schedule", label: "Jadwal Posting", icon: FiClock },
  { id: "design-ref", label: "Referensi Desain", icon: FiSliders },
  { id: "competitors", label: "Daftar Kompetitor", icon: FiUsers },
  { id: "mascot-studio", label: "Asset Maskot", icon: FiCpu },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  kanbanCount,
  pendingIdeasCount = 0,
  currentUser,
  onLogout,
  onOpenProfileModal,
}) {

  const isAtasan = currentUser?.role === "atasan";
  const shouldReduceMotion = useReducedMotion();

  return (
    <aside className="hidden lg:flex flex-col w-72 bg-[#082466]/90 backdrop-blur-2xl border-r border-[#0A4BA8]/80 h-screen sticky top-0 z-30 shrink-0 select-none shadow-2xl relative">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#0A4BA8]/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 px-2.5 rounded-xl bg-white flex items-center justify-center shadow-md border border-[#1571DC]">
            <img
              src="/logo.png"
              alt="Computing ID Logo"
              className="h-7 w-auto object-contain"
            />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">Computing ID</h2>
            <p className="text-[11px] text-slate-300 font-medium">Social Media Specialist</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        <p className="px-3.5 text-xs font-semibold text-slate-400 mb-2">
          Menu Utama
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="w-full relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors group cursor-pointer text-left"
            >
              {/* Active Item Floating Background Indicator */}
              {isActive && (
                <motion.div
                  layoutId={shouldReduceMotion ? undefined : "activeSidebarIndicator"}
                  className="absolute inset-0 bg-[#1571DC] rounded-xl border border-[#82C8F9]/40 shadow-lg shadow-[#1571DC]/30"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                />
              )}

              <div className="relative z-10 flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? "text-white" : "text-[#82C8F9] group-hover:text-white"
                  }`}
                />
                <span className={isActive ? "text-white font-semibold" : "text-slate-300 group-hover:text-white"}>
                  {item.label}
                </span>
              </div>

              {/* Kanban Count Badge */}
              {item.id === "content-planner" && kanbanCount !== undefined && kanbanCount > 0 && (
                <span
                  className={`relative z-10 text-xs px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8]"
                  }`}
                >
                  {kanbanCount}
                </span>
              )}

              {/* Pending Ideas Badge */}
              {item.id === "content-ideas" && pendingIdeasCount > 0 && (
                <span
                  className={`relative z-10 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-amber-950/80 text-amber-300 border border-amber-500/50 shadow-sm"
                  }`}
                  title={`${pendingIdeasCount} ide menunggu review`}
                >
                  {pendingIdeasCount} baru
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Profile & Logout Box with Glassmorphism */}
      <div className="p-3.5 border-t border-[#0A4BA8]/80 bg-[#010F22]/90 backdrop-blur-md space-y-2">
        <div className="p-2.5 rounded-xl bg-[#082466]/80 border border-[#0A4BA8] flex items-center justify-between shadow-md">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group flex-1 hover:opacity-95 transition-all"
            title="Klik untuk Edit Profil & Avatar"
          >
            <div
              className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shrink-0 text-white font-bold text-xs bg-[#010F22] border border-[#1571DC]/60 shadow"
            >
              <img
                src={currentUser?.avatar && !currentUser.avatar.includes("dicebear") ? currentUser.avatar : "/default-avatar.png"}
                alt={currentUser?.name || "Avatar"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/default-avatar.png";
                }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white group-hover:text-[#82C8F9] transition-colors truncate flex items-center gap-1">
                <span className="truncate">{currentUser?.name || "User"}</span>
                <FiEdit className="w-2.5 h-2.5 text-slate-400 group-hover:text-[#82C8F9] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </p>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full inline-block ${
                  isAtasan ? "bg-[#010F22] text-[#82C8F9] border border-[#0A4BA8]" : "bg-[#010F22] text-slate-300 border border-[#0A4BA8]"
                }`}
              >
                {isAtasan ? "Reviewer" : "Anggota"}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1 ml-1 shrink-0">
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#82C8F9] hover:bg-white/5 transition-colors cursor-pointer"
              title="Edit Profil Akun"
            >
              <FiEdit className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Keluar dari akun saat ini?")) {
                  onLogout();
                }
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
              title="Keluar / Ganti Akun"
            >
              <FiLogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

