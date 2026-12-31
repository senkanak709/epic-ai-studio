"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Sparkles,
  Upload,
  Download,
  RotateCcw,
  Shuffle,
  Wand2,
  Scissors,
  Layers,
  Maximize2,
  Type,
  Sliders,
  Save,
  Image as ImageIcon,
  PlaySquare,
  ShoppingBag,
  Share2,
  CheckCircle2,
} from "lucide-react";
import {
  AspectRatio,
  ApiSetupAlert,
  triggerBrowserDownload,
} from "@/lib/studio-types";
import {
  ApiSetupBanner,
  ProgressIndicator,
  StatusToast,
} from "@/components/ApiStatusBanner";
import { saveLocalProject } from "@/lib/local-projects";

export type PhotoToolId =
  | "text-to-image"
  | "ai-photo-edit"
  | "bg-remove"
  | "bg-replace"
  | "image-enhance"
  | "ai-expand"
  | "photo-retouch"
  | "poster-maker"
  | "youtube-thumbnail"
  | "social-media-design"
  | "product-ad";

interface PhotoStudioProps {
  initialTool: PhotoToolId;
  onToolChange?: (tool: PhotoToolId) => void;
  onProjectSaved?: () => void;
}

const PHOTO_TOOLS: Array<{
  id: PhotoToolId;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "text-to-image", label: "Text to Image", icon: <Wand2 className="w-3.5 h-3.5" /> },
  { id: "ai-photo-edit", label: "AI Photo Editing", icon: <Sliders className="w-3.5 h-3.5" /> },
  { id: "bg-remove", label: "Background Removal", icon: <Scissors className="w-3.5 h-3.5" /> },
  { id: "bg-replace", label: "Background Replacement", icon: <Layers className="w-3.5 h-3.5" /> },
  { id: "image-enhance", label: "Image Enhancement", icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: "ai-expand", label: "AI Expand", icon: <Maximize2 className="w-3.5 h-3.5" /> },
  { id: "photo-retouch", label: "Photo Retouch", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { id: "poster-maker", label: "AI Poster Maker", icon: <Type className="w-3.5 h-3.5" /> },
  { id: "youtube-thumbnail", label: "YouTube Thumbnail", icon: <PlaySquare className="w-3.5 h-3.5" /> },
  { id: "social-media-design", label: "Social Media Design", icon: <Share2 className="w-3.5 h-3.5" /> },
  { id: "product-ad", label: "Product Ads", icon: <ShoppingBag className="w-3.5 h-3.5" /> },
];

const BACKDROP_THEMES = [
  { id: "cyber", label: "Cyber Violet", colors: ["#120726", "#5B21B6", "#06B6D4"] },
  { id: "sunset", label: "Neon Sunset", colors: ["#1A0926", "#BE185D", "#F59E0B"] },
  { id: "emerald", label: "Emerald Aura", colors: ["#041A18", "#047857", "#22D3EE"] },
  { id: "obsidian", label: "Obsidian Studio", colors: ["#05060D", "#1E293B", "#3B82F6"] },
];

const SAMPLE_IMAGES = [
  { label: "Product Headphones", src: "/images/sample-product.jpg" },
  { label: "Romantic Portrait", src: "/images/sample-romantic.jpg" },
  { label: "Fantasy Citadel", src: "/images/sample-fantasy.jpg" },
  { label: "Sci-Fi Monolith", src: "/images/hero-cinema.jpg" },
];

