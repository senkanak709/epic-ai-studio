"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Captions,
  Camera,
  Sparkles,
  Zap,
  Scissors,
  LayoutGrid,
  ScrollText,
  Gauge,
  Eraser,
  Image as ImageIcon,
  Film,
  Download,
  Upload,
  Play,
  Pause,
  RotateCcw,
  FlipHorizontal,
} from "lucide-react";
import {
  AspectRatio,
  ApiSetupAlert,
  buildSrtContent,
  triggerBrowserDownload,
} from "@/lib/studio-types";
import { analyzeAudioFile, AudioAnalysisResult } from "@/lib/audio-engine";
import {
  ApiSetupBanner,
  ProgressIndicator,
  StatusToast,
} from "@/components/ApiStatusBanner";

export type QuickToolId =
  | "quick-auto-captions"
  | "quick-ai-camera"
  | "quick-ai-retouch"
  | "quick-video-enhancer"
  | "quick-autocut"
  | "quick-collage"
  | "quick-teleprompter"
  | "quick-slow-motion"
  | "quick-bg-remover"
  | "quick-ai-image"
  | "quick-ai-video";

interface QuickToolsStudioProps {
  initialTool: QuickToolId;
  onToolChange?: (tool: QuickToolId) => void;
}

const QUICK_TOOLS: Array<{
  id: QuickToolId;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "quick-auto-captions", label: "Auto Captions", icon: <Captions className="w-3.5 h-3.5" /> },
  { id: "quick-ai-camera", label: "AI Camera", icon: <Camera className="w-3.5 h-3.5" /> },
  { id: "quick-ai-retouch", label: "AI Retouch", icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: "quick-video-enhancer", label: "Video Enhancer", icon: <Zap className="w-3.5 h-3.5" /> },
  { id: "quick-autocut", label: "AutoCut", icon: <Scissors className="w-3.5 h-3.5" /> },
  { id: "quick-collage", label: "Collage Maker", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: "quick-teleprompter", label: "Teleprompter", icon: <ScrollText className="w-3.5 h-3.5" /> },
  { id: "quick-slow-motion", label: "Slow Motion", icon: <Gauge className="w-3.5 h-3.5" /> },
  { id: "quick-bg-remover", label: "Background Remover", icon: <Eraser className="w-3.5 h-3.5" /> },
  { id: "quick-ai-image", label: "AI Image Generator", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { id: "quick-ai-video", label: "AI Video Generator", icon: <Film className="w-3.5 h-3.5" /> },
];

