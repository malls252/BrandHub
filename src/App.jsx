import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar, { navItems } from "./components/layout/Sidebar";
import MobileNav from "./components/layout/MobileNav";
import TopHeader from "./components/layout/TopHeader";
import Toast from "./components/common/Toast";
import ContentModal from "./components/common/ContentModal";
import ProfileModal from "./components/common/ProfileModal";
import LoginPage from "./components/auth/LoginPage";

// Pages
import Dashboard from "./components/pages/Dashboard";
import BrandGuidelines from "./components/pages/BrandGuidelines";
import ContentPillars from "./components/pages/ContentPillars";
import ContentIdeas from "./components/pages/ContentIdeas";
import DesignRef from "./components/pages/DesignRef";
import Competitors from "./components/pages/Competitors";
import MascotStudio from "./components/pages/MascotStudio";
import ContentPlanner from "./components/pages/ContentPlanner";
import PostingSchedule from "./components/pages/PostingSchedule";

// LocalStorage Utils
import {
  getStoredKanbanCards,
  saveStoredKanbanCards,
  resetStoredKanbanCards,
} from "./utils/storage";

// Ideas Storage Utils
import {
  getStoredContentIdeas,
  saveStoredContentIdeas,
  broadcastIdeasChange,
  subscribeToIdeasSync,
  syncIdeasFromNeon,
  saveIdeaToNeon,
  deleteIdeaFromNeon,
} from "./utils/ideaStorage";

// Realtime & Neon Services
import {
  fetchAllKanbanCards,
  insertKanbanCard,
  updateKanbanCardData,
  changeKanbanCardStatus,
  deleteKanbanCardById,
  resetAllKanbanCards,
  subscribeToKanbanRealtime,
} from "./utils/kanbanService";

