import React from "react";

export default function TopHeader({ activeTitle, subtitle }) {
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
    </header>
  );
}
