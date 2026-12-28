import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar, { navItems } from "./components/layout/Sidebar";
import MobileNav from "./components/layout/MobileNav";
import TopHeader from "./components/layout/TopHeader";
import Toast from "./components/common/Toast";
import ProfileModal from "./components/common/ProfileModal";
import LoginPage from "./components/auth/LoginPage";

// Pages
import Dashboard from "./components/pages/Dashboard";
import BrandGuidelines from "./components/pages/BrandGuidelines";
import ContentPillars from "./components/pages/ContentPillars";
import DesignRef from "./components/pages/DesignRef";
import Competitors from "./components/pages/Competitors";
import MascotStudio from "./components/pages/MascotStudio";
import PostingSchedule from "./components/pages/PostingSchedule";

// Auth Utils
import { getCurrentUser, logoutUser } from "./utils/authStorage";

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Toast Helper (Durasi Undo 20 Detik)
  const showToast = (toastObj) => {
    setToast(toastObj);
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    const duration = toastObj?.type === "undo" || toastObj?.action ? 20000 : 4500;
    window.toastTimeout = setTimeout(() => {
      setToast(null);
    }, duration);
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

  // Title mapping for TopHeader
  const currentNav = navItems.find((item) => item.id === activeTab) || navItems[0];

  const getSubtitle = () => {
    switch (activeTab) {
      case "dashboard":
        return "Pusat ringkasan & kendali sosial media Computing ID";
      case "brand-guidelines":
        return "3 Karakter Utama (Kompeten, Terpercaya, Membumi) & Tone of Voice Boleh vs Hindari";
      case "content-pillars":
        return "Distribusi 5 pilar konten, target format, dan bank ide hook";
      case "design-ref":
        return "Palet warna resmi (#010F22, #082466, #0A4BA8, #1571DC, #82C8F9, #DAF0FF), font & aturan logo";
      case "competitors":
        return "Benchmark kompetitor IT di Indonesia, kekuatan, kelemahan, dan celah pasar";
      case "mascot-studio":
        return "Galeri 41 aset varian pose 3D resmi CompBot (PNG Transparan High-Res) siap unduh";
      case "posting-schedule":
        return "Rekomendasi slot hari & jam terbaik peak engagement (WIB)";
      default:
        return "";
    }
  };

  // IF NOT LOGGED IN -> RENDER LOGIN PAGE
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
            currentUser={currentUser}
            onLogout={handleLogout}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
          />

          {/* Desktop Top Header */}
          <TopHeader
            activeTitle={currentNav.label}
            subtitle={getSubtitle()}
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
                    currentUser={currentUser}
                  />
                )}

                {activeTab === "brand-guidelines" && (
                  <BrandGuidelines onShowToast={showToast} currentUser={currentUser} />
                )}

                {activeTab === "content-pillars" && (
                  <ContentPillars onShowToast={showToast} />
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

                {activeTab === "posting-schedule" && (
                  <PostingSchedule onShowToast={showToast} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
