import React, { useState } from "react";
import {
  FiMenu,
  FiX,
  FiServer,
  FiLayout,
  FiBookOpen,
  FiLayers,
  FiSliders,
  FiUsers,
  FiCpu,
  FiColumns,
  FiClock,
  FiLogOut,
  FiShield,
  FiUser,
  FiEdit,
} from "react-icons/fi";
import { navItems } from "./Sidebar";

export default function MobileNav({
  activeTab,
  setActiveTab,
  kanbanCount,
  pendingIdeasCount = 0,
  currentUser,
  onLogout,
  onOpenProfileModal,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isAtasan = currentUser?.role === "atasan";

  const bottomNavItems = [
    { id: "dashboard", label: "Dashboard", icon: FiLayout },
    { id: "brand-guidelines", label: "Brand", icon: FiBookOpen },
    { id: "content-planner", label: "Planner", icon: FiColumns, badge: kanbanCount },
    { id: "posting-schedule", label: "Jadwal", icon: FiClock },
  ];

  return (
    <>
      {/* Mobile Top Header with Cyber Glassmorphism */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#082466]/90 backdrop-blur-xl border-b border-[#0A4BA8] px-4 py-2.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="h-8 px-1.5 rounded-lg bg-white flex items-center justify-center shadow border border-[#1571DC]">
            <img
              src="/logo.png"
              alt="Computing ID Logo"
              className="h-5 w-auto object-contain"
            />
          </div>
          <div className="text-left">
            <h2 className="text-xs font-bold text-white tracking-wide">Computing ID</h2>
            <p className="text-[10px] text-slate-300">
              {currentUser?.name ? `${currentUser.name} (${isAtasan ? "Reviewer" : "Anggota"})` : "Social Media Specialist"}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-[#82C8F9] hover:text-white transition-colors cursor-pointer shadow"
          aria-label="Toggle Menu"
        >
          {isOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </header>

      {/* Drawer Overlay for Mobile */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="fixed inset-y-0 right-0 w-4/5 max-w-xs bg-gradient-to-b from-[#082466]/95 to-[#010F22]/95 border-l border-[#0A4BA8] p-5 flex flex-col justify-between shadow-2xl backdrop-blur-2xl animate-in slide-in-from-right duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#0A4BA8]">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 px-1.5 rounded-lg bg-white flex items-center justify-center shadow border border-[#1571DC]">
                    <img
                      src="/logo.png"
                      alt="Computing ID Logo"
                      className="h-5 w-auto object-contain"
                    />
                  </div>
                  <span className="font-bold text-xs uppercase text-[#82C8F9] font-mono">Menu Navigasi</span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* User Card inside Mobile Drawer */}
              <div className="my-3 p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] flex items-center justify-between text-left shadow-inner">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenProfileModal?.();
                  }}
                  className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer"
                  title="Klik untuk Edit Profil"
                >
                  <div
                    className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center text-white shrink-0 shadow bg-[#010F22] border border-[#1571DC]/50"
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
                    <p className="text-xs font-bold text-white truncate flex items-center gap-1">
                      <span className="truncate">{currentUser?.name}</span>
                      <FiEdit className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                    </p>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded inline-block ${
                        isAtasan ? "bg-[#082466] text-[#82C8F9]" : "bg-[#082466] text-slate-300"
                      }`}
                    >
                      {isAtasan ? "Reviewer" : "Anggota"}
                    </span>
                  </div>
                </button>
                <div className="flex items-center gap-1 ml-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onOpenProfileModal?.();
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#82C8F9] hover:bg-white/5 cursor-pointer"
                    title="Edit Profil"
                  >
                    <FiEdit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      if (window.confirm("Keluar dari akun saat ini?")) {
                        onLogout();
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                    title="Logout"
                  >
                    <FiLogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Links List */}
              <nav className="mt-2 space-y-1 overflow-y-auto max-h-[55vh]">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#1571DC] text-white font-semibold shadow-lg shadow-[#1571DC]/25"
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-[#82C8F9]"}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.id === "content-planner" && kanbanCount !== undefined && kanbanCount > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-white/20 text-white">
                          {kanbanCount}
                        </span>
                      )}
                      {item.id === "content-ideas" && pendingIdeasCount !== undefined && pendingIdeasCount > 0 && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold bg-amber-500/30 text-amber-300 border border-amber-500/50">
                          {pendingIdeasCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 border-t border-[#0A4BA8] text-[11px] text-slate-400 flex items-center justify-between">
              <span>Computing ID</span>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
                className="text-rose-400 font-semibold hover:underline cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar with Glassmorphism */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#082466]/90 backdrop-blur-xl border-t border-[#0A4BA8] px-2 py-1.5 flex items-center justify-around shadow-2xl">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative cursor-pointer ${
                isActive ? "text-[#82C8F9] font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? "text-[#82C8F9]" : "text-slate-400"}`} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 w-4 h-4 rounded-full bg-[#1571DC] text-white text-[9px] font-bold flex items-center justify-center border border-[#082466]">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
