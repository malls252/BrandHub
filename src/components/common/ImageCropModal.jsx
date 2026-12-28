import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  FiX,
  FiCheck,
  FiZoomIn,
  FiZoomOut,
  FiRotateCw,
  FiMove,
  FiCrop,
  FiRefreshCw,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

const VIEWPORT_SIZE = 280; // Ukuran area crop interaktif di layar (px)
const OUTPUT_SIZE = 360; // Ukuran resolusi output canvas final (360x360 px)

export default function ImageCropModal({
  isOpen,
  imageSrc,
  fileName = "avatar.jpg",
  onClose,
  onCropComplete,
}) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropShape, setCropShape] = useState("circle"); // "circle" | "square"
  const [imageLoaded, setImageLoaded] = useState(false);
  const [naturalDimensions, setNaturalDimensions] = useState({ width: 0, height: 0 });

  const imageRef = useRef(null);
  const containerRef = useRef(null);

  // Inisialisasi posisi & rotasi saat gambar baru dimuat
  useEffect(() => {
    if (isOpen && imageSrc) {
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setPosition({ x: 0, y: 0 });
      setImageLoaded(false);
    }
  }, [isOpen, imageSrc]);

  // Handler saat gambar selesai dimuat
  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    setNaturalDimensions({ width: naturalWidth, height: naturalHeight });
    setImageLoaded(true);
    setPosition({ x: 0, y: 0 });
  };

  // Hitung baseScale agar gambar setidaknya menutupi area crop (cover fit)
  const isRotated90or270 = rotation % 180 !== 0;
  const effectiveWidth = isRotated90or270 ? naturalDimensions.height : naturalDimensions.width;
  const effectiveHeight = isRotated90or270 ? naturalDimensions.width : naturalDimensions.height;
  
  const baseScale = effectiveWidth && effectiveHeight
    ? Math.max(VIEWPORT_SIZE / effectiveWidth, VIEWPORT_SIZE / effectiveHeight)
    : 1;

  // Hitung batas pan maksimum (agar tidak keluar terlalu jauh dari crop area)
  const maxPanX = Math.max(0, (effectiveWidth * baseScale * zoom - VIEWPORT_SIZE) / 2 + 50);
  const maxPanY = Math.max(0, (effectiveHeight * baseScale * zoom - VIEWPORT_SIZE) / 2 + 50);

  // Batasi perpindahan agar tetap nyaman
  const clampPosition = useCallback((pos) => {
    return {
      x: Math.min(Math.max(pos.x, -maxPanX), maxPanX),
      y: Math.min(Math.max(pos.y, -maxPanY), maxPanY),
    };
  }, [maxPanX, maxPanY]);

  // Mouse Handlers untuk Drag / Pan
  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const newPos = {
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    };
    setPosition(clampPosition(newPos));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Handlers untuk Perangkat Mobile (Smartphone / Tablet)
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const newPos = {
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    };
    setPosition(clampPosition(newPos));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Wheel Zoom Handler
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.min(Math.max(Number((prev + delta).toFixed(2)), 1), 3));
  };

  // Rotasi 90 derajat searah jarum jam
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
    setPosition({ x: 0, y: 0 }); // reset pan saat rotasi
  };

  // Flip Horizontal
  const handleFlip = () => {
    setFlipH((prev) => !prev);
  };

  // Reset Posisi & Zoom
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setPosition({ x: 0, y: 0 });
  };

  // Ekspor Canvas & Selesaikan Pemotongan Foto
  const handleConfirmCrop = () => {
    if (!imageRef.current) return;

    const img = imageRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    // Bersihkan canvas
    ctx.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    // Rasio skala dari viewport preview ke output canvas
    const scaleRatio = OUTPUT_SIZE / VIEWPORT_SIZE;

    // Geser titik pusat canvas ke tengah
    ctx.save();
    ctx.translate(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2);

    // Terapkan translasi pan (posisi drag)
    ctx.translate(position.x * scaleRatio, position.y * scaleRatio);

    // Terapkan rotasi
    ctx.rotate((rotation * Math.PI) / 180);

    // Terapkan flip horizontal jika aktif
    ctx.scale(flipH ? -1 : 1, 1);

    // Hitung dimensi render gambar pada canvas
    const drawWidth = naturalDimensions.width * baseScale * zoom * scaleRatio;
    const drawHeight = naturalDimensions.height * baseScale * zoom * scaleRatio;

    // Gambar di tengah canvas
    ctx.drawImage(
      img,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );

    ctx.restore();

    // Kompresi ke format JPEG berkualitas tinggi
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    
    if (onCropComplete) {
      onCropComplete({
        dataUrl,
        name: fileName,
      });
    }

    if (onClose) {
      onClose();
    }
  };

  if (!isOpen || !imageSrc) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-gradient-to-b from-[#082466]/95 via-[#010F22]/98 to-[#010F22] border border-[#0A4BA8] rounded-2xl shadow-2xl overflow-hidden backdrop-blur-2xl z-10 my-4 text-left flex flex-col"
        >
          {/* Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-60 h-60 bg-[#1571DC]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="relative px-5 py-4 border-b border-[#0A4BA8] flex items-center justify-between bg-[#010F22]/90">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#082466] border border-[#0A4BA8] flex items-center justify-center text-[#82C8F9]">
                <FiCrop className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Sesuaikan & Potong Foto Profil
                </h3>
                <p className="text-[11px] text-slate-300">
                  Geser dan atur posisi foto sebelum disimpan
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Tutup"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 space-y-4">
            {/* Interactive Viewport Area */}
            <div className="flex justify-center items-center">
              <div
                ref={containerRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onWheel={handleWheel}
                style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
                className={`relative rounded-2xl bg-[#010F22] border-2 border-[#1571DC]/60 overflow-hidden select-none touch-none shadow-2xl ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                {/* Hidden image element for measurements and canvas drawing */}
                <img
                  ref={imageRef}
                  src={imageSrc}
                  alt="Crop Source"
                  onLoad={handleImageLoad}
                  className="hidden"
                />

                {/* Rendered Image in Viewport */}
                {imageLoaded && (
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      width: naturalDimensions.width * baseScale,
                      height: naturalDimensions.height * baseScale,
                      transform: `translate(-50%, -50%) translate(${position.x}px, ${position.y}px) rotate(${rotation}deg) scale(${flipH ? -zoom : zoom}, ${zoom})`,
                      transformOrigin: "center center",
                      transition: isDragging ? "none" : "transform 0.08s ease-out",
                    }}
                    className="pointer-events-none"
                  >
                    <img
                      src={imageSrc}
                      alt="Crop Preview"
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none select-none"
                    />
                  </div>
                )}

                {/* Mask Overlay (Darkened outer area with clear circular or square hole) */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div
                    style={{
                      width: VIEWPORT_SIZE - 16,
                      height: VIEWPORT_SIZE - 16,
                    }}
                    className={`border-2 border-white/60 shadow-[0_0_0_9999px_rgba(1,15,34,0.65)] ${
                      cropShape === "circle" ? "rounded-full" : "rounded-2xl"
                    }`}
                  >
                    {/* Rule of Thirds Grid Guide */}
                    <div className="w-full h-full grid grid-cols-3 grid-rows-3 opacity-30 pointer-events-none">
                      <div className="border-r border-b border-white/50" />
                      <div className="border-r border-b border-white/50" />
                      <div className="border-b border-white/50" />
                      <div className="border-r border-b border-white/50" />
                      <div className="border-r border-b border-white/50" />
                      <div className="border-b border-white/50" />
                      <div className="border-r border-white/50" />
                      <div className="border-r border-white/50" />
                      <div />
                    </div>
                  </div>
                </div>

                {/* Drag Cue Indicator */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#010F22]/80 border border-[#0A4BA8] text-[10px] font-mono text-[#82C8F9] pointer-events-none flex items-center gap-1">
                  <FiMove className="w-3 h-3" /> sesuaikan
                </div>
              </div>
            </div>

            {/* Controls Bar */}
            <div className="space-y-3 bg-[#010F22]/70 p-3.5 rounded-xl border border-[#0A4BA8]">
              {/* Zoom Slider & Buttons */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1.5 font-medium">
                    <FiZoomIn className="w-3.5 h-3.5 text-[#82C8F9]" /> Perbesar / Zoom:
                  </span>
                  <span className="font-mono text-[11px] text-[#82C8F9] font-semibold">
                    {zoom.toFixed(1)}x
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((prev) => Math.max(1, Number((prev - 0.1).toFixed(2))))}
                    className="p-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-slate-300 hover:text-white border border-[#0A4BA8] transition-colors cursor-pointer"
                    title="Perkecil"
                  >
                    <FiZoomOut className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="flex-1 accent-[#1571DC] cursor-pointer h-1.5 bg-[#082466] rounded-lg appearance-none"
                  />

                  <button
                    type="button"
                    onClick={() => setZoom((prev) => Math.min(3, Number((prev + 0.1).toFixed(2))))}
                    className="p-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-slate-300 hover:text-white border border-[#0A4BA8] transition-colors cursor-pointer"
                    title="Perbesar"
                  >
                    <FiZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons: Rotate, Flip, Shape, Reset */}
              <div className="flex items-center justify-between gap-1.5 pt-1 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRotate}
                    className="px-2.5 py-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-slate-300 hover:text-white border border-[#0A4BA8] text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                    title="Putar 90°"
                  >
                    <FiRotateCw className="w-3.5 h-3.5 text-[#82C8F9]" />
                    <span>Putar</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFlip}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                      flipH
                        ? "bg-[#1571DC] text-white border-[#82C8F9]"
                        : "bg-[#082466] hover:bg-[#1571DC] text-slate-300 hover:text-white border-[#0A4BA8]"
                    }`}
                    title="Balikkan Horizontal"
                  >
                    <FiRefreshCw className="w-3.5 h-3.5" />
                    <span>Cermin</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCropShape((prev) => (prev === "circle" ? "square" : "circle"))}
                    className="px-2.5 py-1.5 rounded-lg bg-[#082466] hover:bg-[#1571DC] text-slate-300 hover:text-white border border-[#0A4BA8] text-xs font-medium transition-colors cursor-pointer"
                    title="Ganti Bentuk Mask"
                  >
                    {cropShape === "circle" ? "Bulat" : "Kotak"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1.5 rounded-lg bg-[#010F22] hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-[#0A4BA8] text-xs font-medium transition-colors cursor-pointer"
                  title="Kembalikan ke Posisi Awal"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-4 border-t border-[#0A4BA8] flex items-center justify-between bg-[#010F22]/90">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleConfirmCrop}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1571DC] to-[#0A4BA8] hover:from-[#1571DC] hover:to-[#1571DC] text-white text-xs font-bold shadow-lg shadow-[#1571DC]/25 transition-all flex items-center gap-2 border border-[#82C8F9]/40 cursor-pointer"
            >
              <FiCheck className="w-4 h-4" />
              <span>Gunakan Hasil Crop</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