export function PhotoStudio({
  initialTool,
  onToolChange,
  onProjectSaved,
}: PhotoStudioProps) {
  const [activeTool, setActiveTool] = useState<PhotoToolId>(initialTool);
  const [sourceImage, setSourceImage] = useState("/images/sample-product.jpg");
  const [customUploadName, setCustomUploadName] = useState<string | null>(null);
  const [aiGeneratedImage, setAiGeneratedImage] = useState<string | null>(null);

  // Permanently visible real-time adjustment parameters
  const [brightness, setBrightness] = useState(104);
  const [contrast, setContrast] = useState(112);
  const [saturation, setSaturation] = useState(118);
  const [warmth, setWarmth] = useState(0); // -40 to 40
  const [clarity, setClarity] = useState(20); // 0 to 100
  const [vignette, setVignette] = useState(35); // 0 to 100
  const [neonGlow, setNeonGlow] = useState(45); // 0 to 100
  const [bgTolerance, setBgTolerance] = useState(48); // 10 to 120
  const [bgFeather, setBgFeather] = useState(24); // 0 to 60
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [backdropTheme, setBackdropTheme] = useState("cyber");
  const [expandZoom, setExpandZoom] = useState(76); // 50 to 100 for AI expand

  // Text / Design composer fields
  const [headline, setHeadline] = useState("HEAR THE FUTURE");
  const [subheadline, setSubheadline] = useState("EPIC STUDIO SERIES • ZERO LIMITS");
  const [badgeText, setBadgeText] = useState("NEW AI DROP");
  const [priceTag, setPriceTag] = useState("₹2,999 • FREE SHIPPING");
  const [accentColor, setAccentColor] = useState("#22D3EE");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [headlineSize, setHeadlineSize] = useState(54);

  // AI Text-to-Image prompt state
  const [prompt, setPrompt] = useState(
    "Futuristic neon temple floating in deep midnight purple clouds, volumetric cyan lightning, 8k cinema photography"
  );
  const [styleChoice, setStyleChoice] = useState("Cinematic");

  const [apiAlert, setApiAlert] = useState<ApiSetupAlert | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" | "info" } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setActiveTool(initialTool);
    setApiAlert(null);
    if (initialTool === "youtube-thumbnail") {
      setAspectRatio("16:9");
      setHeadline("CREATE EPIC AI VIDEOS FREE");
      setSubheadline("ZERO LOGIN • UNLIMITED STUDIO TOOLS");
      setBadgeText("FULL GUIDE 2026");
    } else if (initialTool === "poster-maker") {
      setAspectRatio("9:16");
      setHeadline("NEON HORIZON");
      setSubheadline("ORIGINAL SOUNDTRACK & VISUAL ALBUM");
      setBadgeText("OFFICIAL POSTER");
    } else if (initialTool === "social-media-design") {
      setAspectRatio("1:1");
      setHeadline("DESIGN LIKE A PRO");
      setSubheadline("SWIPE FOR STUDIO PRESETS");
      setBadgeText("INSTAGRAM READY");
    } else if (initialTool === "product-ad") {
      setAspectRatio("1:1");
      setHeadline("PULSE PRO X1");
      setSubheadline("ACTIVE NOISE CANCELLATION • 60H BATTERY");
      setBadgeText("LIMITED LAUNCH");
    } else if (initialTool === "ai-expand") {
      setAspectRatio("16:9");
    }
    onToolChange?.(initialTool);
  }, [initialTool, onToolChange]);

  const showToast = (msg: string, tone: "success" | "error" | "info" = "success") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4000);
  };

  const showTextOverlay =
    activeTool === "poster-maker" ||
    activeTool === "youtube-thumbnail" ||
    activeTool === "social-media-design" ||
    activeTool === "product-ad";

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w =
      aspectRatio === "9:16" ? 720 : aspectRatio === "1:1" ? 900 : 1280;
    const h =
      aspectRatio === "9:16" ? 1280 : aspectRatio === "1:1" ? 900 : 720;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);

    // 1. Draw Studio Backdrop (used for BG Replace, BG Remove transparency checker, or AI Expand)
    const isBgRemove = activeTool === "bg-remove";
    const isBgReplace = activeTool === "bg-replace" || activeTool === "product-ad";

    if (isBgRemove) {
      // Transparency checkerboard
      const tile = 24;
      for (let y = 0; y < h; y += tile) {
        for (let x = 0; x < w; x += tile) {
          ctx.fillStyle =
            ((x / tile + y / tile) & 1) === 0 ? "#10172F" : "#090E20";
          ctx.fillRect(x, y, tile, tile);
        }
      }
    } else if (isBgReplace) {
      const theme =
        BACKDROP_THEMES.find((b) => b.id === backdropTheme) || BACKDROP_THEMES[0];
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, theme.colors[0]);
      bgGrad.addColorStop(0.52, theme.colors[1]);
      bgGrad.addColorStop(1, theme.colors[2]);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Studio spotlight ring
      const spot = ctx.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.45, w * 0.55);
      spot.addColorStop(0, "rgba(255,255,255,0.22)");
      spot.addColorStop(1, "transparent");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = "#060916";
      ctx.fillRect(0, 0, w, h);
    }

    const img = loadedImgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // 2. Compute image placement
    const scaleBase =
      activeTool === "ai-expand" ? expandZoom / 100 : 1;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = w / h;

    let drawW = w * scaleBase;
    let drawH = h * scaleBase;
    if (imgAspect > canvasAspect) {
      drawH = h * scaleBase;
      drawW = drawH * imgAspect;
    } else {
      drawW = w * scaleBase;
      drawH = drawW / imgAspect;
    }

    const dx = (w - drawW) / 2;
    const dy = (h - drawH) / 2;

    // Ambient edge-extended fill for AI Expand mode
    if (activeTool === "ai-expand" && scaleBase < 0.98) {
      ctx.save();
      ctx.filter = `blur(38px) brightness(0.68) saturate(1.3)`;
      ctx.drawImage(img, -40, -40, w + 80, h + 80);
      ctx.restore();
      // Luminous generative border guide
      ctx.strokeStyle = `${accentColor}66`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.strokeRect(dx, dy, drawW, drawH);
      ctx.setLineDash([]);
    }

    // Offscreen buffer for image pixel processing (BG Remove, Clarity, Warmth)
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const offCtx = off.getContext("2d");
    if (!offCtx) return;

    const contrastBoost =
      activeTool === "image-enhance" ? contrast + 16 + clarity * 0.25 : contrast;
    const satBoost =
      activeTool === "image-enhance" ? saturation + 12 : saturation;
    const brightBoost =
      activeTool === "photo-retouch" ? brightness + 6 : brightness;

    offCtx.save();
    offCtx.filter = `brightness(${brightBoost}%) contrast(${contrastBoost}%) saturate(${satBoost}%) sepia(${Math.max(0, warmth) * 0.6}%) hue-rotate(${warmth < 0 ? warmth * 0.4 : 0}deg)`;
    offCtx.drawImage(img, dx, dy, drawW, drawH);
    offCtx.restore();

    // Photo Retouch soft bloom pass
    if (activeTool === "photo-retouch" && clarity > 10) {
      offCtx.save();
      offCtx.globalAlpha = Math.min(0.28, (clarity / 100) * 0.3);
      offCtx.globalCompositeOperation = "screen";
      offCtx.filter = "blur(6px) brightness(110%)";
      offCtx.drawImage(img, dx, dy, drawW, drawH);
      offCtx.restore();
    }

    // Real pixel-level Background Removal (smart border-sampled color distance cutout)
    if (isBgRemove || isBgReplace) {
      const imgData = offCtx.getImageData(0, 0, w, h);
      const data = imgData.data;

      // Sample 4 corners to determine backdrop reference color
      const sampleCoords = [
        [Math.max(0, Math.floor(dx) + 4), Math.max(0, Math.floor(dy) + 4)],
        [Math.min(w - 1, Math.floor(dx + drawW) - 5), Math.max(0, Math.floor(dy) + 4)],
        [Math.max(0, Math.floor(dx) + 4), Math.min(h - 1, Math.floor(dy + drawH) - 5)],
        [Math.min(w - 1, Math.floor(dx + drawW) - 5), Math.min(h - 1, Math.floor(dy + drawH) - 5)],
      ];
      let rRef = 0,
        gRef = 0,
        bRef = 0;
      sampleCoords.forEach(([sx, sy]) => {
        const idx = (sy * w + sx) * 4;
        rRef += data[idx];
        gRef += data[idx + 1];
        bRef += data[idx + 2];
      });
      rRef /= 4;
      gRef /= 4;
      bRef /= 4;

      const tol = bgTolerance * 1.9;
      const softRange = Math.max(8, bgFeather * 2.2);

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] === 0) continue;

          // In BG Replace mode, keep an elliptical subject stage safe while clearing edges
          const nx = (x - w / 2) / (drawW * 0.44);
          const ny = (y - h / 2) / (drawH * 0.46);
          const distFromCenter = Math.sqrt(nx * nx + ny * ny);

          const dr = data[idx] - rRef;
          const dg = data[idx + 1] - gRef;
          const db = data[idx + 2] - bRef;
          const colorDist = Math.sqrt(dr * dr + dg * dg + db * db);

          // Combine border color similarity + radial outer bias for crisp subject preservation
          const effectiveDist =
            distFromCenter > 0.72 ? colorDist * 0.78 : colorDist * 1.15;

          if (effectiveDist < tol) {
            data[idx + 3] = 0;
          } else if (effectiveDist < tol + softRange) {
            const factor = (effectiveDist - tol) / softRange;
            data[idx + 3] = Math.round(data[idx + 3] * factor);
          }
        }
      }
      offCtx.putImageData(imgData, 0, 0);
    }

    // Composite processed image onto main canvas
    ctx.save();
    if (neonGlow > 20 && showTextOverlay) {
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = neonGlow * 0.3;
    }
    ctx.drawImage(off, 0, 0);
    ctx.restore();

    // Studio Vignette
    if (vignette > 0 && !isBgRemove) {
      const vig = ctx.createRadialGradient(
        w / 2,
        h / 2,
        Math.min(w, h) * 0.28,
        w / 2,
        h / 2,
        Math.max(w, h) * 0.72
      );
      vig.addColorStop(0, "transparent");
      vig.addColorStop(1, `rgba(4, 6, 16, ${(vignette / 100) * 0.85})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    // Editorial Graphic Overlay for Poster, YouTube Thumbnail, Social & Product Ads
    if (showTextOverlay) {
      // Dramatic bottom gradient scrim for crisp text legibility
      const scrim = ctx.createLinearGradient(0, h * 0.45, 0, h);
      scrim.addColorStop(0, "transparent");
      scrim.addColorStop(0.55, "rgba(6, 9, 22, 0.72)");
      scrim.addColorStop(1, "rgba(5, 6, 14, 0.94)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, h * 0.45, w, h * 0.55);

      // Neon accent framing bar
      const barGrad = ctx.createLinearGradient(48, 0, w - 48, 0);
      barGrad.addColorStop(0, "#8B5CF6");
      barGrad.addColorStop(0.5, accentColor);
      barGrad.addColorStop(1, "#EC4899");
      ctx.fillStyle = barGrad;
      ctx.fillRect(48, 44, 140, 6);

      // Top Badge pill
      if (badgeText.trim()) {
        ctx.font = "700 20px sans-serif";
        const bw = ctx.measureText(badgeText.toUpperCase()).width + 44;
        ctx.fillStyle = "rgba(139, 92, 246, 0.85)";
        ctx.beginPath();
        ctx.roundRect(48, 66, bw, 44, 22);
        ctx.fill();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(badgeText.toUpperCase(), 70, 95);
      }

      // Main Headline
      ctx.save();
      ctx.font = `800 ${headlineSize}px sans-serif`;
      ctx.fillStyle = textColor;
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 12 + neonGlow * 0.25;
      const maxTextW = w - 96;
      const words = headline.toUpperCase().split(" ");
      const lines: string[] = [];
      let cur = "";
      words.forEach((word) => {
        const test = cur ? `${cur} ${word}` : word;
        if (ctx.measureText(test).width > maxTextW && cur) {
          lines.push(cur);
          cur = word;
        } else {
          cur = test;
        }
      });
      if (cur) lines.push(cur);

      const baseLineY =
        activeTool === "youtube-thumbnail"
          ? h * 0.54
          : h - 145 - (lines.length - 1) * (headlineSize * 1.12);
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, 48, baseLineY + idx * (headlineSize * 1.12));
      });
      ctx.restore();

      // Subheadline
      ctx.font = "600 24px sans-serif";
      ctx.fillStyle = "#CBD5F5";
      ctx.fillText(subheadline, 48, h - 82);

      // Product Price Tag / CTA Pill
      if (activeTool === "product-ad" && priceTag.trim()) {
        ctx.font = "700 22px monospace";
        const pw = ctx.measureText(priceTag).width + 40;
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect(48, h - 62, pw, 42, 12);
        ctx.fill();
        ctx.fillStyle = "#05060D";
        ctx.fillText(priceTag, 68, h - 34);
      } else {
        // Subtle studio watermark strip
        ctx.font = "600 15px monospace";
        ctx.fillStyle = "rgba(196, 181, 253, 0.72)";
        ctx.fillText("MADE WITH EPIC AI STUDIO • FREE", 48, h - 32);
      }
    }
  }, [
    activeTool,
    aspectRatio,
    brightness,
    contrast,
    saturation,
    warmth,
    clarity,
    vignette,
    neonGlow,
    bgTolerance,
    bgFeather,
    expandZoom,
    backdropTheme,
    headline,
    subheadline,
    badgeText,
    priceTag,
    accentColor,
    textColor,
    headlineSize,
    showTextOverlay,
  ]);

  // Load image element whenever sourceImage or aiGeneratedImage updates
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImgRef.current = img;
      renderCanvas();
    };
    img.src = aiGeneratedImage || sourceImage;
  }, [sourceImage, aiGeneratedImage, renderCanvas]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const handleReset = () => {
    setBrightness(104);
    setContrast(112);
    setSaturation(118);
    setWarmth(0);
    setClarity(20);
    setVignette(35);
    setNeonGlow(45);
    setBgTolerance(48);
    setBgFeather(24);
    setExpandZoom(76);
    showToast("Reset darkroom parameters to studio defaults.", "info");
  };

  const handleRandomizeLook = () => {
    const accents = ["#22D3EE", "#A855F7", "#EC4899", "#F59E0B", "#10B981", "#3B82F6"];
    setBrightness(96 + Math.floor(Math.random() * 24));
    setContrast(106 + Math.floor(Math.random() * 34));
    setSaturation(105 + Math.floor(Math.random() * 45));
    setWarmth(-20 + Math.floor(Math.random() * 40));
    setNeonGlow(30 + Math.floor(Math.random() * 65));
    setBackdropTheme(
      BACKDROP_THEMES[Math.floor(Math.random() * BACKDROP_THEMES.length)].id
    );
    setAccentColor(accents[Math.floor(Math.random() * accents.length)]);
    showToast("Randomized color grade & neon lighting look!", "info");
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      triggerBrowserDownload(blob, `epic-ai-studio-${activeTool}.png`);
      showToast("Downloaded crisp high-resolution PNG!", "success");
    }, "image/png");
  };

  const handleGenerateAiImage = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(28);
    setProgressLabel("Generating image via connected AI image provider...");
    try {
      const res = await fetch("/api/ai/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          style: styleChoice,
          aspectRatio,
          operation:
            activeTool === "product-ad"
              ? "product-ad"
              : activeTool === "poster-maker"
                ? "poster"
                : activeTool === "bg-replace"
                  ? "bg-replace"
                  : activeTool === "ai-expand"
                    ? "ai-expand"
                    : "text-to-image",
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "AI image generation failed.", "error");
        }
        return;
      }
      if (data.imageUrl) {
        setAiGeneratedImage(data.imageUrl);
        showToast(`AI image created via ${data.provider}!`, "success");
      }
    } catch {
      showToast("Could not reach AI Image API endpoint.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProject = () => {
    saveLocalProject({
      title: `Photo Studio: ${headline || activeTool}`,
      toolId: activeTool,
      category: "photo",
      style: "Cinematic",
      aspectRatio,
      thumbnailUrl: aiGeneratedImage || sourceImage,
      notes: `Edited with ${activeTool} (${aspectRatio})`,
      state: {
        activeTool,
        headline,
        subheadline,
        badgeText,
        accentColor,
        brightness,
        contrast,
        saturation,
      },
    });
    onProjectSaved?.();
    showToast("Saved Photo Studio design to My Projects!", "success");
  };

  return (
    <div className="space-y-5">
      {/* All 11 AI Photo Studio Tool Pills */}
      <div className="flex flex-wrap gap-2">
        {PHOTO_TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTool(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              activeTool === t.id
                ? "bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 text-white shadow-[0_8px_22px_rgba(168,85,247,0.38)]"
                : "bg-[#0F1633]/85 text-[#B4C3E4] border border-violet-400/20 hover:border-cyan-400/45 hover:text-white"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <ApiSetupBanner alert={apiAlert} onDismiss={() => setApiAlert(null)} />
      <ProgressIndicator active={busy} label={progressLabel} progress={progress} />
      <StatusToast message={toast?.msg || null} tone={toast?.tone} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Interactive Darkroom Canvas */}
        <div className="xl:col-span-7 glass-card rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                {PHOTO_TOOLS.find((t) => t.id === activeTool)?.label} Canvas ({aspectRatio})
              </h3>
              <p className="text-xs text-[#9FB0D4]">
                Live real-time canvas preview • Instant transparent/HD PNG download
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRandomizeLook}
                className="btn-epic-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5 text-fuchsia-400" />
                Randomize
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="btn-epic-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="btn-epic-primary px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export PNG
              </button>
            </div>
          </div>

          <div
            className={`rounded-2xl border border-violet-500/35 overflow-hidden flex items-center justify-center min-h-[340px] p-3 ${
              activeTool === "bg-remove" ? "alpha-checkerboard" : "bg-[#050713]"
            }`}
          >
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[480px] w-auto h-auto rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.75)]"
            />
          </div>

          {/* Sample Assets + Upload Bar */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#A5B4D4]">
                Load Studio Sample or Upload Your Photo
              </span>
              <label className="px-3 py-1.5 rounded-lg bg-violet-600/25 border border-violet-400/45 text-xs font-semibold text-white hover:bg-violet-600/40 cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-cyan-300" />
                <span>{customUploadName || "Upload Photo"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setAiGeneratedImage(null);
                      setSourceImage(URL.createObjectURL(f));
                      setCustomUploadName(f.name);
                    }
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SAMPLE_IMAGES.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => {
                    setAiGeneratedImage(null);
                    setSourceImage(item.src);
                    setCustomUploadName(null);
                  }}
                  className={`rounded-xl overflow-hidden border text-left transition-all ${
                    sourceImage === item.src && !aiGeneratedImage
                      ? "border-cyan-400 ring-2 ring-cyan-400/25"
                      : "border-white/10 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img src={item.src} alt={item.label} className="w-full h-14 object-cover" />
                  <div className="px-2 py-1 text-[10px] font-medium text-white bg-[#080D20] truncate">
                    {item.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Permanently Visible Real-Time Control Dock (10+ Live Controls) */}
        <div className="xl:col-span-5 glass-card rounded-2xl p-5 space-y-5 max-h-[760px] overflow-y-auto">
          {/* Aspect Ratio & Accent */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Live Studio Controls
              </span>
              <button
                type="button"
                onClick={handleSaveProject}
                className="text-xs text-violet-300 hover:text-white inline-flex items-center gap-1 font-medium"
              >
                <Save className="w-3.5 h-3.5" />
                Save Project
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(["16:9", "9:16", "1:1"] as AspectRatio[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspectRatio(r)}
                  className={`py-2 rounded-xl text-xs font-mono font-semibold border transition-colors ${
                    aspectRatio === r
                      ? "bg-cyan-500/25 border-cyan-400/60 text-cyan-100"
                      : "bg-[#080D20] border-white/10 text-[#9FB0D4] hover:text-white"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* AI Prompt / Generative Integration */}
          <div className="rounded-xl bg-[#080D22] border border-violet-400/25 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-fuchsia-400" />
                AI Image Generation / Outpaint API
              </span>
              <select
                value={styleChoice}
                onChange={(e) => setStyleChoice(e.target.value)}
                className="text-[11px] bg-[#050814] border border-white/15 rounded-lg px-2 py-1 text-cyan-200"
              >
                <option>Cinematic</option>
                <option>Fantasy</option>
                <option>Romantic</option>
                <option>3D</option>
                <option>Realistic</option>
                <option>Cartoon</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter prompt for Text-to-Image or AI Background Replacement..."
              className="w-full rounded-lg bg-[#050814] border border-white/15 p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              disabled={busy}
              onClick={handleGenerateAiImage}
              className="w-full btn-epic-primary py-2.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate via Connected AI Image API
            </button>
          </div>

          {/* Conditional Specialized Controls */}
          {(activeTool === "bg-remove" || activeTool === "bg-replace" || activeTool === "product-ad") && (
            <div className="rounded-xl bg-[#080D22] border border-emerald-400/25 p-3.5 space-y-3">
              <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Cutout & Studio Backdrop Controls
              </span>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">BG Cutout Tolerance</span>
                  <span className="font-mono text-cyan-300">{bgTolerance}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  value={bgTolerance}
                  onChange={(e) => setBgTolerance(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Edge Feather</span>
                  <span className="font-mono text-cyan-300">{bgFeather}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={bgFeather}
                  onChange={(e) => setBgFeather(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              {(activeTool === "bg-replace" || activeTool === "product-ad") && (
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {BACKDROP_THEMES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBackdropTheme(b.id)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border flex items-center gap-2 ${
                        backdropTheme === b.id
                          ? "border-cyan-400 bg-violet-600/20 text-white"
                          : "border-white/10 bg-[#050814] text-[#9FB0D4]"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${b.colors[1]}, ${b.colors[2]})`,
                        }}
                      />
                      <span className="truncate">{b.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTool === "ai-expand" && (
            <div className="rounded-xl bg-[#080D22] border border-violet-400/30 p-3.5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#A5B4D4]">Subject Frame Scale (Outpaint Margin)</span>
                <span className="font-mono text-cyan-300">{expandZoom}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={expandZoom}
                onChange={(e) => setExpandZoom(Number(e.target.value))}
                className="w-full epic-slider"
              />
            </div>
          )}

          {showTextOverlay && (
            <div className="rounded-xl bg-[#080D22] border border-fuchsia-400/30 p-3.5 space-y-2.5">
              <span className="text-xs font-semibold text-fuchsia-300 block">
                Design Typography & Campaign Copy
              </span>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Headline text"
                className="w-full rounded-lg bg-[#050814] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={subheadline}
                onChange={(e) => setSubheadline(e.target.value)}
                placeholder="Subtitle / tagline"
                className="w-full rounded-lg bg-[#050814] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder="Top badge label"
                  className="rounded-lg bg-[#050814] border border-white/15 px-3 py-1.5 text-xs text-white"
                />
                {activeTool === "product-ad" ? (
                  <input
                    type="text"
                    value={priceTag}
                    onChange={(e) => setPriceTag(e.target.value)}
                    placeholder="Price / CTA"
                    className="rounded-lg bg-[#050814] border border-white/15 px-3 py-1.5 text-xs text-white"
                  />
                ) : (
                  <div className="flex items-center gap-2 px-2 rounded-lg bg-[#050814] border border-white/15">
                    <span className="text-[11px] text-[#9FB0D4]">Glow</span>
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-7 h-6 bg-transparent cursor-pointer"
                    />
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-7 h-6 bg-transparent cursor-pointer"
                    />
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Headline Size</span>
                  <span className="font-mono text-cyan-300">{headlineSize}px</span>
                </div>
                <input
                  type="range"
                  min={32}
                  max={88}
                  value={headlineSize}
                  onChange={(e) => setHeadlineSize(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            </div>
          )}

          {/* 7 Real-Time Color, Light & Atmosphere Sliders */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Real-Time Color, Clarity & Glow Sliders
            </div>

            {[
              { label: "Brightness", val: brightness, min: 50, max: 160, unit: "%", set: setBrightness },
              { label: "Contrast", val: contrast, min: 50, max: 180, unit: "%", set: setContrast },
              { label: "Saturation", val: saturation, min: 0, max: 200, unit: "%", set: setSaturation },
              { label: "Warmth / Cool Tint", val: warmth, min: -40, max: 40, unit: "°", set: setWarmth },
              { label: "Clarity / Portrait Glow", val: clarity, min: 0, max: 100, unit: "%", set: setClarity },
              { label: "Studio Vignette", val: vignette, min: 0, max: 100, unit: "%", set: setVignette },
              { label: "Neon Glow Intensity", val: neonGlow, min: 0, max: 100, unit: "%", set: setNeonGlow },
            ].map((ctrl) => (
              <div key={ctrl.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">{ctrl.label}</span>
                  <span className="font-mono text-cyan-300">
                    {ctrl.val}
                    {ctrl.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
