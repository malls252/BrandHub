import React, { useState, useEffect } from "react";
import {
  FiX,
  FiUser,
  FiFileText,
  FiCheck,
  FiAlertCircle,
  FiLink,
} from "react-icons/fi";
import { contentPillars } from "../../data/contentPillars";

const PLATFORMS = ["Instagram", "TikTok", "YouTube"];
const STATUSES = [
  { id: "draft", label: "Draft Design" },
  { id: "revision", label: "Revisi" },
  { id: "review", label: "Review" },
  { id: "ready", label: "Siap Post" },
  { id: "published", label: "Sudah Post" },
];

export default function ContentModal({
  isOpen,
  onClose,
  onSave,
  editingCard,
  defaultStatus = "draft",
  currentUser,
}) {
  const isUserPegawai = currentUser?.role === "pegawai";

  const [formData, setFormData] = useState({
    title: "",
    pillar: contentPillars[0]?.name || "Edukasi Teknis",
    platform: "Instagram",
    status: isUserPegawai ? "draft" : defaultStatus,
    scheduledDate: new Date().toISOString().split("T")[0],
    scheduledTime: "12:00",
    assignee: currentUser?.name || "Tim Kreatif",
    priority: "Medium",
    designUrl: "",
    notes: "",
    tags: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingCard) {
      setFormData({
        title: editingCard.title || "",
        pillar: editingCard.pillar || contentPillars[0]?.name,
        platform: editingCard.platform || "Instagram",
        status: editingCard.status || (isUserPegawai ? "draft" : "draft"),
        scheduledDate: editingCard.scheduledDate || new Date().toISOString().split("T")[0],
        scheduledTime: editingCard.scheduledTime || "12:00",
        assignee: editingCard.assignee || currentUser?.name || "Tim Kreatif",
        priority: editingCard.priority || "Medium",
        designUrl: editingCard.designUrl || "",
        notes: editingCard.notes || "",
        tags: Array.isArray(editingCard.tags) ? editingCard.tags.join(", ") : editingCard.tags || "",
      });
    } else {
      setFormData({
        title: "",
        pillar: contentPillars[0]?.name || "Edukasi Teknis",
        platform: "Instagram",
        status: isUserPegawai ? "draft" : defaultStatus,
        scheduledDate: new Date().toISOString().split("T")[0],
        scheduledTime: "12:00",
        assignee: currentUser?.name || "Tim Kreatif",
        priority: "Medium",
        designUrl: "",
        notes: "",
        tags: "",
      });
    }
    setErrors({});
  }, [editingCard, defaultStatus, isOpen, isUserPegawai, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "Judul konten wajib diisi";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const cardPayload = {
      id: editingCard?.id || `card-${Date.now()}`,
      title: formData.title.trim(),
      pillar: formData.pillar,
      platform: formData.platform,
      status: isUserPegawai ? "draft" : formData.status,
      scheduledDate: formData.scheduledDate,
      scheduledTime: formData.scheduledTime,
      assignee: formData.assignee,
      priority: formData.priority || "Medium",
      designUrl: formData.designUrl.trim(),
      notes: formData.notes.trim(),
      tags: formData.tags
        ? formData.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };

    onSave(cardPayload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-[#082466] to-[#010F22] border border-[#1571DC]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] backdrop-blur-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#0A4BA8]/80 bg-[#010F22]/90 backdrop-blur-md">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FiFileText className="w-5 h-5 text-[#82C8F9]" />
              {editingCard ? "Edit Kartu Konten" : "Tambah Konten Baru"}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Rencana publikasi konten sosial media Computing ID
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-left">
          {/* Judul Konten */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Judul Konten <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder=""
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border ${
                errors.title ? "border-rose-500" : "border-[#0A4BA8]"
              } text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1571DC] text-sm`}
            />
            {errors.title && (
              <p className="text-rose-400 text-xs mt-1 flex items-center gap-1">
                <FiAlertCircle className="w-3.5 h-3.5" /> {errors.title}
              </p>
            )}
          </div>

          {/* Tautan Desain Canva / Figma / Drive / DLL */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <FiLink className="w-3.5 h-3.5 text-[#82C8F9]" /> Draft Desain (Link Design)
            </label>
            <input
              type="url"
              value={formData.designUrl}
              onChange={(e) => setFormData({ ...formData, designUrl: e.target.value })}
              placeholder=""
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1571DC] text-sm font-mono"
            />
          </div>

          {/* Grid Platform & Pilar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Platform Publikasi
              </label>
              <select
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white focus:outline-none focus:border-[#1571DC] text-sm"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Pilar Konten
              </label>
              <select
                value={formData.pillar}
                onChange={(e) => setFormData({ ...formData, pillar: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white focus:outline-none focus:border-[#1571DC] text-sm"
              >
                {contentPillars.map((pillar) => (
                  <option key={pillar.id} value={pillar.name}>
                    {pillar.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Kolom */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Status Kolom
              </label>
              {isUserPegawai && (
                <span className="text-[10px] text-blue-300 font-semibold px-2 py-0.5 rounded bg-[#010F22] border border-[#0A4BA8]">
                  {formData.status === "revision" ? "Status Revisi" : "Otomatis Draft"}
                </span>
              )}
            </div>
            {isUserPegawai ? (
              <div className="p-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-xs text-[#82C8F9] flex items-center justify-between">
                <span className="font-semibold">
                  {formData.status === "revision" ? "Revisi (Perlu Perbaikan)" : "Draft Design"}
                </span>
                <span className="text-[10px] text-slate-400">
                  {formData.status === "revision" ? "Ajukan ke Review setelah diperbaiki" : "Diajukan ke Review setelah siap"}
                </span>
              </div>
            ) : (
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white focus:outline-none focus:border-[#1571DC] text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Penanggung Jawab Pelaksana */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <FiUser className="w-3.5 h-3.5 text-[#82C8F9]" /> Penanggung Jawab
            </label>
            <input
              type="text"
              value={formData.assignee}
              onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
              placeholder=""
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1571DC] text-sm"
            />
          </div>

          {/* Catatan Teknis */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Catatan Teknis & Ringkasan Materi
            </label>
            <textarea
              rows="3"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder=""
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1571DC] text-sm resize-none"
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#0A4BA8]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-sm font-semibold shadow-lg transition-all flex items-center gap-2 border border-[#82C8F9]/30 cursor-pointer"
            >
              <FiCheck className="w-4 h-4" />
              <span>{editingCard ? "Simpan Perubahan" : "Tambahkan ke Papan Kerja"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
