import React, { useState, useEffect, useRef } from "react";
import {
  FiX,
  FiUser,
  FiMail,
  FiBriefcase,
  FiShield,
  FiCheck,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCamera,
  FiLayers,
  FiUploadCloud,
  FiTrash2,
  FiFolder,
  FiCrop,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { updateUserProfile, DEFAULT_AVATAR } from "../../utils/authStorage";
import ImageCropModal from "./ImageCropModal";

const DIVISION_OPTIONS = [
  "Social Media Division",
  "Marketing & Growth",
  "Creative & Design Studio",
  "Video & Multimedia Production",
  "Engineering & Technology",
  "Public Relations & Community",
];

const TITLE_OPTIONS = [
  "Social Media Specialist",
  "Content Creator & Copywriter",
  "Lead Graphic Designer",
  "Video Editor & Motion Designer",
  "Technical Content Writer",
  "Reviewer / Admin",
  "Project Intern",
];

export default function ProfileModal({
  isOpen,
  onClose,
  currentUser,
  onProfileUpdated,
  onShowToast,
}) {
  const [activeTab, setActiveTab] = useState("general"); // "general" | "avatar" | "security"
  const [name, setName] = useState("");
  const [division, setDivision] = useState("");
  const [title, setTitle] = useState("");
  const [avatar, setAvatar] = useState("");
  const [localFileName, setLocalFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  
  // Crop Modal State
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState("");
  const [cropFileName, setCropFileName] = useState("");

  // Password State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fileInputRef = useRef(null);
  const isLocalUser = currentUser?.authProvider !== "google";
  const isAtasan = currentUser?.role === "atasan";

  // Inisialisasi Data Form saat Modal Dibuka
  useEffect(() => {
    if (currentUser && isOpen) {
      setName(currentUser.name || "");
      setDivision(currentUser.division || "Social Media Division");
      setTitle(currentUser.title || (currentUser.role === "atasan" ? "Reviewer / Admin" : "Social Media Specialist"));
      const currentAvatar = currentUser.avatar || DEFAULT_AVATAR;
      setAvatar(currentAvatar);
      setLocalFileName(currentAvatar.startsWith("data:") ? "Foto dari perangkat lokal" : "");
      setNewPassword("");
      setConfirmPassword("");
      setErrorMessage("");
      setActiveTab("general");
      setIsCropModalOpen(false);
      setCropImageSrc("");
      setCropFileName("");
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  // Handler: Proses File Gambar yang Dipilih dari Penyimpanan Lokal ke Cropper Modal
  const handleProcessFile = (file) => {
    if (!file) return;
    setErrorMessage("");

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Format file tidak didukung. Harap pilih file gambar (.jpg, .png, .webp, .svg, dll).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setCropImageSrc(e.target.result);
      setCropFileName(file.name);
      setIsCropModalOpen(true);
    };
    reader.onerror = () => {
      setErrorMessage("Gagal membaca file gambar dari penyimpanan lokal.");
    };
    reader.readAsDataURL(file);
  };

  // Handler Selesai Crop Foto
  const handleCropComplete = ({ dataUrl, name }) => {
    setAvatar(dataUrl);
    setLocalFileName(name || "Foto profil kustom");
    setIsCropModalOpen(false);
  };

  // Handler Buka Ulang Cropper untuk Foto Saat Ini
  const handleOpenRecrop = (e) => {
    if (e) e.stopPropagation();
    if (avatar && avatar !== DEFAULT_AVATAR) {
      setCropImageSrc(avatar);
      setCropFileName(localFileName || "avatar.jpg");
      setIsCropModalOpen(true);
    }
  };

  // Handler Input File Change
  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (file) {
      handleProcessFile(file);
    }
  };

  // Drag and Drop Handlers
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
    if (file) {
      handleProcessFile(file);
    }
  };

  // Hapus / Reset Foto Lokal ke Avatar Default
  const handleResetAvatar = () => {
    setAvatar(DEFAULT_AVATAR);
    setLocalFileName("");
  };


  // Simpan Perubahan Profil
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage("Nama lengkap tidak boleh kosong.");
      return;
    }

    // Validasi Password jika diisi
    if (newPassword || confirmPassword) {
      if (!isLocalUser) {
        setErrorMessage("Akun Google mengelola keamanan melalui akun Google Anda.");
        return;
      }
      if (newPassword.length < 6) {
        setErrorMessage("Kata sandi baru minimal harus 6 karakter.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage("Konfirmasi kata sandi baru tidak cocok.");
        return;
      }
    }

    setIsSaving(true);

    try {
      const result = await updateUserProfile({
        email: currentUser.email,
        name: name.trim(),
        division: division.trim(),
        title: title.trim(),
        avatar: avatar || null,
        newPassword: newPassword ? newPassword : undefined,
      });

      if (result.success) {
        if (onProfileUpdated) {
          onProfileUpdated(result.user);
        }
        if (onShowToast) {
          onShowToast({
            type: "success",
            message: "Profil akun Anda berhasil diperbarui!",
          });
        }
        onClose();
      } else {
        setErrorMessage(result.message || "Gagal memperbarui profil.");
      }
    } catch (err) {
      console.error("Gagal simpan profil:", err);
      setErrorMessage("Terjadi kesalahan sistem saat menyimpan profil.");
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Hidden File Input untuk Mengambil Foto dari Penyimpanan Lokal */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
          onChange={handleFileInputChange}
          className="hidden"
        />

        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-gradient-to-b from-[#082466]/95 via-[#010F22]/98 to-[#010F22] border border-[#0A4BA8] rounded-2xl shadow-2xl overflow-hidden backdrop-blur-2xl z-10 my-8 text-left"
        >
          {/* Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#1571DC]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-60 h-60 bg-[#82C8F9]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="relative px-6 py-5 border-b border-[#0A4BA8]/80 flex items-center justify-between bg-[#082466]/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0A4BA8]/50 border border-[#1571DC]/60 flex items-center justify-center text-[#82C8F9] shadow-inner">
                <FiUser className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-wide">
                  Pengaturan Profil Akun
                </h3>
                <p className="text-xs text-slate-300">
                  Perbarui identitas profil, upload foto lokal, dan kelola akun Anda
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Tutup"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 px-6 pt-4 border-b border-[#0A4BA8]/50 bg-[#010F22]/50">
            <button
              type="button"
              onClick={() => setActiveTab("general")}
              className={`pb-3 px-3 text-xs font-bold transition-colors relative cursor-pointer flex items-center gap-2 ${
                activeTab === "general" ? "text-[#82C8F9]" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FiUser className="w-4 h-4" />
              <span>Data Diri & Divisi</span>
              {activeTab === "general" && (
                <motion.div
                  layoutId="activeTabProfile"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#82C8F9] shadow-[0_0_8px_#82C8F9]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("avatar")}
              className={`pb-3 px-3 text-xs font-bold transition-colors relative cursor-pointer flex items-center gap-2 ${
                activeTab === "avatar" ? "text-[#82C8F9]" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FiCamera className="w-4 h-4" />
              <span>Foto Profil & Avatar</span>
              {activeTab === "avatar" && (
                <motion.div
                  layoutId="activeTabProfile"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#82C8F9] shadow-[0_0_8px_#82C8F9]"
                />
              )}
            </button>

            {isLocalUser && (
              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className={`pb-3 px-3 text-xs font-bold transition-colors relative cursor-pointer flex items-center gap-2 ${
                  activeTab === "security" ? "text-[#82C8F9]" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <FiLock className="w-4 h-4" />
                <span>Keamanan Sandi</span>
                {activeTab === "security" && (
                  <motion.div
                    layoutId="activeTabProfile"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#82C8F9] shadow-[0_0_8px_#82C8F9]"
                  />
                )}
              </button>
            )}
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs flex items-center gap-2.5">
                <FiShield className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* TAB 1: DATA DIRI & DIVISI */}
            {activeTab === "general" && (
              <div className="space-y-4">
                {/* Profile Live Card Preview */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-[#082466]/80 via-[#010F22]/90 to-[#082466]/80 border border-[#0A4BA8] flex items-center gap-4 shadow-inner">
                  <div className="relative group">
                    <img
                      src={avatar || DEFAULT_AVATAR}
                      alt="Avatar Preview"
                      className="w-16 h-16 rounded-xl object-cover bg-[#010F22] border-2 border-[#1571DC] shadow-md transition-all group-hover:brightness-90"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-[#1571DC] hover:bg-[#82C8F9] text-white hover:text-[#010F22] transition-colors shadow-lg cursor-pointer"
                      title="Upload Foto dari Penyimpanan Lokal"
                    >
                      <FiUploadCloud className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-white truncate">
                          {name || "Nama Pengguna"}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setActiveTab("avatar")}
                          className="text-[11px] text-[#82C8F9] hover:underline font-medium cursor-pointer"
                        >
                          (Ubah Foto)
                        </button>
                        {avatar && avatar !== DEFAULT_AVATAR && (
                          <button
                            type="button"
                            onClick={handleOpenRecrop}
                            className="text-[11px] text-[#82C8F9] hover:underline font-medium cursor-pointer"
                          >
                            (Crop Ulang)
                          </button>
                        )}
                      </div>
                    <p className="text-xs text-[#82C8F9] font-medium truncate mt-0.5">
                      {title || "Social Media Specialist"}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#010F22] text-slate-300 border border-[#0A4BA8]">
                        {division || "Social Media Division"}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isAtasan
                          ? "bg-[#0A4BA8] text-[#82C8F9] border border-[#1571DC]"
                          : "bg-[#082466] text-slate-300 border border-[#0A4BA8]"
                      }`}>
                        {isAtasan ? "Reviewer" : "Anggota"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Email (Read-Only) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FiMail className="w-3.5 h-3.5 text-[#82C8F9]" />
                      Alamat Email Terdaftar
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 lowercase">
                      Terkunci (Identitas Akun)
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={currentUser?.email || ""}
                      readOnly
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22]/70 border border-[#0A4BA8]/60 text-slate-400 text-sm cursor-not-allowed select-none font-mono"
                    />
                    <FiLock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
                  </div>
                </div>

                {/* Nama Lengkap */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <FiUser className="w-3.5 h-3.5 text-[#82C8F9]" />
                    Nama Lengkap / Panggilan
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Hikmal Pratama"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1571DC] focus:ring-1 focus:ring-[#1571DC] text-sm"
                    required
                  />
                </div>

                {/* Divisi & Departemen */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <FiLayers className="w-3.5 h-3.5 text-[#82C8F9]" />
                    Divisi / Departemen
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white focus:outline-none focus:border-[#1571DC] text-sm mb-2"
                  >
                    {DIVISION_OPTIONS.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    placeholder="Atau ketik nama divisi kustom..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8]/70 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-[#1571DC] text-xs"
                  />
                </div>

                {/* Jabatan / Posisi */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <FiBriefcase className="w-3.5 h-3.5 text-[#82C8F9]" />
                    Jabatan / Posisi Kerja
                  </label>
                  <select
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white focus:outline-none focus:border-[#1571DC] text-sm mb-2"
                  >
                    {TITLE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Atau ketik nama jabatan spesifik..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#010F22]/80 border border-[#0A4BA8]/70 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-[#1571DC] text-xs"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: FOTO PROFIL DARI PENYIMPANAN LOKAL */}
            {activeTab === "avatar" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <FiUploadCloud className="w-4 h-4 text-[#82C8F9]" />
                      Upload Foto Profil dari Perangkat Lokal
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Pilih foto profil dari galeri HP atau folder komputer Anda (.png, .jpg, .jpeg, .webp, .svg)
                    </p>
                  </div>
                </div>

                {/* Dropzone Container */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left ${
                    isDragging
                      ? "border-[#82C8F9] bg-[#1571DC]/25 scale-[1.01] shadow-xl shadow-[#1571DC]/20"
                      : "border-[#1571DC]/60 bg-[#082466]/40 hover:bg-[#082466]/70 hover:border-[#82C8F9]"
                  }`}
                >
                  {/* Active Avatar Thumbnail */}
                  <div className="relative shrink-0">
                    <img
                      src={avatar}
                      alt="Avatar Preview"
                      className="w-24 h-24 rounded-2xl object-cover bg-[#010F22] border-2 border-[#1571DC] shadow-xl"
                    />
                    <div className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-full bg-[#1571DC] text-white border-2 border-[#010F22] shadow">
                      <FiCamera className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Upload Instructions & Buttons */}
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                      <span className="text-sm font-bold text-white">
                        {localFileName ? "Foto Lokal Terpilih" : "Tarik & Lepas Foto di Sini"}
                      </span>
                      {localFileName && (
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/50">
                          ✓ Siap Disimpan
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 truncate">
                      {localFileName || "Atau klik area ini untuk memilih file gambar dari komputer / galeri HP Anda"}
                    </p>

                    <div className="flex items-center gap-2 pt-1.5 justify-center sm:justify-start flex-wrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-bold shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-2 border border-[#82C8F9]/40 cursor-pointer"
                      >
                        <FiFolder className="w-3.5 h-3.5" />
                        <span>Pilih Foto dari Perangkat</span>
                      </button>

                      {avatar && avatar !== DEFAULT_AVATAR && (
                        <button
                          type="button"
                          onClick={handleOpenRecrop}
                          className="px-3.5 py-2 rounded-xl bg-[#082466] hover:bg-[#1571DC] text-[#82C8F9] hover:text-white text-xs font-semibold border border-[#0A4BA8] hover:border-[#1571DC] transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                          title="Sesuaikan kembali posisi, zoom, atau rotasi foto"
                        >
                          <FiCrop className="w-3.5 h-3.5" />
                          <span>Sesuaikan / Crop Ulang</span>
                        </button>
                      )}

                      {localFileName && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleResetAvatar();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#010F22] hover:bg-rose-950/80 hover:text-rose-300 text-slate-400 text-xs font-semibold border border-[#0A4BA8] hover:border-rose-500/50 transition-all flex items-center gap-1.5 cursor-pointer"
                          title="Hapus foto lokal dan kembalikan ke avatar default"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                          <span>Hapus / Reset Foto</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: KEAMANAN & GANTI KATA SANDI */}
            {activeTab === "security" && isLocalUser && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#082466]/60 border border-[#0A4BA8] text-xs text-slate-300 flex items-start gap-2.5">
                  <FiLock className="w-4 h-4 text-[#82C8F9] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Ganti Kata Sandi Akun</p>
                    <p className="text-slate-400 mt-0.5">
                      Kosongkan bagian ini jika Anda tidak bermaksud mengubah kata sandi login saat ini.
                    </p>
                  </div>
                </div>

                {/* Kata Sandi Baru */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Kata Sandi Baru (Minimal 6 Karakter)
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Masukkan kata sandi baru"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-600 focus:outline-none focus:border-[#1571DC] text-sm pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Konfirmasi Kata Sandi Baru */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi baru"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white placeholder:text-slate-600 focus:outline-none focus:border-[#1571DC] text-sm"
                  />
                  {newPassword && confirmPassword && (
                    <p className={`text-[11px] mt-1.5 font-medium ${
                      newPassword === confirmPassword ? "text-emerald-400" : "text-rose-400"
                    }`}>
                      {newPassword === confirmPassword
                        ? "✓ Kata sandi cocok dan siap disimpan."
                        : "✗ Kata sandi konfirmasi tidak cocok."}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-between gap-3 pt-5 border-t border-[#0A4BA8] mt-6">
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Perubahan tersimpan otomatis ke Cloud Neon & Cache Lokal
              </span>
              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-bold shadow-lg shadow-[#1571DC]/25 transition-all flex items-center gap-2 border border-[#82C8F9]/40 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <FiCheck className="w-4 h-4" />
                      <span>Simpan Perubahan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>

        {/* Image Cropper Modal */}
        <ImageCropModal
          isOpen={isCropModalOpen}
          imageSrc={cropImageSrc}
          fileName={cropFileName}
          onClose={() => setIsCropModalOpen(false)}
          onCropComplete={handleCropComplete}
        />
      </div>
    </AnimatePresence>
  );
}
