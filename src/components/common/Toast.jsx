import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX, FiRotateCcw } from "react-icons/fi";

export default function Toast({ toast, onClose }) {
  const shouldReduceMotion = useReducedMotion();
  const isUndo = toast?.type === "undo" || Boolean(toast?.action);

  const icons = {
    success: <FiCheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <FiAlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    info: <FiInfo className="w-5 h-5 text-[#82C8F9] shrink-0" />,
    undo: <FiRotateCcw className="w-5 h-5 text-amber-400 shrink-0 animate-spin-reverse" />,
  };

  const borders = {
    success: "border-emerald-500/40 bg-[#082466] text-emerald-100",
    error: "border-rose-500/40 bg-[#082466] text-rose-100",
    info: "border-[#1571DC]/40 bg-[#082466] text-sky-100",
    undo: "border-amber-500/60 bg-[#082466] text-amber-100 shadow-2xl ring-2 ring-amber-500/40",
  };

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id || toast.message}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 25, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.92, transition: { duration: 0.2 } }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 pointer-events-auto"
        >
          <div
            className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border ${
              borders[toast.type || "info"]
            } max-w-md backdrop-blur-md overflow-hidden`}
          >
            {icons[toast.type || "info"]}
            <p className="text-xs md:text-sm font-medium pr-1 leading-snug">{toast.message}</p>

            {toast.action && (
              <motion.button
                whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
                whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
                type="button"
                onClick={() => {
                  toast.action.onClick();
                  onClose();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all shrink-0 cursor-pointer"
              >
                <FiRotateCcw className="w-3.5 h-3.5" />
                <span>{toast.action.label || "Batalkan"}</span>
              </motion.button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 cursor-pointer shrink-0 ml-1"
              title="Tutup Notifikasi"
            >
              <FiX className="w-4 h-4" />
            </button>

            {/* 20-Second Animated Progress Bar for Undo */}
            {isUndo && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-950/40 overflow-hidden">
                <div
                  className="h-full bg-amber-400/80"
                  style={{
                    width: "100%",
                    animation: "toastUndoProgress 20000ms linear forwards",
                  }}
                />
              </div>
            )}
          </div>

          <style>{`
            @keyframes toastUndoProgress {
              from { width: 100%; }
              to { width: 0%; }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
