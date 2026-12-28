import React, { useState, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiDownload,
  FiCheck,
  FiMaximize2,
  FiX,
  FiLayers,
  FiPlus,
  FiTrash2,
  FiUploadCloud,
  FiImage,
  FiCheckCircle,
} from "react-icons/fi";
import {
  mascotProfile,
  mascotAssets,
  getCustomMascotAssets,
  saveCustomMascotAsset,
  deleteCustomMascotAsset,
} from "../../data/mascotData";

export default function MascotStudio({ onShowToast }) {
  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef(null);

  const [customAssets, setCustomAssets] = useState(() => getCustomMascotAssets());
  const [previewAsset, setPreviewAsset] = useState(null);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
  });
  const [imagePreview, setImagePreview] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Gabungkan aset bawaan dan aset kustom buatan user
  const allAssets = [...customAssets, ...mascotAssets];

  const handleDownload = (asset) => {
    const link = document.createElement("a");
    link.href = asset.image;
    link.download = `${asset.id || "mascot-asset"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onShowToast?.({
      type: "success",
      message: `Mengunduh file aset: ${asset.title}`,
    });
  };

  const handleDeleteCustom = (asset, e) => {
    e.stopPropagation();
    if (window.confirm(`Hapus aset kustom "${asset.title}"?`)) {
      const updated = deleteCustomMascotAsset(asset.id);
      setCustomAssets(updated);
      onShowToast?.({
        type: "success",
        message: `Aset "${asset.title}" berhasil dihapus.`,
      });
      if (previewAsset?.id === asset.id) {
        setPreviewAsset(null);
      }
    }
  };

  // Handle File Upload via FileReader
  const processFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Harap unggah file gambar yang valid (PNG, JPG, SVG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Ukuran gambar maksimal adalah 5MB.");
      return;
    }

    setUploadError("");
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleResetModal = () => {
    setFormData({
      title: "",
    });
    setImagePreview("");
    setUploadError("");
    setIsAddModalOpen(false);
  };

  const handleSaveNewAsset = (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setUploadError("Nama aset wajib diisi.");
      return;
    }

    if (!imagePreview) {
      setUploadError("Harap unggah file gambar maskot.");
      return;
    }

    const newAsset = {
      id: `custom-mascot-${Date.now()}`,
      title: formData.title.trim(),
      subtitle: "Aset Kustom Tim",
      image: imagePreview,
      format: "PNG / Custom Image",
      specs: "Aset Kustom • Siap Pakai",
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    const updated = saveCustomMascotAsset(newAsset);
    setCustomAssets(updated);

    onShowToast?.({
      type: "success",
      message: `Aset maskot "${newAsset.title}" berhasil ditambahkan ke galeri.`,
    });

    handleResetModal();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* Header Info Banner */}
      <div className="bg-gradient-to-br from-[#082466]/90 to-[#010F22]/95 p-6 md:p-8 rounded-2xl border border-[#1571DC]/40 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Galeri Aset Maskot "{mascotProfile.name}"
            </h2>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              {mascotProfile.role}. Seluruh aset grafis dan render 3D siap diunduh untuk materi konten media sosial, banner, infografis, dan presentasi. Anda juga dapat menambahkan aset maskot buatan tim Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] shadow-md">
              <div className="w-10 h-10 rounded-lg bg-[#082466] border border-[#1571DC] flex items-center justify-center p-1">
                <img
                  src="/mascot/mascot-greeting.png"
                  alt="CompBot"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-white">{mascotProfile.name}</p>
                <span className="text-xs text-emerald-300 font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  {allAssets.length} Total Aset
                </span>
              </div>
            </div>

            <motion.button
              whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow-lg shadow-[#1571DC]/25 border border-[#82C8F9]/30 flex items-center gap-2 cursor-pointer transition-all"
            >
              <FiPlus className="w-4 h-4" />
              <span>Tambah Aset Maskot</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Grid Galeri Aset Maskot */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Katalog Varian Aset Maskot
          </h3>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
            {allAssets.length} Aset Siap Pakai
          </span>
        </div>

        {allAssets.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#082466]/40 border border-[#0A4BA8] space-y-3">
            <FiImage className="w-10 h-10 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-white">Belum ada aset maskot</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Tambahkan aset maskot baru karya tim Anda melalui tombol "Tambah Aset Maskot" di atas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allAssets.map((asset) => (
              <motion.div
                key={asset.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                whileHover={shouldReduceMotion ? {} : { y: -4, transition: { duration: 0.2 } }}
                className="rounded-2xl bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-[#0A4BA8] overflow-hidden shadow-2xl flex flex-col justify-between hover:border-[#1571DC] transition-all group backdrop-blur-xl"
              >
                {/* Image Preview Container */}
                <div
                  onClick={() => setPreviewAsset(asset)}
                  className="h-64 bg-[#010F22]/90 relative p-4 flex items-center justify-center border-b border-[#0A4BA8] cursor-pointer overflow-hidden"
                  style={{
                    backgroundImage:
                      "radial-gradient(#0A4BA8 1px, transparent 1px), radial-gradient(#0A4BA8 1px, #010F22 1px)",
                    backgroundSize: "20px 20px",
                    backgroundPosition: "0 0, 10px 10px",
                  }}
                >
                  <img
                    src={asset.image}
                    alt={asset.title}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
                  />

                  {/* Action Icons at top right */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {asset.isCustom && (
                      <button
                        onClick={(e) => handleDeleteCustom(asset, e)}
                        title="Hapus Aset Kustom"
                        className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-all border border-rose-500/40 cursor-pointer shadow"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <div className="p-1.5 rounded-lg bg-[#010F22]/80 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity border border-[#0A4BA8]">
                      <FiMaximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>

                {/* Asset Info Details */}
                <div className="p-4 space-y-3 bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {asset.isCustom ? "Kustom Tim" : "PNG Transparan"}
                    </span>
                    <h4 className="text-sm font-semibold text-white leading-snug">
                      {asset.title}
                    </h4>
                  </div>

                  {/* Action Button: Unduh PNG */}
                  <div className="pt-3 border-t border-[#0A4BA8]/80">
                    <motion.button
                      whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
                      onClick={() => handleDownload(asset)}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow-lg shadow-[#1571DC]/20 transition-all flex items-center justify-center gap-1.5 border border-[#82C8F9]/30 cursor-pointer"
                    >
                      <FiDownload className="w-3.5 h-3.5" />
                      <span>Unduh PNG</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Tambah Aset Maskot Baru */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl bg-gradient-to-b from-[#082466] to-[#010F22] border border-[#1571DC]/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#010F22]/90 border-b border-[#0A4BA8]">
              <div>
                <h4 className="text-base font-bold text-white">Tambah Aset Maskot Baru</h4>
                <p className="text-xs text-slate-400">Unggah file gambar maskot karya tim Anda</p>
              </div>
              <button
                onClick={handleResetModal}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSaveNewAsset} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {uploadError && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-medium">
                  {uploadError}
                </div>
              )}

              {/* Title Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Nama Aset Maskot *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Maskot Presentasi & Laporan Tahunan"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8] text-white text-xs focus:outline-none focus:border-[#1571DC] transition-colors"
                />
              </div>

              {/* Upload Dropzone */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">File Gambar Maskot *</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                    isDragging
                      ? "border-[#82C8F9] bg-[#1571DC]/20"
                      : "border-[#0A4BA8] bg-[#010F22]/60 hover:bg-[#082466]/40 hover:border-[#1571DC]"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/webp, image/svg+xml"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <FiUploadCloud className="w-8 h-8 text-[#82C8F9]" />
                  <p className="text-xs font-semibold text-white">
                    Klik untuk memilih file atau seret file ke sini
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Format PNG transparan direkomendasikan (maks. 5MB)
                  </p>
                </div>
              </div>

              {/* Live Preview Box */}
              {imagePreview && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <FiCheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Pratinjau Aset Transparan:
                  </span>
                  <div
                    className="h-44 rounded-xl border border-[#0A4BA8] p-3 flex items-center justify-center bg-[#010F22]"
                    style={{
                      backgroundImage:
                        "radial-gradient(#0A4BA8 1px, transparent 1px), radial-gradient(#0A4BA8 1px, #010F22 1px)",
                      backgroundSize: "16px 16px",
                      backgroundPosition: "0 0, 8px 8px",
                    }}
                  >
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-full max-w-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
                    />
                  </div>
                </div>
              )}

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-[#0A4BA8] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetModal}
                  className="px-4 py-2 rounded-xl bg-[#010F22] hover:bg-slate-800 text-slate-300 text-xs font-medium border border-[#0A4BA8] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow-lg shadow-[#1571DC]/30 border border-[#82C8F9]/30 transition-all cursor-pointer flex items-center gap-2"
                >
                  <FiCheck className="w-4 h-4" />
                  <span>Simpan Aset Maskot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Preview Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl bg-gradient-to-b from-[#082466] to-[#010F22] border border-[#1571DC]/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#010F22]/90 border-b border-[#0A4BA8]">
              <div>
                <h4 className="text-sm font-bold text-white">{previewAsset.title}</h4>
                <p className="text-[11px] text-[#82C8F9] font-mono">{previewAsset.specs || "PNG High Resolution"}</p>
              </div>
              <button
                onClick={() => setPreviewAsset(null)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Image Area */}
            <div
              className="p-8 bg-[#010F22]/90 flex items-center justify-center min-h-[340px]"
              style={{
                backgroundImage:
                  "radial-gradient(#0A4BA8 1px, transparent 1px), radial-gradient(#0A4BA8 1px, #010F22 1px)",
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 10px 10px",
              }}
            >
              <img
                src={previewAsset.image}
                alt={previewAsset.title}
                className="max-h-[380px] max-w-full object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)]"
              />
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gradient-to-b from-[#082466] to-[#010F22] border-t border-[#0A4BA8] flex items-center justify-between">
              <span className="text-xs text-slate-300">{previewAsset.specs || "PNG Transparan"}</span>
              <button
                onClick={() => handleDownload(previewAsset)}
                className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-semibold shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-1.5 border border-[#82C8F9]/30 cursor-pointer"
              >
                <FiDownload className="w-3.5 h-3.5" />
                <span>Unduh File PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
