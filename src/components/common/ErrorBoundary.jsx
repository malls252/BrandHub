import React from "react";
import { FiAlertTriangle, FiRefreshCw, FiHome } from "react-icons/fi";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetSession = () => {
    try {
      localStorage.removeItem("computing_id_active_session_v1");
    } catch (e) {
      console.warn("Reset session failed:", e);
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#010F22] text-slate-100 flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="fixed top-1/3 left-1/4 w-96 h-96 bg-[#1571DC]/15 rounded-full blur-[140px] pointer-events-none" />
          <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-rose-500/10 rounded-full blur-[140px] pointer-events-none" />

          <div className="relative z-10 max-w-md w-full bg-gradient-to-b from-[#082466]/90 to-[#010F22]/95 border border-rose-500/40 rounded-2xl p-8 shadow-2xl backdrop-blur-2xl space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-950/60 border border-rose-500/50 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-900/30">
              <FiAlertTriangle className="w-7 h-7 animate-pulse" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Terjadi Kendala Memuat Tampilan
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Sistem mendeteksi kendala pada sesi aktif. Anda dapat memuat ulang aplikasi atau menyegarkan sesi Anda.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 rounded-xl bg-[#010F22] border border-[#0A4BA8]/60 text-left text-[11px] font-mono text-rose-300 overflow-x-auto max-h-24">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 border border-[#82C8F9]/40 cursor-pointer shadow-lg shadow-[#1571DC]/20"
              >
                <FiRefreshCw className="w-4 h-4" />
                <span>Muat Ulang Halaman</span>
              </button>

              <button
                onClick={this.handleResetSession}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#010F22] hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-all border border-[#0A4BA8] cursor-pointer flex items-center justify-center gap-2"
              >
                <FiHome className="w-4 h-4" />
                <span>Reset Sesi Login</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