export function QuickToolsStudio({
  initialTool,
  onToolChange,
}: QuickToolsStudioProps) {
  const [activeTool, setActiveTool] = useState<QuickToolId>(initialTool);
  const [apiAlert, setApiAlert] = useState<ApiSetupAlert | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    setActiveTool(initialTool);
    setApiAlert(null);
    onToolChange?.(initialTool);
  }, [initialTool, onToolChange]);

  const showToast = (msg: string, tone: "success" | "error" | "info" = "success") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4200);
  };

  // === Auto Captions ===
  const [captionScript, setCaptionScript] = useState(
    "Create stunning AI videos on Android, iPhone, and desktop.\nZero login or payment required.\nExport clean SRT captions in one click."
  );
  const [captionSecPerLine, setCaptionSecPerLine] = useState(3);

  // === AI Camera ===
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraFilter, setCameraFilter] = useState("contrast(1.15) saturate(1.35)");
  const [cameraAspect, setCameraAspect] = useState<AspectRatio>("9:16");
  const [cameraMirror, setCameraMirror] = useState(true);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const videoCamRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // === Retouch & BG Remover ===
  const [photoSrc, setPhotoSrc] = useState("/images/sample-romantic.jpg");
  const [retouchGlow, setRetouchGlow] = useState(35);
  const [retouchWarmth, setRetouchWarmth] = useState(10);
  const [bgTol, setBgTol] = useState(50);
  const quickCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // === Video Enhancer & Slow Motion ===
  const [quickVideoUrl, setQuickVideoUrl] = useState<string | null>(null);
  const [quickVideoUploadId, setQuickVideoUploadId] = useState<string | null>(null);
  const [enhanceLevel, setEnhanceLevel] = useState(65);
  const [slowMoSpeed, setSlowMoSpeed] = useState(0.5);
  const quickVidRef = useRef<HTMLVideoElement | null>(null);

  // === AutoCut ===
  const [autocutResult, setAutocutResult] = useState<AudioAnalysisResult | null>(null);
  const [autocutFileName, setAutocutFileName] = useState<string | null>(null);

  // === Collage Maker ===
  const [collageLayout, setCollageLayout] = useState<"2-col" | "3-strip" | "4-grid">("4-grid");
  const [collageGap, setCollageGap] = useState(14);
  const [collageBorderGlow, setCollageBorderGlow] = useState("#8B5CF6");
  const [collageImages, setCollageImages] = useState<string[]>([
    "/images/hero-cinema.jpg",
    "/images/sample-fantasy.jpg",
    "/images/sample-romantic.jpg",
    "/images/sample-product.jpg",
  ]);
  const collageCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // === Teleprompter ===
  const [prompterText, setPrompterText] = useState(
    "Welcome back creators! Today I am going to show you how to turn any song or photo into a cinematic AI music video completely free inside EPIC AI STUDIO — with zero login and zero subscription.\n\nStep one: open Music to Video and drop in your MP3 or WAV track. Our browser engine instantly detects your BPM and musical mood.\n\nStep two: choose from Fantasy, Cinematic, Romantic, Devotional, Cartoon, Realistic, or 3D visual styles and sync your lyrics automatically.\n\nStep three: export your finished video in 9:16 Reels, 16:9 Cinema, or 1:1 Square format right from your phone or laptop!"
  );
  const [prompterRunning, setPrompterRunning] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(38);
  const [prompterFontSize, setPrompterFontSize] = useState(28);
  const [prompterMirror, setPrompterMirror] = useState(false);
  const prompterBoxRef = useRef<HTMLDivElement | null>(null);

  // === Quick AI Image & Video Generators ===
  const [quickPrompt, setQuickPrompt] = useState(
    "Futuristic neon studio microphone floating in glowing violet mist, dramatic rim lighting, ultra detailed"
  );
  const [quickStyle, setQuickStyle] = useState("Cinematic");
  const [quickAspect, setQuickAspect] = useState<AspectRatio>("1:1");
  const [quickGeneratedUrl, setQuickGeneratedUrl] = useState<string | null>(null);

  // Stop webcam when switching away from AI Camera
  useEffect(() => {
    if (activeTool !== "quick-ai-camera" && streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
    if (activeTool !== "quick-teleprompter") {
      setPrompterRunning(false);
    }
  }, [activeTool]);

  // Teleprompter animation loop
  useEffect(() => {
    if (!prompterRunning) return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const el = prompterBoxRef.current;
      if (el) {
        el.scrollTop += prompterSpeed * dt;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight) {
          setPrompterRunning(false);
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [prompterRunning, prompterSpeed]);

  // Start Live AI Camera
  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access requires a modern browser with HTTPS/localhost permissions.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoCamRef.current) {
          videoCamRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        "Camera permission denied or no webcam found. You can still test LUT framing presets below!"
      );
    }
  };

  const captureCameraFrame = () => {
    const vid = videoCamRef.current;
    if (!vid || !vid.videoWidth) {
      showToast("Start the live camera first to capture a snapshot.", "error");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.filter = cameraFilter;
    if (cameraMirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(vid, 0, 0);
    const dataUrl = canvas.toDataURL("image/png");
    setCapturedPhoto(dataUrl);
    canvas.toBlob((blob) => {
      if (blob) triggerBrowserDownload(blob, "epic-ai-camera-shot.png");
    }, "image/png");
    showToast("Captured & downloaded studio-filtered camera frame!", "success");
  };

  // Render Retouch & BG Remover Canvas
  const renderSingleImageCanvas = useCallback(() => {
    const canvas = quickCanvasRef.current;
    if (!canvas) return;
    if (
      activeTool !== "quick-ai-retouch" &&
      activeTool !== "quick-bg-remover"
    ) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = 800;
      const h = 600;
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);

      if (activeTool === "quick-bg-remover") {
        const tile = 20;
        for (let y = 0; y < h; y += tile) {
          for (let x = 0; x < w; x += tile) {
            ctx.fillStyle =
              ((x / tile + y / tile) & 1) === 0 ? "#10172F" : "#090E20";
            ctx.fillRect(x, y, tile, tile);
          }
        }
      }

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d");
      if (!octx) return;

      const ratio = img.naturalWidth / img.naturalHeight;
      let dw = w;
      let dh = h;
      if (ratio > w / h) {
        dh = h;
        dw = h * ratio;
      } else {
        dw = w;
        dh = w / ratio;
      }

      if (activeTool === "quick-ai-retouch") {
        octx.filter = `brightness(${102 + retouchGlow * 0.12}%) contrast(${108 + retouchGlow * 0.15}%) saturate(${112 + retouchGlow * 0.2}%) sepia(${retouchWarmth * 0.45}%)`;
        octx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        // Soft portrait skin radiance bloom
        octx.save();
        octx.globalAlpha = Math.min(0.26, retouchGlow / 240);
        octx.globalCompositeOperation = "screen";
        octx.filter = "blur(6px) brightness(112%)";
        octx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        octx.restore();
      } else {
        octx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        const imgData = octx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const refIdx = (10 * w + 10) * 4;
        const r0 = d[refIdx],
          g0 = d[refIdx + 1],
          b0 = d[refIdx + 2];
        const threshold = bgTol * 2.1;
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - r0, d[i + 1] - g0, d[i + 2] - b0);
          if (dist < threshold) {
            d[i + 3] = 0;
          } else if (dist < threshold + 26) {
            d[i + 3] = Math.round(((dist - threshold) / 26) * d[i + 3]);
          }
        }
        octx.putImageData(imgData, 0, 0);
      }
      ctx.drawImage(off, 0, 0);
    };
    img.src = photoSrc;
  }, [activeTool, photoSrc, retouchGlow, retouchWarmth, bgTol]);

  useEffect(() => {
    renderSingleImageCanvas();
  }, [renderSingleImageCanvas]);

  // Render Collage Maker Canvas
  const renderCollage = useCallback(() => {
    if (activeTool !== "quick-collage") return;
    const canvas = collageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 900;
    canvas.width = size;
    canvas.height = size;
    ctx.fillStyle = "#060916";
    ctx.fillRect(0, 0, size, size);

    const slots =
      collageLayout === "2-col" ? 2 : collageLayout === "3-strip" ? 3 : 4;
    const gap = collageGap;

    const drawCover = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 16);
      ctx.clip();
      const r = img.naturalWidth / Math.max(1, img.naturalHeight);
      let dw = w;
      let dh = h;
      if (r > w / h) {
        dh = h;
        dw = h * r;
      } else {
        dw = w;
        dh = w / r;
      }
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = collageBorderGlow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 16);
      ctx.stroke();
    };

    const rects =
      slots === 2
        ? [
            { x: gap, y: gap, w: (size - gap * 3) / 2, h: size - gap * 2 },
            { x: gap * 2 + (size - gap * 3) / 2, y: gap, w: (size - gap * 3) / 2, h: size - gap * 2 },
          ]
        : slots === 3
          ? [0, 1, 2].map((i) => ({
              x: gap + i * ((size - gap * 4) / 3 + gap),
              y: gap,
              w: (size - gap * 4) / 3,
              h: size - gap * 2,
            }))
          : [
              { x: gap, y: gap, w: (size - gap * 3) / 2, h: (size - gap * 3) / 2 },
              { x: gap * 2 + (size - gap * 3) / 2, y: gap, w: (size - gap * 3) / 2, h: (size - gap * 3) / 2 },
              { x: gap, y: gap * 2 + (size - gap * 3) / 2, w: (size - gap * 3) / 2, h: (size - gap * 3) / 2 },
              { x: gap * 2 + (size - gap * 3) / 2, y: gap * 2 + (size - gap * 3) / 2, w: (size - gap * 3) / 2, h: (size - gap * 3) / 2 },
            ];

    rects.forEach((rect, idx) => {
      const src = collageImages[idx % collageImages.length];
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => drawCover(img, rect.x, rect.y, rect.w, rect.h);
      img.src = src;
    });
  }, [activeTool, collageLayout, collageGap, collageBorderGlow, collageImages]);

  useEffect(() => {
    renderCollage();
  }, [renderCollage]);

  const handleAutoCutAnalyze = async (file: File) => {
    setBusy(true);
    setProgress(30);
    setProgressLabel("Detecting audio beats, energy highlights & silent gaps...");
    try {
      const { analysis } = await analyzeAudioFile(file);
      setAutocutFileName(file.name);
      setAutocutResult(analysis);
      setProgress(100);
      showToast(
        `AutoCut detected ${analysis.beatTimestamps.length} highlight markers (${analysis.bpm} BPM)!`,
        "success"
      );
    } catch {
      showToast("Please upload a valid audio or video file with an audio track.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleQuickAiApi = async (kind: "image" | "video") => {
    setApiAlert(null);
    setBusy(true);
    setProgress(30);
    setProgressLabel(`Calling connected AI ${kind} generation endpoint...`);
    try {
      const endpoint = kind === "image" ? "/api/ai/image" : "/api/ai/video";
      const payload =
        kind === "image"
          ? { prompt: quickPrompt, style: quickStyle, aspectRatio: quickAspect }
          : {
              mode: "text-to-video",
              prompt: quickPrompt,
              style: quickStyle,
              durationSeconds: 8,
              aspectRatio: quickAspect,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || `AI ${kind} generation failed.`, "error");
        }
        return;
      }
      if (data.imageUrl) setQuickGeneratedUrl(data.imageUrl);
      if (data.videoUrl) setQuickGeneratedUrl(data.videoUrl);
      showToast(`Generated via ${data.provider}!`, "success");
    } catch {
      showToast("Could not reach AI endpoint.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleServerVideoFfmpeg = async (operation: "enhance" | "slow-motion") => {
    setApiAlert(null);
    if (!quickVideoUploadId) {
      showToast("Upload a video clip first.", "error");
      return;
    }
    setBusy(true);
    setProgress(35);
    setProgressLabel(`Checking server FFmpeg for ${operation}...`);
    try {
      const res = await fetch("/api/media/ffmpeg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation,
          uploadId: quickVideoUploadId,
          speed: operation === "slow-motion" ? slowMoSpeed : undefined,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok && data.code === "API_SETUP_REQUIRED") {
        setApiAlert(data);
      } else if (res.ok) {
        showToast("FFmpeg server processing completed!", "success");
      }
    } catch {
      showToast("FFmpeg API unreachable.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* All 11 Quick Tools Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {QUICK_TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTool(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              activeTool === t.id
                ? "bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white shadow-[0_8px_22px_rgba(34,211,238,0.32)]"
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

      {/* === 1. AUTO CAPTIONS === */}
      {activeTool === "quick-auto-captions" && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
            <Captions className="w-5 h-5 text-cyan-400" />
            Auto Captions & Instant SRT Builder
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-3">
              <textarea
                rows={6}
                value={captionScript}
                onChange={(e) => setCaptionScript(e.target.value)}
                placeholder="Paste your video script or one caption line per row..."
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3.5 text-sm text-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#A5B4D4]">Seconds / line:</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    step={0.5}
                    value={captionSecPerLine}
                    onChange={(e) => setCaptionSecPerLine(Number(e.target.value))}
                    className="w-16 px-2 py-1 rounded bg-[#070B1A] border border-white/15 font-mono text-cyan-300"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const rows = captionScript
                      .split("\n")
                      .map((r) => r.trim())
                      .filter(Boolean);
                    const cues = rows.map((text, idx) => ({
                      start: idx * captionSecPerLine,
                      end: (idx + 1) * captionSecPerLine,
                      text,
                    }));
                    const srt = buildSrtContent(cues);
                    triggerBrowserDownload(
                      new Blob([srt], { type: "text/plain" }),
                      "epic-auto-captions.srt"
                    );
                    showToast(`Exported ${cues.length} timed captions (.SRT)!`, "success");
                  }}
                  className="btn-epic-primary px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Download SRT Captions
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 rounded-xl bg-[#080D22] border border-cyan-400/25 p-4 space-y-2">
              <div className="text-xs font-semibold text-cyan-300">Live Animated Caption Preview</div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {captionScript
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((line, i) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-lg bg-[#050814] border border-violet-400/20 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-white font-medium">{line}</span>
                      <span className="font-mono text-cyan-300 shrink-0">
                        {(i * captionSecPerLine).toFixed(1)}s–{((i + 1) * captionSecPerLine).toFixed(1)}s
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === 2. AI CAMERA === */}
      {activeTool === "quick-ai-camera" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                <Camera className="w-5 h-5 text-fuchsia-400" />
                AI Camera Studio Viewfinder ({cameraAspect})
              </h3>
              <div className="flex items-center gap-1.5">
                {(["9:16", "16:9", "1:1"] as AspectRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCameraAspect(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono ${
                      cameraAspect === r
                        ? "bg-cyan-500/25 border border-cyan-400/60 text-cyan-100"
                        : "bg-white/5 border border-white/10 text-[#9FB0D4]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-violet-400/35 bg-[#04060D] min-h-[320px] flex items-center justify-center">
              {cameraActive ? (
                <video
                  ref={videoCamRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-[400px] object-cover"
                  style={{
                    filter: cameraFilter,
                    transform: cameraMirror ? "scaleX(-1)" : "none",
                  }}
                />
              ) : (
                <div className="text-center p-8 space-y-3">
                  <Camera className="w-10 h-10 text-fuchsia-400 mx-auto" />
                  <p className="text-sm font-medium text-white">
                    Launch your camera with live cinematic LUT filters & {cameraAspect} framing
                  </p>
                  {cameraError && (
                    <p className="text-xs text-amber-300 max-w-md mx-auto">{cameraError}</p>
                  )}
                  <button
                    type="button"
                    onClick={startCamera}
                    className="btn-epic-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-4 h-4" />
                    Enable Live Camera
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <h4 className="font-display text-base font-semibold text-white">
              Live Lens Filters & Capture
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Natural HD", css: "contrast(1.04) saturate(1.08)" },
                { label: "Neon Cyber", css: "contrast(1.18) saturate(1.45) hue-rotate(-14deg)" },
                { label: "Warm Cinema", css: "contrast(1.12) saturate(1.25) sepia(0.18)" },
                { label: "Noir Mono", css: "grayscale(0.9) contrast(1.35)" },
              ].map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setCameraFilter(f.css)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    cameraFilter === f.css
                      ? "bg-fuchsia-600/25 border-cyan-400/60 text-white"
                      : "bg-[#080D22] border-white/10 text-[#A5B4D4]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCameraMirror((m) => !m)}
              className="w-full btn-epic-secondary py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <FlipHorizontal className="w-4 h-4 text-cyan-400" />
              Mirror Mode: {cameraMirror ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={captureCameraFrame}
              disabled={!cameraActive}
              className="w-full btn-epic-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-45"
            >
              <Download className="w-4 h-4" />
              Capture & Download PNG
            </button>

            {capturedPhoto && (
              <div className="space-y-1.5 pt-2">
                <span className="text-xs text-emerald-300 font-semibold block">
                  Last Snapshot Captured
                </span>
                <img
                  src={capturedPhoto}
                  alt="Captured snapshot"
                  className="w-full h-36 object-cover rounded-xl border border-emerald-400/35"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* === 3. AI RETOUCH & 9. BACKGROUND REMOVER === */}
      {(activeTool === "quick-ai-retouch" || activeTool === "quick-bg-remover") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 flex flex-col items-center gap-4">
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-white">
                {activeTool === "quick-ai-retouch" ? "Quick AI Portrait Retouch" : "Quick Background Remover"}
              </h3>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 rounded-lg bg-violet-600/25 border border-violet-400/40 text-xs font-semibold text-white cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-cyan-300" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setPhotoSrc(URL.createObjectURL(f));
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    quickCanvasRef.current?.toBlob((blob) => {
                      if (blob) {
                        triggerBrowserDownload(blob, `epic-${activeTool}.png`);
                        showToast("Downloaded PNG!", "success");
                      }
                    }, "image/png");
                  }}
                  className="btn-epic-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PNG
                </button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-violet-500/30 bg-[#050713] p-2">
              <canvas ref={quickCanvasRef} className="max-w-full max-h-[420px] w-auto h-auto rounded-lg" />
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <h4 className="font-display text-base font-semibold text-white">
              Instant One-Slide Tuning
            </h4>
            {activeTool === "quick-ai-retouch" ? (
              <>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A5B4D4]">Portrait Radiance & Clarity</span>
                    <span className="font-mono text-cyan-300">{retouchGlow}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={retouchGlow}
                    onChange={(e) => setRetouchGlow(Number(e.target.value))}
                    className="w-full epic-slider"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A5B4D4]">Golden Skin Warmth</span>
                    <span className="font-mono text-cyan-300">{retouchWarmth}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={retouchWarmth}
                    onChange={(e) => setRetouchWarmth(Number(e.target.value))}
                    className="w-full epic-slider"
                  />
                </div>
              </>
            ) : (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Background Cutout Sensitivity</span>
                  <span className="font-mono text-cyan-300">{bgTol}</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={110}
                  value={bgTol}
                  onChange={(e) => setBgTol(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setRetouchGlow(35);
                setRetouchWarmth(10);
                setBgTol(50);
              }}
              className="btn-epic-secondary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Controls
            </button>
          </div>
        </div>
      )}

      {/* === 4. VIDEO ENHANCER & 8. SLOW MOTION === */}
      {(activeTool === "quick-video-enhancer" || activeTool === "quick-slow-motion") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-white">
              {activeTool === "quick-video-enhancer" ? "Quick Video Enhancer" : "Quick Slow Motion Studio"}
            </h3>
            <label className="block rounded-xl border-2 border-dashed border-violet-400/35 hover:border-cyan-400/60 bg-[#080D22] p-5 text-center cursor-pointer">
              <Upload className="w-6 h-6 text-cyan-400 mx-auto mb-1.5" />
              <span className="text-sm font-medium text-white block">
                {quickVideoUrl ? "Loaded Video Clip (Click to replace)" : "Upload MP4, WEBM, or MOV clip"}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setQuickVideoUrl(URL.createObjectURL(f));
                  const fd = new FormData();
                  fd.append("file", f);
                  fd.append("category", "video");
                  const res = await fetch("/api/upload", { method: "POST", body: fd })
                    .then((r) => r.json())
                    .catch(() => null);
                  if (res?.upload?.id) setQuickVideoUploadId(res.upload.id);
                }}
              />
            </label>

            {quickVideoUrl && (
              <video
                ref={quickVidRef}
                src={quickVideoUrl}
                controls
                loop
                className="w-full max-h-[340px] rounded-xl bg-black"
                style={{
                  filter:
                    activeTool === "quick-video-enhancer"
                      ? `contrast(${100 + enhanceLevel * 0.35}%) saturate(${100 + enhanceLevel * 0.45}%) brightness(${100 + enhanceLevel * 0.08}%)`
                      : "none",
                }}
              />
            )}
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            {activeTool === "quick-video-enhancer" ? (
              <div className="space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Live Clarity & HDR Boost</span>
                  <span className="font-mono text-cyan-300">{enhanceLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={enhanceLevel}
                  onChange={(e) => setEnhanceLevel(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Slow Motion Playback Speed</span>
                  <span className="font-mono text-cyan-300">{slowMoSpeed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={1.0}
                  step={0.05}
                  value={slowMoSpeed}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSlowMoSpeed(val);
                    if (quickVidRef.current) quickVidRef.current.playbackRate = val;
                  }}
                  className="w-full epic-slider"
                />
                <div className="grid grid-cols-3 gap-2">
                  {[0.25, 0.5, 0.75].map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => {
                        setSlowMoSpeed(sp);
                        if (quickVidRef.current) quickVidRef.current.playbackRate = sp;
                      }}
                      className="py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-cyan-200 hover:bg-cyan-500/20"
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              type="button"
              disabled={busy || !quickVideoUploadId}
              onClick={() =>
                handleServerVideoFfmpeg(
                  activeTool === "quick-video-enhancer" ? "enhance" : "slow-motion"
                )
              }
              className="w-full btn-epic-primary py-3 rounded-xl text-xs font-semibold disabled:opacity-45"
            >
              Run Server FFmpeg Export
            </button>
          </div>
        </div>
      )}

      {/* === 5. AUTOCUT === */}
      {activeTool === "quick-autocut" && (
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-violet-400" />
            AutoCut — Beat & Highlight Segment Detector
          </h3>
          <label className="block rounded-xl border-2 border-dashed border-violet-400/40 hover:border-cyan-400/60 bg-[#080D22] p-6 text-center cursor-pointer">
            <Upload className="w-7 h-7 text-violet-400 mx-auto mb-2" />
            <span className="text-sm font-medium text-white block">
              {autocutFileName || "Upload MP3 or WAV track to detect beat cut markers & highlights"}
            </span>
            <input
              type="file"
              accept="audio/mpeg,audio/wav"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleAutoCutAnalyze(f);
              }}
            />
          </label>
          {autocutResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-[#080D22] border border-violet-400/25 p-3">
                  <span className="text-[11px] text-[#8FA3CE] block">BPM</span>
                  <span className="font-mono text-lg font-bold text-cyan-300">{autocutResult.bpm}</span>
                </div>
                <div className="rounded-xl bg-[#080D22] border border-violet-400/25 p-3">
                  <span className="text-[11px] text-[#8FA3CE] block">Cut Markers</span>
                  <span className="font-mono text-lg font-bold text-fuchsia-300">{autocutResult.beatTimestamps.length}</span>
                </div>
                <div className="rounded-xl bg-[#080D22] border border-violet-400/25 p-3">
                  <span className="text-[11px] text-[#8FA3CE] block">Energy</span>
                  <span className="font-mono text-lg font-bold text-emerald-300">{Math.round(autocutResult.energy * 100)}%</span>
                </div>
                <div className="rounded-xl bg-[#080D22] border border-violet-400/25 p-3">
                  <span className="text-[11px] text-[#8FA3CE] block">Duration</span>
                  <span className="font-mono text-lg font-bold text-white">{autocutResult.duration}s</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {autocutResult.beatTimestamps.slice(0, 24).map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-violet-500/20 border border-violet-400/35 text-xs font-mono text-violet-200"
                  >
                    Cut #{idx + 1}: {t}s
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const json = JSON.stringify(autocutResult, null, 2);
                  triggerBrowserDownload(
                    new Blob([json], { type: "application/json" }),
                    "epic-autocut-markers.json"
                  );
                  showToast("Downloaded AutoCut beat markers JSON!", "success");
                }}
                className="btn-epic-secondary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                Download Cut Markers (.JSON)
              </button>
            </div>
          )}
        </div>
      )}

      {/* === 6. COLLAGE MAKER === */}
      {activeTool === "quick-collage" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 flex flex-col items-center gap-4">
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-white">
                Live Collage Canvas
              </h3>
              <button
                type="button"
                onClick={() => {
                  collageCanvasRef.current?.toBlob((blob) => {
                    if (blob) {
                      triggerBrowserDownload(blob, "epic-studio-collage.png");
                      showToast("Downloaded Collage PNG!", "success");
                    }
                  }, "image/png");
                }}
                className="btn-epic-primary px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export Collage PNG
              </button>
            </div>
            <canvas ref={collageCanvasRef} className="max-w-full max-h-[440px] w-auto h-auto rounded-xl border border-violet-500/30" />
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider block">
              Grid Layout & Neon Border
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "2-col", label: "2 Split" },
                  { id: "3-strip", label: "3 Strip" },
                  { id: "4-grid", label: "4 Square" },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setCollageLayout(g.id)}
                  className={`py-2 rounded-xl text-xs font-semibold border ${
                    collageLayout === g.id
                      ? "bg-violet-600/35 border-cyan-400 text-white"
                      : "bg-[#080D22] border-white/10 text-[#A5B4D4]"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[#A5B4D4]">Grid Gap</span>
                <span className="font-mono text-cyan-300">{collageGap}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={36}
                value={collageGap}
                onChange={(e) => setCollageGap(Number(e.target.value))}
                className="w-full epic-slider"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A5B4D4]">Frame Glow Color</span>
              <input
                type="color"
                value={collageBorderGlow}
                onChange={(e) => setCollageBorderGlow(e.target.value)}
                className="w-10 h-7 bg-transparent cursor-pointer"
              />
            </div>
            <div className="space-y-2 pt-2 border-t border-white/10">
              <span className="text-xs font-medium text-white block">
                Replace Collage Photos
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3].map((slot) => (
                  <label
                    key={slot}
                    className="px-3 py-2 rounded-lg bg-[#080D22] border border-violet-400/25 text-xs text-cyan-200 cursor-pointer text-center hover:border-cyan-400"
                  >
                    Photo Slot #{slot + 1}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = URL.createObjectURL(f);
                        setCollageImages((prev) => {
                          const next = [...prev];
                          next[slot] = url;
                          return next;
                        });
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === 7. TELEPROMPTER === */}
      {activeTool === "quick-teleprompter" && (
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <ScrollText className="w-5 h-5 text-cyan-400" />
              Creator Studio Teleprompter
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPrompterRunning((r) => !r)}
                className="btn-epic-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {prompterRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {prompterRunning ? "Pause Scroll" : "Start Scrolling"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrompterRunning(false);
                  if (prompterBoxRef.current) prompterBoxRef.current.scrollTop = 0;
                }}
                className="btn-epic-secondary px-3 py-2 rounded-xl text-xs font-semibold"
              >
                Reset Top
              </button>
              <button
                type="button"
                onClick={() => setPrompterMirror((m) => !m)}
                className="btn-epic-secondary px-3 py-2 rounded-xl text-xs font-semibold"
              >
                Mirror: {prompterMirror ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-3">
              <div className="relative rounded-2xl border border-cyan-400/35 bg-[#040712] overflow-hidden">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-12 border-y border-cyan-400/35 bg-cyan-500/5 pointer-events-none z-10" />
                <div
                  ref={prompterBoxRef}
                  className="h-[340px] overflow-y-auto p-8 leading-relaxed font-display font-semibold text-white whitespace-pre-wrap"
                  style={{
                    fontSize: `${prompterFontSize}px`,
                    transform: prompterMirror ? "scaleX(-1)" : "none",
                  }}
                >
                  {prompterText}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A5B4D4]">Scroll Speed</span>
                    <span className="font-mono text-cyan-300">{prompterSpeed} px/s</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={110}
                    value={prompterSpeed}
                    onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                    className="w-full epic-slider"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A5B4D4]">Font Size</span>
                    <span className="font-mono text-cyan-300">{prompterFontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={52}
                    value={prompterFontSize}
                    onChange={(e) => setPrompterFontSize(Number(e.target.value))}
                    className="w-full epic-slider"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <label className="text-xs text-[#A5B4D4] block mb-1.5">
                Edit Teleprompter Script
              </label>
              <textarea
                rows={12}
                value={prompterText}
                onChange={(e) => setPrompterText(e.target.value)}
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3.5 text-sm text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* === 10. AI IMAGE GENERATOR & 11. AI VIDEO GENERATOR === */}
      {(activeTool === "quick-ai-image" || activeTool === "quick-ai-video") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              {activeTool === "quick-ai-image" ? (
                <ImageIcon className="w-5 h-5 text-fuchsia-400" />
              ) : (
                <Film className="w-5 h-5 text-cyan-400" />
              )}
              {activeTool === "quick-ai-image"
                ? "Quick AI Image Generator"
                : "Quick AI Video Generator"}
            </h3>
            <textarea
              rows={4}
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3.5 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={quickStyle}
                onChange={(e) => setQuickStyle(e.target.value)}
                className="rounded-xl bg-[#080D22] border border-white/15 px-3 py-2.5 text-xs text-white"
              >
                <option>Cinematic</option>
                <option>Fantasy</option>
                <option>Romantic</option>
                <option>Devotional</option>
                <option>Cartoon</option>
                <option>Realistic</option>
                <option>3D</option>
              </select>
              <div className="grid grid-cols-3 gap-1">
                {(["1:1", "16:9", "9:16"] as AspectRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setQuickAspect(r)}
                    className={`py-2 rounded-lg text-xs font-mono font-semibold ${
                      quickAspect === r
                        ? "bg-cyan-500/25 border border-cyan-400/60 text-cyan-100"
                        : "bg-[#080D22] border border-white/10 text-[#9FB0D4]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                handleQuickAiApi(
                  activeTool === "quick-ai-image" ? "image" : "video"
                )
              }
              className="w-full btn-epic-primary py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {activeTool === "quick-ai-image"
                ? "Generate AI Image"
                : "Generate AI Video"}
            </button>
          </div>

          <div className="lg:col-span-6 glass-card rounded-2xl p-6 flex flex-col items-center justify-center min-h-[280px] text-center">
            {quickGeneratedUrl ? (
              activeTool === "quick-ai-video" ? (
                <video src={quickGeneratedUrl} controls className="w-full rounded-xl" />
              ) : (
                <img src={quickGeneratedUrl} alt="Generated" className="w-full rounded-xl" />
              )
            ) : (
              <div className="space-y-2 max-w-sm">
                <Sparkles className="w-9 h-9 text-violet-400 mx-auto" />
                <p className="text-sm font-semibold text-white">
                  Connected AI Provider Output Stage
                </p>
                <p className="text-xs text-[#9FB0D4]">
                  Uses server-configured OpenAI, Fal AI, Stability, or Replicate keys. When no API key is configured, EPIC AI STUDIO transparently displays &ldquo;API Setup Required&rdquo;.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
