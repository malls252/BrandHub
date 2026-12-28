import React, { useState, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiUser,
  FiTag,
  FiEdit2,
  FiTrash2,
  FiArrowRight,
  FiArrowLeft,
  FiCheckCircle,
  FiRefreshCw,
  FiCheck,
  FiExternalLink,
  FiLink,
  FiSend,
  FiMessageSquare,
  FiChevronLeft,
  FiChevronRight,
  FiMoreHorizontal,
  FiTrello,
  FiGrid,
  FiLayers,
  FiX,
} from "react-icons/fi";
import {
  InstagramIcon,
  TikTokIcon,
  YoutubeIcon,
} from "../common/BrandSocialIcons";
import { kanbanColumns } from "../../data/initialKanbanData";
import ReviewCommentModal from "../common/ReviewCommentModal";

export default function ContentPlanner({
  cards = [],
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onMoveCardStatus,
  onOpenModal,
  onEditCard,
  onShowToast,
  currentUser,
  realtimeMode = "connecting",
}) {
  const isUserAtasan = currentUser?.role === "atasan";
  const isUserPegawai = currentUser?.role === "pegawai";
  const shouldReduceMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState("");
  const [draggedCardId, setDraggedCardId] = useState(null);
  const [dragOverColId, setDragOverColId] = useState(null);

  // Board Scroll Reference & Mouse Drag-to-Scroll State
  const boardRef = useRef(null);
  const [isPanning, setIsPanning] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  // Review Comment Modal State
  const [selectedReviewCardId, setSelectedReviewCardId] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const safeCards = Array.isArray(cards) ? cards : [];
  const selectedReviewCard = safeCards.find((c) => c.id === selectedReviewCardId) || null;

  // Filter cards by search query
  const filteredCards = safeCards.filter((card) => {
    if (!card) return false;
    const title = card.title || "";
    const assignee = card.assignee || "";
    const notes = card.notes || "";
    const pillar = card.pillar || "";
    const platform = card.platform || "";
    const comments = Array.isArray(card.comments) ? card.comments : [];

    return (
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignee.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notes.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pillar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comments.some((cm) => cm?.text && cm.text.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Smooth Scroll Controller
  const scrollBoard = (direction) => {
    if (boardRef.current) {
      const firstCol = boardRef.current.querySelector(".kanban-column");
      const colWidth = firstCol ? firstCol.offsetWidth + 12 : 280;
      const scrollAmount = direction === "left" ? -colWidth : colWidth;
      boardRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const scrollToColumn = (colIndex) => {
    if (boardRef.current) {
      const firstCol = boardRef.current.querySelector(".kanban-column");
      const colWidth = firstCol ? firstCol.offsetWidth + 12 : 280;
      boardRef.current.scrollTo({ left: colIndex * colWidth, behavior: "smooth" });
    }
  };

  // Mouse Pan / Drag-to-scroll handlers
  const handleMouseDown = (e) => {
    if (
      e.target.closest(".kanban-card") ||
      e.target.closest("button") ||
      e.target.closest("input") ||
      e.target.closest("textarea") ||
      e.target.closest("a")
    ) {
      return;
    }
    setIsPanning(true);
    setStartX(e.pageX - boardRef.current.offsetLeft);
    setScrollLeft(boardRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsPanning(false);
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleMouseMove = (e) => {
    if (!isPanning) return;
    e.preventDefault();
    const x = e.pageX - boardRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    boardRef.current.scrollLeft = scrollLeft - walk;
  };

  // Horizontal Wheel Scroll Handler
  const handleWheel = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.shiftKey) {
      const isOverCardList = e.target.closest(".cards-container");
      if (!isOverCardList && boardRef.current) {
        boardRef.current.scrollLeft += e.deltaY;
      }
    }
  };

  // Platform Icons & Label Colors
  const getPlatformIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return <InstagramIcon className="w-3.5 h-3.5 text-pink-400 shrink-0" />;
      case "tiktok":
        return <TikTokIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case "youtube":
        return <YoutubeIcon className="w-3.5 h-3.5 text-red-400 shrink-0" />;
      default:
        return <FiTag className="w-3.5 h-3.5 text-[#82C8F9] shrink-0" />;
    }
  };

  const getPlatformBadgeColor = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return "bg-pink-950/70 text-pink-300 border-pink-500/40";
      case "tiktok":
        return "bg-cyan-950/70 text-cyan-300 border-cyan-500/40";
      case "youtube":
        return "bg-red-950/70 text-red-300 border-red-500/40";
      default:
        return "bg-[#082466] text-[#82C8F9] border-[#0A4BA8]";
    }
  };

  const getAssigneeInitials = (name) => {
    if (!name) return "ID";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  // Drag and drop handlers with strict RBAC rules
  const handleDragStart = (e, cardId, cardStatus) => {
    if (isUserPegawai) {
      if (cardStatus === "review") {
        e.preventDefault();
        onShowToast?.({
          type: "error",
          message: "Akses Ditolak: Materi sedang ditinjau Reviewer dan tidak dapat dipindahkan.",
        });
        return;
      }
      if (cardStatus === "ready" || cardStatus === "published") {
        e.preventDefault();
        onShowToast?.({
          type: "error",
          message: "Akses Ditolak: Anggota tidak dapat memindahkan materi yang telah disetujui / terbit.",
        });
        return;
      }
    }
    e.dataTransfer.setData("text/plain", cardId);
    setDraggedCardId(cardId);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    if (dragOverColId !== colId) {
      setDragOverColId(colId);
    }
  };

  const handleDragLeave = (e, colId) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      if (dragOverColId === colId) {
        setDragOverColId(null);
      }
    }
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverColId(null);
    const cardId = e.dataTransfer.getData("text/plain") || draggedCardId;

    if (!cardId) {
      setDraggedCardId(null);
      return;
    }

    const sourceCard = cards.find((c) => c.id === cardId);
    const sourceStatus = sourceCard?.status;

    // VALIDASI KHUSUS PERAN ANGGOTA
    if (isUserPegawai) {
      // 1. Anggota TIDAK DAPAT memasukkan card ke kanban Revisi
      if (targetStatus === "revision") {
        onShowToast?.({
          type: "error",
          message: "Akses Ditolak: Anggota tidak dapat memasukkan materi ke kolom Revisi (hanya Reviewer).",
        });
        setDraggedCardId(null);
        return;
      }

      // 2. Anggota TIDAK DAPAT memindahkan card ke Siap Post atau Sudah Post
      if (targetStatus === "ready" || targetStatus === "published") {
        onShowToast?.({
          type: "error",
          message: "Akses Ditolak: Hanya Reviewer yang berhak menyetujui materi ke 'Siap Post' atau 'Sudah Post'.",
        });
        setDraggedCardId(null);
        return;
      }

      // 3. Card dari kolom Revisi: TIDAK BISA diletakkan ke Draft, CUMA BISA ke Review
      if (sourceStatus === "revision") {
        if (targetStatus === "draft") {
          onShowToast?.({
            type: "error",
            message: "Materi dari kolom Revisi tidak dapat diletakkan ke Draft, hanya dapat diajukan ke kolom Review.",
          });
          setDraggedCardId(null);
          return;
        }
        if (targetStatus !== "review") {
          onShowToast?.({
            type: "error",
            message: "Materi dari kolom Revisi hanya dapat diajukan ke kolom Review.",
          });
          setDraggedCardId(null);
          return;
        }
      }

      // 4. Card dari kolom Draft: Hanya bisa diajukan ke kolom Review
      if (sourceStatus === "draft" && targetStatus !== "review" && targetStatus !== "draft") {
        onShowToast?.({
          type: "error",
          message: "Materi dari kolom Draft hanya dapat diajukan ke kolom Review.",
        });
        setDraggedCardId(null);
        return;
      }

      // 5. Card di kolom Review: Terkunci untuk Anggota
      if (sourceStatus === "review" && targetStatus !== "review") {
        onShowToast?.({
          type: "error",
          message: "Materi sedang ditinjau Reviewer dan tidak dapat dipindahkan oleh Anggota.",
        });
        setDraggedCardId(null);
        return;
      }
    }

    if (sourceStatus === targetStatus) {
      setDraggedCardId(null);
      return;
    }

    const meta = targetStatus === "revision" ? { needsRevision: true } : { needsRevision: false };
    onMoveCardStatus(cardId, targetStatus, meta);
    setDraggedCardId(null);
  };

  // Open Review Comment Modal
  const handleOpenReviewModal = (card) => {
    setSelectedReviewCardId(card.id);
    setIsReviewModalOpen(true);
  };

  // Add Comment Handler (Preserve & Sync)
  const handleAddCommentToCard = (cardId, newComment, meta = {}) => {
    const targetCard = cards.find((c) => c.id === cardId);
    if (!targetCard) return;
    const existingComments = Array.isArray(targetCard.comments) ? targetCard.comments : [];
    const updatedCard = {
      ...targetCard,
      comments: [...existingComments, newComment],
      ...meta,
    };
    onUpdateCard(updatedCard);
  };

  // Edit Comment Handler (Menandai isEdited: true & validasi batas waktu 15 menit)
  const handleEditComment = (cardId, commentId, updatedText) => {
    const targetCard = cards.find((c) => c.id === cardId);
    if (!targetCard) return;
    const existingComments = Array.isArray(targetCard.comments) ? targetCard.comments : [];
    const targetComm = existingComments.find((cm) => cm.id === commentId);

    // Validasi batas waktu 15 menit
    if (targetComm?.createdAt) {
      const createdTime = new Date(targetComm.createdAt).getTime();
      if (!isNaN(createdTime) && Date.now() - createdTime > 15 * 60 * 1000) {
        onShowToast?.({
          type: "error",
          message: "Batas waktu edit komentar (15 menit) telah berakhir.",
        });
        return;
      }
    }

    const updatedCard = {
      ...targetCard,
      comments: existingComments.map((cm) =>
        cm.id === commentId
          ? {
              ...cm,
              text: updatedText,
              isEdited: true,
              updatedAt: new Date().toISOString(),
            }
          : cm
      ),
    };
    onUpdateCard(updatedCard);
  };

  // Delete Comment Handler (Validasi batas waktu 15 menit)
  const handleDeleteComment = (cardId, commentId) => {
    const targetCard = cards.find((c) => c.id === cardId);
    if (!targetCard) return;
    const existingComments = Array.isArray(targetCard.comments) ? targetCard.comments : [];
    const targetComm = existingComments.find((cm) => cm.id === commentId);

    // Validasi batas waktu 15 menit
    if (targetComm?.createdAt) {
      const createdTime = new Date(targetComm.createdAt).getTime();
      if (!isNaN(createdTime) && Date.now() - createdTime > 15 * 60 * 1000) {
        onShowToast?.({
          type: "error",
          message: "Batas waktu hapus komentar (15 menit) telah berakhir.",
        });
        return;
      }
    }

    const updatedCard = {
      ...targetCard,
      comments: existingComments.filter((cm) => cm.id !== commentId),
    };
    onUpdateCard(updatedCard);
  };

  // Quick Action Handlers
  const handlePegawaiSubmitReview = (cardId) => {
    onMoveCardStatus(cardId, "review", { needsRevision: false });
    onShowToast?.({
      type: "success",
      message: "Materi berhasil diajukan untuk peninjauan Reviewer.",
    });
  };

  const handleAtasanApprove = (cardId) => {
    onMoveCardStatus(cardId, "ready", { needsRevision: false });
    onShowToast?.({
      type: "success",
      message: "Materi konten disetujui (Approved) dan dipindahkan ke 'Siap Post'.",
    });
  };

  const handleAtasanPublish = (cardId) => {
    onMoveCardStatus(cardId, "published");
    onShowToast?.({
      type: "success",
      message: "Materi konten ditandai telah dipublikasikan.",
    });
  };

  const handleAtasanRejectToRevision = (card) => {
    setSelectedReviewCardId(card.id);
    setIsReviewModalOpen(true);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
      },
    },
  };

  const itemFadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4 text-left w-full overflow-hidden"
    >
      {/* BOARD TOP BAR WITH CYBER GLASSMORPHISM */}
      <motion.div
        variants={itemFadeUp}
        className="bg-gradient-to-r from-[#082466]/90 via-[#082466]/80 to-[#010F22]/90 p-3.5 sm:p-4 md:px-5 md:py-4 rounded-xl sm:rounded-2xl border border-[#1571DC]/40 shadow-2xl backdrop-blur-xl space-y-3 relative overflow-hidden"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 relative z-10">
          {/* Board Identity & Members */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-[#1571DC] to-[#0A4BA8] border border-[#82C8F9]/50 flex items-center justify-center text-white shadow-md shadow-[#1571DC]/25 shrink-0">
                <FiTrello className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base md:text-lg font-bold text-white tracking-tight">
                    Content Marketing Board
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-400 flex-wrap">
                  <span className="text-slate-300 font-medium">Computing ID</span>
                  <span className="text-slate-500">/</span>
                  <span>5 Alur Publikasi</span>
                  <span className="text-slate-500">/</span>
                  <span className="text-[#82C8F9] font-medium">{filteredCards.length} Materi Aktif</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 self-start lg:self-center">
            <motion.button
              whileHover={{ scale: 1.025, y: -1 }}
              whileTap={{ scale: 0.975 }}
              onClick={() => onOpenModal("draft")}
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-[11px] sm:text-xs font-semibold shadow-lg shadow-[#1571DC]/20 transition-all flex items-center gap-1.5 sm:gap-2 border border-[#82C8F9]/40 cursor-pointer"
            >
              <FiPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Tambah Konten</span>
            </motion.button>
          </div>
        </div>

        {/* Search Bar Row */}
        <div className="pt-2.5 sm:pt-3 border-t border-[#0A4BA8]/60 flex items-center justify-between gap-2.5 sm:gap-3 relative z-10">
          <div className="relative w-full max-w-md">
            <FiSearch className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul materi, tag, topik..."
              className="w-full pl-8 sm:pl-9 pr-3 py-1 sm:py-1.5 bg-[#010F22] border border-[#0A4BA8] focus:border-[#1571DC] focus:outline-none rounded-lg sm:rounded-xl text-[11px] sm:text-xs text-white placeholder-slate-500 transition-all"
            />
          </div>
        </div>
      </motion.div>

      {/* STAGE QUICK NAVIGATOR BAR */}
      <motion.div
        variants={itemFadeUp}
        className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#082466] border border-[#0A4BA8] flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-md"
      >
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5 md:pb-0 max-w-full">
          <span className="text-[11px] sm:text-xs font-semibold text-slate-300 flex items-center gap-1 shrink-0 mr-1">
            <FiLayers className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#82C8F9]" /> List:
          </span>
          {kanbanColumns.map((col, idx) => {
            const count = filteredCards.filter((c) => c.status === col.id).length;
            return (
              <button
                key={col.id}
                onClick={() => scrollToColumn(idx)}
                className="px-2 sm:px-2.5 py-1 rounded-lg bg-[#010F22] hover:bg-[#1571DC] border border-[#0A4BA8] text-slate-200 hover:text-white text-[10px] sm:text-xs font-medium transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer shrink-0"
              >
                <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${col.dotColor}`}></span>
                <span>{col.title}</span>
                <span className="text-[9px] sm:text-[10px] font-medium px-1.5 py-0.2 rounded-full bg-[#082466] text-[#82C8F9]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll Buttons */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 self-end md:self-center">
          <motion.button
            whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
            onClick={() => scrollBoard("left")}
            className="px-2 sm:px-2.5 py-1 rounded-lg bg-[#010F22] hover:bg-[#1571DC] text-slate-300 hover:text-white border border-[#0A4BA8] text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer shadow"
            title="Geser Papan ke Kiri"
          >
            <FiChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Kiri</span>
          </motion.button>
          <motion.button
            whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
            onClick={() => scrollBoard("right")}
            className="px-2 sm:px-2.5 py-1 rounded-lg bg-[#010F22] hover:bg-[#1571DC] text-slate-300 hover:text-white border border-[#0A4BA8] text-[10px] sm:text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer shadow"
            title="Geser Papan ke Kanan"
          >
            <span>Kanan</span>
            <FiChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </motion.button>
        </div>
      </motion.div>

      {/* 5-LIST KANBAN BOARD CANVAS */}
      <motion.div
        variants={containerVariants}
        ref={boardRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onWheel={handleWheel}
        className={`flex gap-3 sm:gap-3.5 md:gap-4 items-start w-full overflow-x-auto pb-4 sm:pb-6 scroll-smooth select-none snap-x snap-mandatory sm:snap-none ${
          isPanning ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {kanbanColumns.map((col) => {
          const colCards = filteredCards.filter((c) => c.status === col.id);
          const isHoveredDropZone = dragOverColId === col.id;

          return (
            <motion.div
              variants={itemFadeUp}
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={(e) => handleDragLeave(e, col.id)}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`kanban-column w-[78vw] sm:w-[270px] md:w-[290px] lg:w-[310px] min-w-[255px] sm:min-w-[270px] md:min-w-[290px] lg:min-w-[310px] max-w-[82vw] sm:max-w-[310px] shrink-0 rounded-xl sm:rounded-2xl bg-gradient-to-b from-[#082466]/95 to-[#010F22]/95 backdrop-blur-xl border transition-all duration-150 flex flex-col max-h-[calc(100vh-210px)] min-h-[380px] sm:min-h-[460px] md:min-h-[500px] shadow-2xl overflow-hidden box-border relative snap-center sm:snap-align-none ${
                isHoveredDropZone
                  ? "border-[#1571DC] ring-2 ring-[#82C8F9]/60 bg-[#082466]"
                  : "border-[#0A4BA8]/80 hover:border-[#1571DC]/60"
              }`}
            >
              {/* List Header (Trello Style) */}
              <div className="px-3 py-2 sm:px-3.5 sm:py-2.5 bg-[#010F22]/90 border-b border-[#0A4BA8]/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${col.dotColor} relative flex items-center justify-center`}>
                    {colCards.length > 0 && (
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${col.dotColor} opacity-20`}></span>
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs sm:text-sm text-white truncate">{col.title}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                  <span className="text-[10px] sm:text-xs font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-[#082466] text-[#82C8F9] border border-[#0A4BA8]">
                    {colCards.length}
                  </span>
                </div>
              </div>

              {/* Cards Container */}
              <div className="cards-container p-2 sm:p-2.5 md:p-3 space-y-2 sm:space-y-2.5 overflow-y-auto flex-1 select-text">
                {colCards.length === 0 ? (
                  <div className="h-16 sm:h-20 flex flex-col items-center justify-center text-center p-2.5 sm:p-3 border border-dashed border-[#0A4BA8] rounded-lg sm:rounded-xl text-slate-400 text-[11px] sm:text-xs">
                    <p>Tidak ada kartu</p>
                  </div>
                ) : (
                  <AnimatePresence initial={false} mode="popLayout">
                    {colCards.map((card) => {
                      const cardComments = Array.isArray(card.comments) ? card.comments : [];
                      const isCurrentlyDragged = draggedCardId === card.id;

                      return (
                        <motion.div
                          layout
                          key={card.id}
                          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : {
                                  opacity: 0,
                                  scale: 0.85,
                                  height: 0,
                                  marginBottom: 0,
                                  paddingTop: 0,
                                  paddingBottom: 0,
                                  overflow: "hidden",
                                  transition: { duration: 0.22, ease: "easeInOut" },
                                }
                          }
                          transition={{
                            layout: { duration: 0.25, ease: "easeOut" },
                            opacity: { duration: 0.2 },
                          }}
                          draggable={isUserAtasan || card.status === "draft" || card.status === "revision"}
                          onDragStart={(e) => handleDragStart(e, card.id, card.status)}
                          onDragEnd={() => {
                            setDraggedCardId(null);
                            setDragOverColId(null);
                          }}
                          className={`kanban-card p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#010F22] border shadow-md space-y-2 sm:space-y-2.5 cursor-grab active:cursor-grabbing transition-colors w-full box-border group ${
                            isCurrentlyDragged
                              ? "opacity-40 border-dashed border-[#82C8F9]"
                              : "hover:border-[#1571DC] hover:shadow-lg"
                          } ${
                            card.status === "revision"
                              ? "border-rose-500/50 hover:border-rose-400"
                              : card.status === "review"
                              ? "border-amber-500/40 hover:border-amber-400"
                              : "border-[#0A4BA8]"
                          }`}
                        >
                        {/* Top Label Badges (Labels) */}
                        <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
                          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap min-w-0">
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold border shrink-0 ${getPlatformBadgeColor(
                                card.platform
                              )}`}
                            >
                              {getPlatformIcon(card.platform)}
                              <span>{card.platform}</span>
                            </span>

                            <span className="text-[9px] sm:text-[10px] font-medium text-[#82C8F9] bg-[#082466] px-1.5 sm:px-2 py-0.5 rounded border border-[#0A4BA8] inline-block truncate max-w-[100px] sm:max-w-[130px]">
                              {card.pillar}
                            </span>
                          </div>

                          {/* Quick Edit & Delete Icons */}
                          <div className="flex items-center gap-1 shrink-0 ml-auto opacity-80 group-hover:opacity-100 transition-opacity">
                            {(isUserAtasan || card.status === "draft" || card.status === "revision") && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditCard(card);
                                }}
                                className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[#082466] hover:bg-[#1571DC] border border-[#0A4BA8] text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                title="Edit Kartu"
                              >
                                <FiEdit2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                              </button>
                            )}

                            {isUserAtasan && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteCard(card.id);
                                }}
                                className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[#082466] hover:bg-rose-600 border border-[#0A4BA8] text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                title="Hapus Kartu"
                              >
                                <FiTrash2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Title (Card Text) */}
                        <h4 className="text-xs sm:text-sm font-semibold text-white leading-snug break-words">
                          {card.title}
                        </h4>

                        {/* Tautan Desain Attachment (Canva/Figma) */}
                        {card.designUrl && (
                          <div className="pt-0.5 w-full overflow-hidden">
                            <a
                              href={card.designUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full py-1 sm:py-1.5 px-2 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-[#82C8F9] hover:text-white text-[10px] sm:text-[11px] font-medium border border-[#0A4BA8] transition-all flex items-center justify-between group/link cursor-pointer box-border min-w-0"
                              title={card.designUrl}
                            >
                              <span className="flex items-center gap-1.5 truncate pr-1 min-w-0">
                                <FiLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                                <span className="truncate">Desain Canva / Figma</span>
                              </span>
                              <FiExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 group-hover/link:translate-x-0.5 transition-transform" />
                            </a>
                          </div>
                        )}

                        {/* Card Meta Badges Row (Comments, Assignee Avatar) */}
                        <div className="pt-1.5 sm:pt-2 border-t border-[#0A4BA8]/80 flex items-center justify-between gap-1.5">
                          {/* Left: Comments Counter Trigger */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenReviewModal(card);
                            }}
                            className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-[10px] sm:text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer border ${
                              cardComments.length > 0
                                ? "bg-[#082466] text-[#82C8F9] border-[#0A4BA8] hover:bg-[#1571DC] hover:text-white"
                                : "bg-[#010F22] text-slate-400 border-[#0A4BA8]/60 hover:text-slate-200"
                            }`}
                            title="Buka Catatan Review & Komentar"
                          >
                            <FiMessageSquare className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#82C8F9]" />
                            <span>{cardComments.length}</span>
                          </button>

                          {/* Right: Assignee Avatar Pill */}
                          <div
                            className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-300 font-medium"
                            title={`Pelaksana: ${card.assignee || "Tim"}`}
                          >
                            <span className="truncate max-w-[80px] sm:max-w-[90px] text-slate-400 text-[9px] sm:text-[10px]">
                              {card.assignee || "Tim"}
                            </span>
                            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1571DC] text-white font-bold text-[8px] sm:text-[9px] flex items-center justify-center border border-[#82C8F9]/40 shadow-sm shrink-0">
                              {getAssigneeInitials(card.assignee)}
                            </div>
                          </div>
                        </div>

                        {/* Stage Progression Action Buttons */}
                        <div className="pt-1.5 sm:pt-2 border-t border-[#0A4BA8]">
                          {/* 1. ANGGOTA ACTIONS */}
                          {isUserPegawai && (
                            <div>
                              {col.id === "draft" && (
                                <button
                                  onClick={() => handlePegawaiSubmitReview(card.id)}
                                  className="w-full py-1 sm:py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-[10px] sm:text-[11px] font-semibold transition-all flex items-center justify-center shadow cursor-pointer border border-[#82C8F9]/30 truncate"
                                >
                                  <span className="truncate">Ajukan ke Reviewer</span>
                                </button>
                              )}

                              {col.id === "review" && (
                                <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
                                  <div className="flex-1 min-w-0 p-1 sm:p-1.5 rounded-lg bg-[#082466] border border-amber-500/30 text-[9px] sm:text-[10px] text-amber-300 text-center font-medium truncate">
                                    Sedang Ditinjau Reviewer
                                  </div>
                                  <button
                                    onClick={() => handleOpenReviewModal(card)}
                                    className="p-1 sm:p-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-[#82C8F9] hover:text-white border border-[#0A4BA8] text-[9px] sm:text-[10px] font-semibold transition-colors cursor-pointer shrink-0"
                                    title="Lihat Catatan Review"
                                  >
                                    <FiMessageSquare className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                  </button>
                                </div>
                              )}

                              {col.id === "revision" && (
                                <button
                                  onClick={() => handlePegawaiSubmitReview(card.id)}
                                  className="w-full py-1 sm:py-1.5 px-1.5 sm:px-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-[10px] sm:text-[11px] font-semibold transition-all flex items-center justify-center shadow cursor-pointer border border-rose-400/40 truncate"
                                >
                                  <span className="truncate">Ajukan Ulang ke Reviewer</span>
                                </button>
                              )}

                              {col.id === "ready" && (
                                <div className="p-1 sm:p-1.5 rounded-lg bg-[#082466] border border-emerald-500/30 text-[9px] sm:text-[10px] text-emerald-300 text-center font-medium flex items-center justify-center gap-1 truncate">
                                  <FiCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                                  <span className="truncate">Disetujui (Siap Tayang)</span>
                                </div>
                              )}

                              {col.id === "published" && (
                                <div className="p-1 sm:p-1.5 rounded-lg bg-[#082466] border border-purple-500/30 text-[9px] sm:text-[10px] text-purple-300 text-center font-medium truncate">
                                  Telah Dipublikasikan
                                </div>
                              )}
                            </div>
                          )}

                          {/* 2. REVIEWER / ATASAN ACTIONS */}
                          {isUserAtasan && (
                            <div className="space-y-1 sm:space-y-1.5">
                              {col.id === "draft" && (
                                <button
                                  onClick={() => onMoveCardStatus(card.id, "review")}
                                  className="w-full py-1 sm:py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-[#82C8F9] hover:text-white text-[10px] sm:text-[11px] font-semibold transition-colors flex items-center justify-center border border-[#0A4BA8] cursor-pointer truncate"
                                >
                                  <span className="truncate">Mulai Review</span>
                                </button>
                              )}

                              {col.id === "review" && (
                                <div className="grid grid-cols-2 gap-1 sm:gap-1.5 w-full min-w-0">
                                  <button
                                    onClick={() => handleAtasanRejectToRevision(card)}
                                    className="py-1 px-1 sm:px-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900 border border-rose-500/50 text-rose-300 text-[9px] sm:text-[10px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer truncate"
                                    title="Pindahkan ke Kolom Revisi"
                                  >
                                    <FiRotateCcw className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                                    <span className="truncate">Minta Revisi</span>
                                  </button>
                                  <button
                                    onClick={() => handleAtasanApprove(card.id)}
                                    className="py-1 px-1 sm:px-1.5 rounded-lg bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-[9px] sm:text-[10px] font-semibold transition-colors flex items-center justify-center gap-1 border border-[#82C8F9]/30 cursor-pointer truncate"
                                    title="Setujui ke Siap Post"
                                  >
                                    <FiCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                                    <span className="truncate">Setujui</span>
                                  </button>
                                </div>
                              )}

                              {col.id === "revision" && (
                                <div className="grid grid-cols-2 gap-1 sm:gap-1.5 w-full min-w-0">
                                  <button
                                    onClick={() => onMoveCardStatus(card.id, "review")}
                                    className="py-1 px-1 sm:px-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-[#82C8F9] hover:text-white text-[9px] sm:text-[10px] font-semibold transition-colors flex items-center justify-center border border-[#0A4BA8] cursor-pointer truncate"
                                    title="Kembalikan ke Review"
                                  >
                                    <span className="truncate">Ke Review</span>
                                  </button>
                                  <button
                                    onClick={() => handleAtasanApprove(card.id)}
                                    className="py-1 px-1 sm:px-1.5 rounded-lg bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-[9px] sm:text-[10px] font-semibold transition-colors flex items-center justify-center gap-1 border border-[#82C8F9]/30 cursor-pointer truncate"
                                    title="Langsung Setujui"
                                  >
                                    <FiCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                                    <span className="truncate">Setujui</span>
                                  </button>
                                </div>
                              )}

                              {col.id === "ready" && (
                                <div className="flex items-center gap-1 sm:gap-1.5 w-full min-w-0">
                                  <button
                                    onClick={() => onMoveCardStatus(card.id, "review")}
                                    className="p-1 sm:p-1.5 rounded-lg bg-[#082466] hover:bg-[#0A4BA8] text-slate-300 text-xs border border-[#0A4BA8] cursor-pointer shrink-0"
                                    title="Kembalikan ke Review"
                                  >
                                    <FiArrowLeft className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                                  </button>
                                  <button
                                    onClick={() => handleAtasanPublish(card.id)}
                                    className="flex-1 min-w-0 py-1 sm:py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#1571DC] hover:bg-[#0A4BA8] text-white text-[9px] sm:text-[10px] font-semibold transition-all flex items-center justify-center gap-1 border border-[#82C8F9]/30 cursor-pointer truncate"
                                    title="Tandai Sudah Post"
                                  >
                                    <FiSend className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                                    <span className="truncate">Sudah Post</span>
                                  </button>
                                </div>
                              )}

                              {col.id === "published" && (
                                <div className="flex items-center justify-between text-[9px] sm:text-[10px] gap-1.5">
                                  <span className="text-purple-300 font-semibold flex items-center gap-1 truncate min-w-0">
                                    <FiCheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-purple-400 shrink-0" />
                                    <span className="truncate">Terpublikasi</span>
                                  </span>
                                  <button
                                    onClick={() => onMoveCardStatus(card.id, "ready")}
                                    className="px-1.5 sm:px-2 py-0.5 rounded bg-[#082466] hover:bg-[#0A4BA8] text-slate-300 text-[9px] sm:text-[10px] border border-[#0A4BA8] cursor-pointer shrink-0"
                                  >
                                    Revert
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Review Comment Modal Drawer */}
      <ReviewCommentModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        card={selectedReviewCard}
        currentUser={currentUser}
        onAddComment={handleAddCommentToCard}
        onEditComment={handleEditComment}
        onDeleteComment={handleDeleteComment}
        onMoveCardStatus={onMoveCardStatus}
        onShowToast={onShowToast}
      />
    </motion.div>
  );
}
