import React, { useState } from "react";
import {
  FiX,
  FiMessageSquare,
  FiSend,
  FiUser,
  FiShield,
  FiClock,
  FiCalendar,
  FiLink,
  FiExternalLink,
  FiCheck,
  FiRotateCcw,
  FiTag,
  FiAlertCircle,
  FiEdit2,
  FiTrash2,
  FiCheckSquare,
} from "react-icons/fi";
import {
  InstagramIcon,
  TikTokIcon,
  YoutubeIcon,
} from "./BrandSocialIcons";

// Batas maksimal edit/hapus komentar (15 menit = 900.000 ms)
const COMMENT_EDIT_WINDOW_MS = 15 * 60 * 1000;

export default function ReviewCommentModal({
  isOpen,
  onClose,
  card,
  currentUser,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onMoveCardStatus,
  onShowToast,
}) {
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const isUserAtasan = currentUser?.role === "atasan";

  if (!isOpen || !card) return null;

  const comments = Array.isArray(card.comments) ? card.comments : [];

  const isCommentWithinEditWindow = (createdAt) => {
    if (!createdAt) return true;
    const createdTime = new Date(createdAt).getTime();
    if (isNaN(createdTime)) return true;
    return Date.now() - createdTime <= COMMENT_EDIT_WINDOW_MS;
  };

  const handleSendComment = (e) => {
    e?.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: `comm-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      author: currentUser?.name || (isUserAtasan ? "Reviewer" : "Anggota"),
      role: currentUser?.role || "pegawai",
      authorRoleLabel: isUserAtasan ? "Lead Reviewer" : "Kontributor (Anggota)",
      text: commentText.trim(),
      createdAt: new Date().toISOString(),
    };

    onAddComment(card.id, newComment);
    setCommentText("");
    onShowToast?.({
      type: "success",
      message: "Catatan review berhasil ditambahkan!",
    });
  };

  const handleStartEditComment = (comm) => {
    if (!isCommentWithinEditWindow(comm.createdAt)) {
      onShowToast?.({
        type: "error",
        message: "Batas waktu edit komentar (15 menit) telah berakhir.",
      });
      return;
    }
    setEditingCommentId(comm.id);
    setEditingText(comm.text);
  };

  const handleCancelEditComment = () => {
    setEditingCommentId(null);
    setEditingText("");
  };

  const handleSaveEditComment = (commId) => {
    if (!editingText.trim()) return;
    const targetComment = comments.find((c) => c.id === commId);
    if (targetComment && !isCommentWithinEditWindow(targetComment.createdAt)) {
      onShowToast?.({
        type: "error",
        message: "Batas waktu edit komentar (15 menit) telah berakhir.",
      });
      setEditingCommentId(null);
      setEditingText("");
      return;
    }
    onEditComment?.(card.id, commId, editingText.trim());
    setEditingCommentId(null);
    setEditingText("");
    onShowToast?.({
      type: "success",
      message: "Perubahan komentar berhasil disimpan.",
    });
  };

  const handleDeleteCommentClick = (commId) => {
    const targetComment = comments.find((c) => c.id === commId);
    if (targetComment && !isCommentWithinEditWindow(targetComment.createdAt)) {
      onShowToast?.({
        type: "error",
        message: "Batas waktu hapus komentar (15 menit) telah berakhir.",
      });
      return;
    }
    onDeleteComment?.(card.id, commId);
    onShowToast?.({
      type: "info",
      message: "Komentar telah dihapus.",
    });
  };

  const handleAtasanApproveWithComment = () => {
    if (commentText.trim()) {
      const newComment = {
        id: `comm-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        author: currentUser?.name || "Reviewer",
        role: "atasan",
        authorRoleLabel: "Lead Reviewer",
        text: commentText.trim(),
        createdAt: new Date().toISOString(),
      };
      onAddComment(card.id, newComment, { status: "ready", needsRevision: false });
    } else {
      onMoveCardStatus?.(card.id, "ready", { needsRevision: false });
    }

    onShowToast?.({
      type: "success",
      message: `Materi "${card.title.slice(0, 20)}..." disetujui (Approved) ke 'Siap Post'.`,
    });
    setCommentText("");
    onClose();
  };

  const handleAtasanRejectWithComment = () => {
    if (commentText.trim()) {
      const newComment = {
        id: `comm-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        author: currentUser?.name || "Reviewer",
        role: "atasan",
        authorRoleLabel: "Lead Reviewer",
        text: commentText.trim(),
        createdAt: new Date().toISOString(),
      };
      onAddComment(card.id, newComment, { status: "revision", needsRevision: true });
    } else {
      onMoveCardStatus?.(card.id, "revision", { needsRevision: true });
    }

    onShowToast?.({
      type: "info",
      message: `Materi "${card.title.slice(0, 20)}..." dipindahkan ke kolom Revisi.`,
    });
    setCommentText("");
    onClose();
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return "";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return <InstagramIcon className="w-4 h-4 text-pink-400 shrink-0" />;
      case "tiktok":
        return <TikTokIcon className="w-4 h-4 text-cyan-400 shrink-0" />;
      case "youtube":
        return <YoutubeIcon className="w-4 h-4 text-red-500 shrink-0" />;
      default:
        return <FiTag className="w-4 h-4 text-[#82C8F9] shrink-0" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010F22]/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-b from-[#082466] to-[#010F22] border border-[#0A4BA8] rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden relative">
        {/* Header Modal */}
        <div className="px-6 py-4 bg-[#010F22]/90 border-b border-[#0A4BA8] flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1571DC] to-[#0A4BA8] border border-[#82C8F9]/40 flex items-center justify-center text-white shadow-md">
              <FiMessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Catatan & Diskusi Review</span>
              </h2>
              <p className="text-xs text-slate-300 line-clamp-1 max-w-md">
                {card.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 select-text">
          {/* Ringkasan Kartu / Context Info */}
          <div className="p-4 rounded-xl bg-[#010F22]/70 border border-[#0A4BA8] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
                  {getPlatformIcon(card.platform)}
                  <span>{card.platform}</span>
                </span>
                <span className="text-xs font-medium text-slate-300 bg-[#082466] px-2.5 py-1 rounded-lg border border-[#0A4BA8]">
                  {card.pillar}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <FiUser className="w-3.5 h-3.5 text-[#82C8F9]" /> {card.assignee || "Tim Kreatif"}
                </span>
                <span className="flex items-center gap-1">
                  <FiCalendar className="w-3.5 h-3.5 text-[#82C8F9]" /> {card.scheduledDate} ({card.scheduledTime || "12:00"})
                </span>
              </div>
            </div>

            {/* Link Desain Lampiran */}
            {card.designUrl && (
              <div className="pt-2 border-t border-[#0A4BA8]/60 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1">
                  <FiLink className="w-3.5 h-3.5 text-[#82C8F9]" /> Tautan Desain:
                </span>
                <a
                  href={card.designUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#82C8F9] hover:underline flex items-center gap-1 truncate max-w-xs font-mono"
                >
                  <span className="truncate">{card.designUrl}</span>
                  <FiExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            )}
          </div>

          {/* List Komentar Review */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 tracking-wide">
                Komentar ({comments.length})
              </h3>
            </div>

            {comments.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-[#0A4BA8] rounded-xl space-y-1">
                <FiMessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-semibold text-slate-200">Belum Ada Catatan Review</p>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  {isUserAtasan
                    ? "Tuliskan catatan perbaikan naskah copy, saran visual, atau instruksi teknis untuk tim anggota di bawah ini."
                    : "Materi ini belum memiliki catatan review dari Reviewer."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {comments.map((comm) => {
                  const isCommAtasan = comm.role === "atasan";
                  const isMyComment = comm.author === currentUser?.name || isUserAtasan;
                  const isEditingThis = editingCommentId === comm.id;
                  const isWithinLimit = isCommentWithinEditWindow(comm.createdAt);
                  const isEdited = Boolean(comm.isEdited || (comm.updatedAt && comm.updatedAt !== comm.createdAt));

                  return (
                    <div
                      key={comm.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isCommAtasan
                          ? "bg-[#010F22] border-[#1571DC]/60 ring-1 ring-[#1571DC]/20"
                          : "bg-[#010F22]/70 border-[#0A4BA8]"
                      }`}
                    >
                      {/* Comment Header */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                              isCommAtasan
                                ? "bg-[#0A4BA8] text-[#82C8F9] border border-[#1571DC]"
                                : "bg-[#082466] text-slate-300 border border-[#0A4BA8]"
                            }`}
                          >
                            {isCommAtasan ? <FiShield className="w-3.5 h-3.5" /> : <FiUser className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-white mr-2">{comm.author}</span>
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded ${
                                isCommAtasan
                                  ? "bg-amber-950/60 text-amber-300 border border-amber-500/30 font-bold"
                                  : "bg-[#082466] text-slate-300 border border-[#0A4BA8]"
                              }`}
                            >
                              {comm.authorRoleLabel || (isCommAtasan ? "Reviewer" : "Anggota")}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap justify-end">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <FiClock className="w-3 h-3" /> {formatTimestamp(comm.createdAt)}
                            </span>
                            {isEdited && (
                              <span
                                className="text-[9px] px-1.5 py-0.2 rounded bg-[#082466] border border-[#1571DC]/50 text-[#82C8F9] font-medium"
                                title={comm.updatedAt ? `Diedit pada: ${formatTimestamp(comm.updatedAt)}` : "Komentar telah diedit"}
                              >
                                Diedit
                              </span>
                            )}
                          </div>

                          {/* Edit & Delete Comment Buttons (Hanya jika dalam batas waktu 15 menit) */}
                          {isMyComment && !isEditingThis && (
                            <div className="flex items-center gap-1 ml-1">
                              {isWithinLimit ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditComment(comm)}
                                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                    title="Edit Komentar (Batas 15 menit)"
                                  >
                                    <FiEdit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCommentClick(comm.id)}
                                    className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                                    title="Hapus Komentar (Batas 15 menit)"
                                  >
                                    <FiTrash2 className="w-3 h-3" />
                                  </button>
                                </>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Comment Content / Inline Edit Form */}
                      {isEditingThis ? (
                        <div className="space-y-2 pl-8 pt-1">
                          <textarea
                            rows={2}
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full p-2.5 rounded-lg bg-[#082466] border border-[#1571DC] text-white text-xs focus:outline-none resize-none"
                            placeholder="Tulis perubahan komentar..."
                          />
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              type="button"
                              onClick={handleCancelEditComment}
                              className="px-2.5 py-1 rounded-lg bg-[#082466] hover:bg-[#0A4BA8] text-slate-300 text-[11px] border border-[#0A4BA8] cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEditComment(comm.id)}
                              className="px-3 py-1 rounded-lg bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-[11px] font-bold shadow cursor-pointer flex items-center gap-1"
                            >
                              <FiCheck className="w-3 h-3" /> Simpan
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap pl-8">
                          {comm.text}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Comment Form & Action Footer */}
        <div className="p-4 md:p-5 bg-[#010F22] border-t border-[#0A4BA8] space-y-3">
          <form onSubmit={handleSendComment} className="space-y-3">
            <div className="relative">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  isUserAtasan
                    ? "Tulis catatan review, instruksi perbaikan teknis, atau feedback naskah untuk anggota..."
                    : "Tulis balasan atau konfirmasi perbaikan naskah untuk Reviewer..."
                }
                className="w-full p-3 rounded-xl bg-[#082466] border border-[#0A4BA8] text-white placeholder:text-slate-500 text-xs focus:outline-none focus:border-[#1571DC] resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-[11px] text-slate-400">
                Komentar : <strong className="text-white">{currentUser?.name}</strong> ({currentUser?.role === "atasan" ? "Reviewer" : "Anggota"})
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                {/* Atasan Review Direct Action Buttons */}
                {isUserAtasan && (card.status === "review" || card.status === "draft") && (
                  <>
                    <button
                      type="button"
                      onClick={handleAtasanRejectWithComment}
                      className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-500/50 text-rose-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Beri Label Revisi dan kembalikan ke Draft"
                    >
                      <FiRotateCcw className="w-3.5 h-3.5" />
                      <span>Minta Revisi</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleAtasanApproveWithComment}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow cursor-pointer"
                      title="Setujui dan pindahkan ke Siap Post"
                    >
                      <FiCheck className="w-3.5 h-3.5" />
                      <span>Setujui (Approve)</span>
                    </button>
                  </>
                )}

                {/* Submit Comment Button */}
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-2 rounded-xl bg-[#1571DC] hover:bg-[#0A4BA8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow border border-[#82C8F9]/30 cursor-pointer"
                >
                  <FiSend className="w-3.5 h-3.5" />
                  <span>Kirim Catatan</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
