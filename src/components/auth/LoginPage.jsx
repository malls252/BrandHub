import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import {
  FiShield,
  FiCheckCircle,
  FiAlertCircle,
  FiKey,
  FiX,
} from "react-icons/fi";
import {
  loginWithGoogleUser,
  syncUsersFromNeon,
} from "../../utils/authStorage";
import {
  getStoredGoogleClientId,
  parseGoogleJwt,
  loadGoogleScript,
} from "../../utils/googleAuth";
import { syncRegistrationCodeFromNeon } from "../../utils/registrationCodeStorage";

// Tips interaktif yang dapat diklik pada maskot
const MASCOT_TIPS = [
  "Tips: MikroTik Netwatch sangat optimal untuk failover link dual-ISP otomatis!",
  "Tips: Proxmox VE mendukung clustering HA dan live migration tanpa downtime.",
  "Tips: Web Server LiteSpeed Enterprise mampu memangkas TTFB hingga 60% dibanding Nginx standar.",
  "Tips: Selalu amankan port SSH server Linux dan gunakan autentikasi Public Key.",
  "Tips: Jadwal posting terbaik Instagram adalah pukul 12:00 dan 19:00 WIB!",
];

export default function LoginPage({ onLoginSuccess, onShowToast }) {
  const shouldReduceMotion = useReducedMotion();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [mascotTipIndex, setMascotTipIndex] = useState(0);
  const [isMascotClicked, setIsMascotClicked] = useState(false);

  // Cyber Laser Beam Trail Particle System Ref
  const canvasRef = useRef(null);
  const laserPointsRef = useRef([]);
  const laserSparksRef = useRef([]);
  const lastMousePosRef = useRef({ x: -1000, y: -1000, time: 0 });

  // Inisialisasi Cyber Laser Beam Canvas Animation Loop
  useEffect(() => {
    if (shouldReduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Main Render Loop for Cyber Laser
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const now = Date.now();
      const points = laserPointsRef.current;

      // Hapus titik laser yang berumur lebih dari 280ms
      while (points.length > 0 && now - points[0].time > 280) {
        points.shift();
      }

      // 1. Gambar Garis Sinar Laser Bersambung (Continuous Cyber Laser Ribbon)
      if (points.length >= 2) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // PASS 1: Laser Outer Neon Aura (Pendaran Neon Biru)
        for (let i = 0; i < points.length - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          const progress = (i + 1) / points.length; // 0 di ekor, 1 di kepala
          const ageRatio = Math.max(0, 1 - (now - p2.time) / 280);
          const alpha = ageRatio * progress;

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(21, 113, 220, ${alpha * 0.75})`;
          ctx.lineWidth = progress * 10 + 1.5;
          ctx.shadowBlur = 18;
          ctx.shadowColor = "#82C8F9";
          ctx.stroke();
        }

        // PASS 2: Laser Electric Cyan Beam (Sinar Cyan Tajam)
        for (let i = 0; i < points.length - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          const progress = (i + 1) / points.length;
          const ageRatio = Math.max(0, 1 - (now - p2.time) / 280);
          const alpha = ageRatio * progress;

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(130, 200, 249, ${alpha * 0.95})`;
          ctx.lineWidth = progress * 4.5 + 0.8;
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#DAF0FF";
          ctx.stroke();
        }

        // PASS 3: Laser White-Hot Plasma Core (Inti Laser Putih Murni)
        for (let i = 0; i < points.length - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          const progress = (i + 1) / points.length;
          const ageRatio = Math.max(0, 1 - (now - p2.time) / 280);
          const alpha = ageRatio * progress;

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(alpha * 1.3, 1)})`;
          ctx.lineWidth = progress * 2 + 0.5;
          ctx.stroke();
        }

        // 2. Laser Emitter Spark & Flare Cross di Ujung Kursor
        const head = points[points.length - 1];
        if (head) {
          // Lingkaran Inti Laser
          ctx.beginPath();
          ctx.arc(head.x, head.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowBlur = 16;
          ctx.shadowColor = "#82C8F9";
          ctx.fill();

          // Laser Flare Cross (+ shape laser beam spark)
          const flareSize = 10;
          ctx.strokeStyle = "rgba(218, 240, 255, 0.85)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(head.x - flareSize, head.y);
          ctx.lineTo(head.x + flareSize, head.y);
          ctx.moveTo(head.x, head.y - flareSize);
          ctx.lineTo(head.x, head.y + flareSize);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 3. Draw & Update Laser Micro-Sparks (Percikan Energi Laser)
      const sparks = laserSparksRef.current;
      for (let j = sparks.length - 1; j >= 0; j--) {
        const sp = sparks[j];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= sp.decay;
        sp.length *= 0.96;

        if (sp.alpha <= 0) {
          sparks.splice(j, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 2.5, sp.y - sp.vy * 2.5);
        ctx.strokeStyle = `rgba(130, 200, 249, ${sp.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 6;
        ctx.shadowColor = "#82C8F9";
        ctx.stroke();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [shouldReduceMotion]);

  // Handler Gerakan Mouse untuk Merekam Sinar Laser
  const handleMouseMove = (e) => {
    if (shouldReduceMotion) return;

    const now = Date.now();
    const prev = lastMousePosRef.current;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Tambahkan titik lintasan laser
    laserPointsRef.current.push({
      x: e.clientX,
      y: e.clientY,
      time: now,
    });

    // Batasi maksimum titik lintasan agar ultra responsif
    if (laserPointsRef.current.length > 35) {
      laserPointsRef.current.shift();
    }

    // Jika mouse bergerak cepat, lahirkan percikan energi laser mikro
    if (dist > 15) {
      for (let i = 0; i < 2; i++) {
        const sparkAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.6;
        const sparkSpeed = Math.random() * 3.5 + 1;
        laserSparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(sparkAngle) * sparkSpeed,
          vy: Math.sin(sparkAngle) * sparkSpeed,
          alpha: 1,
          decay: 0.06 + Math.random() * 0.04,
          length: Math.random() * 6 + 3,
        });
      }

      if (laserSparksRef.current.length > 40) {
        laserSparksRef.current.shift();
      }
    }

    lastMousePosRef.current = { x: e.clientX, y: e.clientY, time: now };
  };

  const googleBtnContainerRef = useRef(null);

  // Sinkronisasi data user dan kode pendaftaran dari Neon PostgreSQL saat pertama kali load
  useEffect(() => {
    syncUsersFromNeon().catch((e) => console.warn("Neon user sync error:", e));
    syncRegistrationCodeFromNeon().catch((e) => console.warn("Neon code sync error:", e));
  }, []);

  // Google OAuth state (dari .env atau storage)
  const googleClientId = getStoredGoogleClientId();

  // Google Registration with Access Code Modal state
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [googleRegCode, setGoogleRegCode] = useState("");
  const [googleCodeError, setGoogleCodeError] = useState("");

  // Dynamic Mascot Dialogue based on state
  const getMascotDialogue = () => {
    if (pendingGoogleUser) {
      return "Pastikan kode akses tim Anda valid dalam batas 1x24 jam dari Reviewer Utama ya!";
    }
    if (isMascotClicked) {
      return MASCOT_TIPS[mascotTipIndex];
    }
    return "Halo rekan tim! Masuk menggunakan akun Google untuk mengelola naskah dan alur kerja konten infrastruktur IT.";
  };

  // Handle Mascot Click for fun interaction
  const handleMascotClick = () => {
    setIsMascotClicked(true);
    setMascotTipIndex((prev) => (prev + 1) % MASCOT_TIPS.length);
  };

  // Initialize Google Identity Services if Client ID exists
  useEffect(() => {
    if (!googleClientId) return;

    let isMounted = true;
    loadGoogleScript().then((loaded) => {
      if (loaded && window.google?.accounts?.id && isMounted) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: async (response) => {
              if (response?.credential) {
                setIsGoogleLoading(true);
                try {
                  const profile = parseGoogleJwt(response.credential);
                  if (profile && profile.email) {
                    const res = await loginWithGoogleUser({
                      email: profile.email,
                      name: profile.name || profile.email.split("@")[0],
                      picture: profile.picture || "",
                      sub: profile.sub || "",
                    });

                    if (res?.isNewGoogleUser) {
                      setPendingGoogleUser(profile);
                      setGoogleRegCode("");
                      setGoogleCodeError("");
                      return;
                    }

                    if (res?.success && res?.user) {
                      onShowToast?.({
                        type: "success",
                        message: `Google Sign-In: Selamat bertugas, ${res.user.name}.`,
                      });
                      onLoginSuccess(res.user);
                    } else {
                      onShowToast?.({
                        type: "error",
                        message: res?.message || "Gagal memproses otorisasi akun Google.",
                      });
                    }
                  }
                } catch (err) {
                  console.error("Google login processing error:", err);
                  onShowToast?.({
                    type: "error",
                    message: "Terjadi kesalahan saat memproses sesi Google.",
                  });
                } finally {
                  if (isMounted) setIsGoogleLoading(false);
                }
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          // Render Google GIS Button resmi pada container tersembunyi
          if (googleBtnContainerRef.current) {
            googleBtnContainerRef.current.innerHTML = "";
            window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
              theme: "outline",
              size: "large",
              type: "standard",
              shape: "rectangular",
              text: "continue_with",
              logo_alignment: "left",
              width: 320,
            });
          }
        } catch (e) {
          console.warn("Gagal inisialisasi Google GIS:", e);
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [googleClientId, onLoginSuccess, onShowToast]);

  // Handle Google Custom Button Click Trigger
  const handleGoogleSignInClick = () => {
    if (!googleClientId) {
      onShowToast?.({
        type: "info",
        message: "Silakan isi VITE_GOOGLE_CLIENT_ID pada file .env untuk mengaktifkan login Google.",
      });
      return;
    }

    if (window.google?.accounts?.id) {
      try {
        const renderedBtn = googleBtnContainerRef.current?.querySelector('div[role="button"]');
        if (renderedBtn) {
          renderedBtn.click();
          return;
        }

        window.google.accounts.id.prompt();
      } catch (e) {
        window.google.accounts.id.prompt();
      }
    } else {
      onShowToast?.({
        type: "info",
        message: "Sedang memuat layanan Google Identity Services...",
      });
    }
  };

  // Handle Google Registration Code Submission (Akun Google Baru)
  const handlePendingGoogleSubmit = async (e) => {
    e.preventDefault();
    if (!googleRegCode.trim()) {
      setGoogleCodeError("Kode Akses Tim wajib diisi.");
      return;
    }

    setIsGoogleLoading(true);
    setGoogleCodeError("");
    try {
      const res = await loginWithGoogleUser({
        email: pendingGoogleUser.email,
        name: pendingGoogleUser.name || pendingGoogleUser.email.split("@")[0],
        picture: pendingGoogleUser.picture || "",
        sub: pendingGoogleUser.sub || "",
        registrationCode: googleRegCode.trim(),
      });

      if (res?.success && res?.user) {
        onShowToast?.({
          type: "success",
          message: `Registrasi Google berhasil! Selamat datang di tim, ${res.user.name}.`,
        });
        setPendingGoogleUser(null);
        onLoginSuccess(res.user);
      } else {
        setGoogleCodeError(res?.message || "Kode akses tidak valid atau telah kedaluwarsa.");
      }
    } catch (err) {
      console.error("Error validasi kode akses Google:", err);
      setGoogleCodeError("Terjadi kendala saat memverifikasi kode pendaftaran.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen w-full bg-[#010F22] flex flex-col justify-start lg:justify-center items-center py-6 sm:py-10 px-4 sm:px-6 selection:bg-[#1571DC] selection:text-white overflow-y-auto relative overflow-x-hidden"
    >
      {/* Interactive Shooting Star Canvas Layer (Garis Cahaya Bintang Jatuh & Debu Meteor) */}
      {!shouldReduceMotion && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-0 w-full h-full"
        />
      )}

      {/* 3D Perspective Cyber Grid Room Background Image Layer with Heavy Cinematic Blur */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src="/login-bg-grid.png"
          alt="3D Perspective Wireframe Background"
          className="w-full h-full object-cover object-center opacity-45 contrast-105 brightness-105 blur-[7px] scale-110"
        />
        {/* Soft Cyber Blue Tint & Ambient Depth Vignette */}
        <div className="absolute inset-0 bg-[#082466]/35 mix-blend-color" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#010F22]/90 via-[#010F22]/40 to-[#010F22]/90" />
      </div>

      {/* Background Animated Cyber Ambient Lights */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-[#1571DC]/25 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse"></div>
      <div className="absolute -bottom-20 -right-20 w-[550px] h-[550px] bg-[#082466]/80 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="absolute top-10 right-1/4 w-80 h-80 bg-[#82C8F9]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto relative z-10">
        {/* Left Column: Brand Information & Highly Interactive Animated Mascot */}
        <motion.div
          initial={{ opacity: 0, x: shouldReduceMotion ? 0 : -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="lg:col-span-5 space-y-5 text-left"
        >
          {/* Brand Header */}
          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 1 }}
              className="h-12 px-2.5 rounded-xl bg-white border border-[#1571DC] flex items-center justify-center shadow-lg shadow-[#1571DC]/20 cursor-pointer"
            >
              <img
                src="/logo.png"
                alt="Computing ID Logo"
                className="h-8 w-auto object-contain"
              />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">Computing ID</h2>
                <span className="px-1.5 py-0.5 rounded bg-[#1571DC]/20 border border-[#1571DC]/40 text-[9px] font-mono text-[#82C8F9] font-bold">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">Divisi Social Media Specialist</p>
            </div>
          </div>

          {/* INTERACTIVE 3D MASCOT CARD WITH DYNAMIC GLOW & DIALOGUE */}
          <motion.div
            onClick={handleMascotClick}
            whileHover={{ scale: 1.01 }}
            className="relative p-5 rounded-2xl bg-gradient-to-br from-[#082466] to-[#010F22] border border-[#1571DC]/50 shadow-2xl shadow-[#1571DC]/15 overflow-hidden group cursor-pointer"
          >
            {/* Ambient Radiant Glow Ring */}
            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      scale: [1, 1.25, 1],
                      opacity: [0.35, 0.7, 0.35],
                    }
              }
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-12 -right-12 w-52 h-52 bg-[#1571DC]/35 rounded-full blur-2xl pointer-events-none"
            ></motion.div>

            <div className="flex items-center gap-4 relative z-10">
              {/* Smooth Floating 3D Mascot Image with Bounce on Hover */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : {
                        y: [-7, 7, -7],
                        rotate: [-2, 2, -2],
                      }
                }
                transition={{
                  repeat: Infinity,
                  duration: 3.8,
                  ease: "easeInOut",
                }}
                whileHover={{ scale: 1.1, rotate: 0 }}
                whileTap={{ scale: 0.95 }}
                className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center drop-shadow-[0_12px_24px_rgba(21,113,220,0.5)]"
                title="Klik CompBot untuk melihat tips teknis!"
              >
                <img
                  src="/mascot-login.png"
                  alt="CompBot Mascot Computing ID"
                  className="w-full h-full object-contain filter drop-shadow-xl"
                />
              </motion.div>

              {/* Dynamic Interactive Speech Bubble */}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#010F22] border border-[#1571DC] text-[10px] font-bold text-[#82C8F9]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>CompBot</span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={getMascotDialogue()}
                    initial={{ opacity: 0, y: 5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.98 }}
                    transition={{ duration: 0.25 }}
                    className="p-2.5 rounded-xl bg-[#082466]/80 border border-[#0A4BA8] shadow-inner"
                  >
                    <p className="text-xs text-slate-200 leading-relaxed font-medium">
                      "{getMascotDialogue()}"
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
              Internal Workspace Designer
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Sistem terpusat untuk standardisasi brand, basis ide materi, dan alur peninjauan konten dan design
              infrastruktur IT enterprise.
            </p>
          </div>
        </motion.div>

        {/* Right Column: Authentication Form Card */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          <div className="rounded-2xl bg-gradient-to-b from-[#082466] to-[#010F22] border border-[#0A4BA8] p-6 md:p-8 shadow-2xl space-y-5 backdrop-blur-xl relative">
            <div className="space-y-1.5 text-left">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Masuk ke Brand Hub
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Autentikasi seluruh anggota tim menggunakan Google OAuth. Akun baru akan diminta memasukkan Kode Akses Tim (1x24 Jam).
              </p>
            </div>

            {/* GOOGLE CLOUD OAUTH SIGN-IN SECTION (HANYA 1 TOMBOL RESMI) */}
            <div className="space-y-3">
              {/* Hidden Google GIS programmatic trigger element */}
              <div ref={googleBtnContainerRef} className="hidden" aria-hidden="true"></div>

              {/* 1 Tombol Google Login Utama dengan Ripple & Micro-motion */}
              <motion.button
                type="button"
                whileHover={shouldReduceMotion ? {} : { scale: 1.015, y: -1 }}
                whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
                onClick={handleGoogleSignInClick}
                disabled={isGoogleLoading}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm shadow-lg shadow-white/5 transition-all flex items-center justify-center gap-3 border border-slate-200 cursor-pointer group disabled:opacity-50"
              >
                {/* Official Google 4-Color SVG Icon */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{isGoogleLoading ? "Memproses Autentikasi Google..." : "Masuk dengan Google"}</span>
              </motion.button>
            </div>

            <div className="pt-2 border-t border-[#0A4BA8]/70 flex items-center gap-2 text-[11px] text-slate-400">
              <FiShield className="w-3.5 h-3.5 text-[#82C8F9] shrink-0" />
              <span>Akses aman melalui Google OAuth 2.0.</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Modal Otorisasi Kode Akses Tim untuk Akun Google Baru */}
      <AnimatePresence>
        {pendingGoogleUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 15 }}
              className="w-full max-w-md p-6 rounded-2xl bg-[#082466] border border-[#1571DC]/50 shadow-2xl space-y-4 text-left relative"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0A4BA8] border border-[#82C8F9]/40 flex items-center justify-center text-[#82C8F9]">
                    <FiKey className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Kode Akses Pendaftaran Tim</h3>
                    <p className="text-xs text-slate-300">Otorisasi Akun Google Baru</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingGoogleUser(null);
                    setGoogleCodeError("");
                  }}
                  className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#0A4BA8]/50 transition-colors cursor-pointer"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Profil Google preview */}
              <div className="p-3 rounded-xl bg-[#010F22] border border-[#0A4BA8] flex items-center gap-3">
                {pendingGoogleUser.picture ? (
                  <img
                    src={pendingGoogleUser.picture}
                    alt={pendingGoogleUser.name}
                    className="w-10 h-10 rounded-full border border-[#82C8F9] object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#1571DC] text-white font-bold flex items-center justify-center">
                    {pendingGoogleUser.name?.charAt(0) || "G"}
                  </div>
                )}
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-white truncate">{pendingGoogleUser.name}</p>
                  <p className="text-xs text-[#82C8F9] font-mono truncate">{pendingGoogleUser.email}</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Pendaftaran anggota baru dibatasi. Masukkan <strong className="text-white">Kode Akses Tim (1x24 Jam)</strong> yang aktif <strong className="text-[#82C8F9]"></strong> untuk menyelesaikan pendaftaran akun Anda.
              </p>

              {googleCodeError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <FiAlertCircle className="w-4 h-4 shrink-0" />
                  <span>{googleCodeError}</span>
                </div>
              )}

              <form onSubmit={handlePendingGoogleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1 flex items-center gap-1.5">
                    <FiKey className="w-3.5 h-3.5 text-[#82C8F9]" /> Kode Akses Tim
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={googleRegCode}
                    onChange={(e) => setGoogleRegCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: CID-8X2K9M"
                    maxLength={12}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#010F22] border border-[#0A4BA8] text-white font-mono uppercase tracking-wider placeholder:text-slate-500 focus:outline-none focus:border-[#82C8F9] focus:ring-2 focus:ring-[#1571DC]/30 text-sm transition-all"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingGoogleUser(null);
                      setGoogleCodeError("");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-[#010F22] border border-[#0A4BA8] transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isGoogleLoading}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] shadow-lg shadow-[#1571DC]/30 border border-[#82C8F9]/40 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <FiCheckCircle className="w-4 h-4" />
                    <span>{isGoogleLoading ? "Memverifikasi..." : "Verifikasi & Aktifkan"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