// Auth Utils
import { getCurrentUser, logoutUser } from "./utils/authStorage";

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState("dashboard");
  const [kanbanCards, setKanbanCards] = useState(() => getStoredKanbanCards());
  const [contentIdeas, setContentIdeas] = useState(() => getStoredContentIdeas());
  const [toast, setToast] = useState(null);
  const [realtimeMode, setRealtimeMode] = useState("connecting"); // "neon" | "local_multitab" | "connecting"

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [defaultModalStatus, setDefaultModalStatus] = useState("draft");


  // Save to LocalStorage whenever kanbanCards changes
  useEffect(() => {
    saveStoredKanbanCards(kanbanCards);
  }, [kanbanCards]);

  // Save to LocalStorage whenever contentIdeas changes
  useEffect(() => {
    saveStoredContentIdeas(contentIdeas);
  }, [contentIdeas]);

  // Toast Helper (Durasi Undo 20 Detik)
  const showToast = (toastObj) => {
    setToast(toastObj);
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    const duration = toastObj?.type === "undo" || toastObj?.action ? 20000 : 4500;
    window.toastTimeout = setTimeout(() => {
      setToast(null);
    }, duration);
  };

  // 1. Initial Fetch from Neon PostgreSQL / Storage
  useEffect(() => {
    async function loadData() {
      try {
        const [cards, ideas] = await Promise.all([
          fetchAllKanbanCards(),
          syncIdeasFromNeon(),
        ]);
        if (cards && cards.length > 0) {
          setKanbanCards(cards);
        }
        if (ideas && ideas.length > 0) {
          setContentIdeas(ideas);
        }
      } catch (err) {
        console.warn("Initial Neon load error:", err);
      }
    }
    loadData();
  }, []);

  // 2. Realtime Listener Subscription (Neon Serverless + Multi-Tab Broadcast + Storage Event)
  useEffect(() => {
    const unsubscribe = subscribeToKanbanRealtime({
      onStatusConnected: (mode) => {
        setRealtimeMode(mode);
      },
      onInsert: (newCard, source) => {
        setKanbanCards((prev) => {
          if (prev.some((c) => c.id === newCard.id)) return prev;
          return [newCard, ...prev];
        });
        showToast({
          type: "info",
          message: `[Realtime] Konten baru "${newCard.title?.slice(0, 24) || "materi"}..." ditambahkan ke planner.`,
        });
      },
      onUpdate: (updatedCard, source, meta) => {
        setKanbanCards((prev) => {
          const exists = prev.some((c) => c.id === updatedCard.id);
          if (exists) {
            return prev.map((c) => (c.id === updatedCard.id ? { ...c, ...updatedCard } : c));
          } else {
            return [updatedCard, ...prev];
          }
        });
        if (meta?.isStatusChanged) {
          showToast({
            type: "info",
            message: `Card "${updatedCard.title?.slice(0, 20) || "konten"}..." diperbarui ke "${updatedCard.status}".`,
          });
        }
      },
      onDelete: (deletedCardId, source) => {
        setKanbanCards((prev) => prev.filter((c) => c.id !== deletedCardId));
      },
      onFullSync: (syncedCards, source) => {
        if (Array.isArray(syncedCards) && syncedCards.length > 0) {
          setKanbanCards(syncedCards);
        }
      },
    });

    return () => unsubscribe();
  }, []);

  // 3. Multi-Tab Realtime Sync for Content Ideas
  useEffect(() => {
    const unsubscribeIdeas = subscribeToIdeasSync((event) => {
      if (!event?.payload) return;
      if (event.type === "ADD_IDEA") {
        setContentIdeas((prev) => [event.payload, ...prev.filter((i) => i.id !== event.payload.id)]);
        showToast({
          type: "info",
          message: `[Realtime] Pengajuan ide baru dari ${event.payload.author}: "${event.payload.title.slice(0, 20)}..."`,
        });
      } else if (event.type === "UPDATE_IDEA") {
        setContentIdeas((prev) =>
          prev.map((i) => (i.id === event.payload.id ? { ...i, ...event.payload } : i))
        );
      } else if (event.type === "DELETE_IDEA") {
        setContentIdeas((prev) => prev.filter((i) => i.id !== event.payload.id));
      }
    });

    return () => unsubscribeIdeas();
  }, []);

  // ================= KANBAN ACTIONS =================
  const handleAddCard = async (newCardData) => {
    const fullCard = {
      ...newCardData,
      id: newCardData.id || `card-${Date.now()}`,
      status: newCardData.status || "draft",
      comments: newCardData.comments || [],
      needsRevision: newCardData.needsRevision || false,
      createdAt: new Date().toISOString(),
    };

    setKanbanCards((prev) => [fullCard, ...prev]);

    const result = await insertKanbanCard(fullCard);
    if (result?.success) {
      showToast({
        type: "success",
        message: `Konten "${fullCard.title.slice(0, 25)}..." berhasil dibuat di kolom ${fullCard.status}.`,
      });
    } else {
      showToast({
        type: "info",
        message: `Konten "${fullCard.title.slice(0, 25)}..." tersimpan lokal.`,
      });
    }
  };

  const handleUpdateCard = async (updatedCard) => {
    setKanbanCards((prev) =>
      prev.map((card) => (card.id === updatedCard.id ? updatedCard : card))
    );

    const result = await updateKanbanCardData(updatedCard);
    if (result?.success) {
      showToast({
        type: "success",
        message: `Perubahan materi "${updatedCard.title.slice(0, 25)}..." berhasil disimpan.`,
      });
    } else {
      showToast({
        type: "info",
        message: `Perubahan "${updatedCard.title.slice(0, 25)}..." tersimpan lokal.`,
      });
    }
  };

  const handleMoveCardStatus = async (cardId, newStatus, meta = {}) => {
    const previousCard = kanbanCards.find((c) => c.id === cardId);
    if (!previousCard) return;

    setKanbanCards((prev) =>
      prev.map((card) =>
        card.id === cardId
          ? {
              ...card,
              status: newStatus,
              needsRevision: meta.needsRevision !== undefined ? meta.needsRevision : card.needsRevision,
            }
          : card
      )
    );

    const result = await changeKanbanCardStatus(cardId, newStatus, kanbanCards, meta);
    if (!result?.success) {
      showToast({
        type: "info",
        message: `Status materi diubah ke "${newStatus}" (Tersimpan Lokal).`,
      });
    }
  };

  const handleDeleteCard = async (cardId) => {
    const targetCard = kanbanCards.find((c) => c.id === cardId);
    if (!targetCard) return;

    setKanbanCards((prev) => prev.filter((c) => c.id !== cardId));

    showToast({
      type: "undo",
      message: `Kartu "${targetCard.title.slice(0, 25)}..." telah dihapus.`,
      action: {
        label: "Batalkan",
        onClick: () => {
          setKanbanCards((prev) => [targetCard, ...prev]);
          insertKanbanCard(targetCard);
          showToast({
            type: "success",
            message: `Penghapusan kartu "${targetCard.title.slice(0, 25)}..." berhasil dibatalkan.`,
          });
        },
      },
    });

    await deleteKanbanCardById(cardId);
  };

  const handleResetCards = async () => {
    const initialCards = resetStoredKanbanCards();
    setKanbanCards(initialCards);
    await resetAllKanbanCards();
    showToast({
      type: "success",
      message: "Seluruh data papan Kanban berhasil di-reset ke data awal resmi.",
    });
  };

  // ================= CONTENT IDEAS ACTIONS =================
  const handleAddIdea = (newIdea) => {
    setContentIdeas((prev) => [newIdea, ...prev]);
    broadcastIdeasChange("ADD_IDEA", newIdea);
    saveIdeaToNeon(newIdea);
  };

  const handleApproveIdea = (ideaId) => {
    const reviewerName = currentUser?.name || "Reviewer";
    const reviewedAt = new Date().toISOString();

    let updatedIdeaObj = null;

    setContentIdeas((prev) =>
      prev.map((item) => {
        if (item.id === ideaId) {
          updatedIdeaObj = {
            ...item,
            status: "approved",
            adminNote: "",
            reviewedAt,
            reviewedBy: reviewerName,
          };
          return updatedIdeaObj;
        }
        return item;
      })
    );

    if (updatedIdeaObj) {
      broadcastIdeasChange("UPDATE_IDEA", updatedIdeaObj);
      saveIdeaToNeon(updatedIdeaObj);
    }

    showToast({
      type: "success",
      message: "Ide konten berhasil disetujui!",
    });
  };

  const handleRejectIdea = (ideaId, adminNote = "") => {
    const reviewerName = currentUser?.name || "Reviewer";
    const reviewedAt = new Date().toISOString();

    let updatedIdeaObj = null;

    setContentIdeas((prev) =>
      prev.map((item) => {
        if (item.id === ideaId) {
          updatedIdeaObj = {
            ...item,
            status: "rejected",
            adminNote: adminNote || "Belum sesuai dengan fokus konten saat ini.",
            reviewedAt,
            reviewedBy: reviewerName,
          };
          return updatedIdeaObj;
        }
        return item;
      })
    );

    if (updatedIdeaObj) {
      broadcastIdeasChange("UPDATE_IDEA", updatedIdeaObj);
      saveIdeaToNeon(updatedIdeaObj);
    }
  };

  const handleDeleteIdea = (ideaId) => {
    setContentIdeas((prev) => prev.filter((i) => i.id !== ideaId));
    broadcastIdeasChange("DELETE_IDEA", { id: ideaId });
    deleteIdeaFromNeon(ideaId);
  };

  const handleConvertIdeaToDraft = (idea) => {
    const newCard = {
      id: `card-${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: idea.title,
      pillar: idea.pillar || "Edukasi",
      platform: idea.platform || "Instagram",
      status: "draft",
      scheduledDate: new Date().toISOString().split("T")[0],
      scheduledTime: "12:00",
      assignee: idea.author || currentUser?.name || "Tim Kreatif",
      priority: "Medium",
      designUrl: "",
      notes: `Konsep Ide (${idea.author}): "${idea.description}"`,
      tags: [idea.pillar, idea.platform],
      comments: [],
      needsRevision: false,
    };

    handleAddCard(newCard);
    setActiveTab("content-planner");
    showToast({
      type: "success",
      message: `Ide "${idea.title.slice(0, 24)}..." berhasil masuk ke kolom Draft Kanban!`,
    });
  };

  // Logout Handler
  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    showToast({
      type: "info",
      message: "Anda telah berhasil logout.",
    });
  };

  const openNewContentModal = (status = "draft", prefillData = null) => {
    setEditingCard(prefillData ? { ...prefillData, status } : null);
    setDefaultModalStatus(status);
    setIsModalOpen(true);
  };

  const openEditContentModal = (card) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  // Count pending ideas
  const pendingIdeasCount = contentIdeas.filter((i) => i.status === "pending").length;

  // Title mapping for TopHeader
  const currentNav = navItems.find((item) => item.id === activeTab) || navItems[0];

  const getSubtitle = () => {
    switch (activeTab) {
      case "dashboard":
        return `Pusat ringkasan & kendali sosial media Computing ID (${currentUser?.role === "atasan" ? "Mode Reviewer" : "Mode Anggota"})`;
      case "brand-guidelines":
        return "3 Karakter Utama (Kompeten, Terpercaya, Membumi) & Tone of Voice Boleh vs Hindari";
      case "content-pillars":
        return "Distribusi 5 pilar konten, target format, dan bank ide hook";
      case "content-ideas":
        return currentUser?.role === "atasan"
          ? "Konfirmasi & Review Ide Konten: Berikan persetujuan (ACC) atau catatan penyesuaian usulan ide tim"
          : "Pengajuan Ide Konten: Usulkan judul dan topik baru untuk ditinjau oleh Reviewer";
      case "design-ref":
        return "Palet warna resmi (#010F22, #082466, #0A4BA8, #1571DC, #82C8F9, #DAF0FF), font & aturan logo";
      case "competitors":
        return "Benchmark kompetitor IT di Indonesia, kekuatan, kelemahan, dan celah pasar";
      case "mascot-studio":
        return "Galeri 16 aset varian pose 3D resmi CompBot (PNG Transparan High-Res) siap unduh";
      case "content-planner":
        return currentUser?.role === "atasan"
          ? "Kanban Reviewer: Approval draft, ubah status ke Siap Post secara realtime tanpa reload"
          : "Kanban Anggota: Input draft ide konten & pantau status approval secara realtime";
      case "posting-schedule":
        return "Rekomendasi slot hari & jam terbaik peak engagement (WIB)";
      default:
        return "";
    }
  };

  // IF NOT LOGGED IN -> RENDER LOGIN / REGISTER PAGE
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#010F22] text-slate-100 flex flex-col selection:bg-[#1571DC] selection:text-white">
        <Toast toast={toast} onClose={() => setToast(null)} />
        <LoginPage
          onLoginSuccess={(user) => setCurrentUser(user)}
          onShowToast={showToast}
        />
      </div>
    );
  }

  // IF LOGGED IN -> RENDER BRAND HUB APPLICATION
  return (
    <div className="min-h-screen bg-[#010F22] text-slate-100 flex flex-col selection:bg-[#1571DC] selection:text-white relative overflow-x-hidden">
      {/* Background Animated Cyber Ambient Lights across entire app */}
      <div className="fixed top-1/4 -left-20 w-[550px] h-[550px] bg-[#1571DC]/12 rounded-full blur-[140px] pointer-events-none -z-10 animate-pulse"></div>
      <div className="fixed -bottom-20 -right-20 w-[600px] h-[600px] bg-[#082466]/50 rounded-full blur-[150px] pointer-events-none -z-10"></div>
      <div className="fixed top-10 right-1/3 w-[400px] h-[400px] bg-[#82C8F9]/8 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Content Modal */}
      <ContentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={editingCard ? handleUpdateCard : handleAddCard}
        editingCard={editingCard}
        defaultStatus={defaultModalStatus}
        currentUser={currentUser}
      />

      {/* User Profile Edit Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser}
        onProfileUpdated={(updatedUser) => {
          setCurrentUser(updatedUser);
        }}
        onShowToast={showToast}
      />

      <div className="flex-1 flex w-full">
        {/* Desktop Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          kanbanCount={kanbanCards.length}
          pendingIdeasCount={pendingIdeasCount}
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-10">
          {/* Mobile Navigation Header & Drawer */}
          <MobileNav
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            kanbanCount={kanbanCards.length}
            pendingIdeasCount={pendingIdeasCount}
            currentUser={currentUser}
            onLogout={handleLogout}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
          />

          {/* Desktop Top Header */}
          <TopHeader
            activeTitle={currentNav.label}
            subtitle={getSubtitle()}
            onOpenNewContentModal={() => openNewContentModal("draft")}
            currentUser={currentUser}
            onLogout={handleLogout}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
            realtimeMode={realtimeMode}
          />

          {/* Page Content Container */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="w-full"
              >
                {activeTab === "dashboard" && (
                  <Dashboard
                    setActiveTab={setActiveTab}
                    kanbanCards={kanbanCards}
                    onOpenNewContentModal={() => openNewContentModal("draft")}
                    currentUser={currentUser}
                    onOpenProfileModal={() => setIsProfileModalOpen(true)}
                    onShowToast={showToast}
                  />
                )}

                {activeTab === "brand-guidelines" && (
                  <BrandGuidelines onShowToast={showToast} currentUser={currentUser} />
                )}

                {activeTab === "content-pillars" && (
                  <ContentPillars
                    onShowToast={showToast}
                    onAddCard={handleAddCard}
                    setActiveTab={setActiveTab}
                    onOpenNewContentModal={(status, prefill) => openNewContentModal(status || "draft", prefill)}
                    currentUser={currentUser}
                  />
                )}

                {activeTab === "content-ideas" && (
                  <ContentIdeas
                    ideas={contentIdeas}
                    onAddIdea={handleAddIdea}
                    onApproveIdea={handleApproveIdea}
                    onRejectIdea={handleRejectIdea}
                    onDeleteIdea={handleDeleteIdea}
                    onConvertToDraft={handleConvertIdeaToDraft}
                    currentUser={currentUser}
                    onShowToast={showToast}
                    setActiveTab={setActiveTab}
                  />
                )}

                {activeTab === "design-ref" && (
                  <DesignRef onShowToast={showToast} currentUser={currentUser} />
                )}

                {activeTab === "competitors" && (
                  <Competitors onShowToast={showToast} currentUser={currentUser} />
                )}

                {activeTab === "mascot-studio" && (
                  <MascotStudio onShowToast={showToast} currentUser={currentUser} />
                )}

                {activeTab === "content-planner" && (
                  <ContentPlanner
                    cards={kanbanCards}
                    onAddCard={handleAddCard}
                    onUpdateCard={handleUpdateCard}
                    onDeleteCard={handleDeleteCard}
                    onMoveCardStatus={handleMoveCardStatus}
                    onOpenModal={openNewContentModal}
                    onEditCard={openEditContentModal}
                    onShowToast={showToast}
                    currentUser={currentUser}
                    realtimeMode={realtimeMode}
                  />
                )}

                {activeTab === "posting-schedule" && (
                  <PostingSchedule
                    onShowToast={showToast}
                    currentUser={currentUser}
                    onOpenNewContentModal={(status, prefill) => openNewContentModal(status || "draft", prefill)}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
