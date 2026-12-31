"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Music,
  Wand2,
  Image as ImageIcon,
  Film,
  Upload,
  Sparkles,
  Play,
  Pause,
  Download,
  Plus,
  Trash2,
  Mic,
  Save,
  Sliders,
  CheckCircle2,
  Camera,
  Layers,
} from "lucide-react";
import {
  AspectRatio,
  VideoStyle,
  VIDEO_STYLES,
  LyricScene,
  ApiSetupAlert,
  buildSrtContent,
  triggerBrowserDownload,
} from "@/lib/studio-types";
import {
  analyzeAudioFile,
  createDemoBeatTrack,
  AudioAnalysisResult,
} from "@/lib/audio-engine";
import {
  ApiSetupBanner,
  ProgressIndicator,
  StatusToast,
} from "@/components/ApiStatusBanner";
import { saveLocalProject } from "@/lib/local-projects";

type VideoTab =
  | "music-to-video"
  | "text-to-video"
  | "image-to-video"
  | "video-to-video";

interface VideoCreationStudioProps {
  initialTool: VideoTab;
  onToolChange?: (tool: VideoTab) => void;
  onProjectSaved?: () => void;
}

const DEFAULT_LYRICS: LyricScene[] = [
  {
    id: "lyric-1",
    start: 0,
    end: 3,
    text: "Beneath the violet skyline, the city starts to glow",
    cameraDirection: "Slow aerial dolly forward through neon mist",
  },
  {
    id: "lyric-2",
    start: 3,
    end: 6,
    text: "Every heartbeat echoes through rivers made of light",
    cameraDirection: "Beat-synced orbital camera rise",
  },
  {
    id: "lyric-3",
    start: 6,
    end: 9,
    text: "We chase the midnight horizon until the stars collide",
    cameraDirection: "Anamorphic lens flare sweep",
  },
  {
    id: "lyric-4",
    start: 9,
    end: 12,
    text: "Turn the rhythm into cinema, shining through the night",
    cameraDirection: "Hero wide crane pull-back with crystal reflections",
  },
];

const CAMERA_MOTIONS = [
  { id: "push-in", label: "Cinematic Push-In", desc: "Smooth zoom toward focal subject" },
  { id: "pan-right", label: "Horizon Pan", desc: "Lateral cinema slider movement" },
  { id: "orbit", label: "3D Parallax Drift", desc: "Subtle floating depth motion" },
  { id: "pulse", label: "Beat Zoom Pulse", desc: "Rhythmic cinematic accent zoom" },
];

const VIDEO_FILTERS = [
  { id: "cyberpunk", label: "Cyberpunk Neon", css: "contrast(1.18) saturate(1.45) hue-rotate(-14deg)" },
  { id: "teal-orange", label: "Teal & Orange Film", css: "contrast(1.14) saturate(1.25) sepia(0.14)" },
  { id: "noir", label: "Midnight Noir", css: "grayscale(0.85) contrast(1.35) brightness(0.95)" },
  { id: "dreamy", label: "Romantic Dream Glow", css: "contrast(1.06) saturate(1.3) brightness(1.08)" },
  { id: "hdr", label: "Crystal 4K HDR", css: "contrast(1.22) saturate(1.32) brightness(1.04)" },
];

export function VideoCreationStudio({
  initialTool,
  onToolChange,
  onProjectSaved,
}: VideoCreationStudioProps) {
  const [activeTab, setActiveTab] = useState<VideoTab>(initialTool);
  const [apiAlert, setApiAlert] = useState<ApiSetupAlert | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    setActiveTab(initialTool);
  }, [initialTool]);

  const switchTab = (tab: VideoTab) => {
    setActiveTab(tab);
    setApiAlert(null);
    setToast(null);
    onToolChange?.(tab);
  };

  // Shared progress state
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");

  // === A. MUSIC TO VIDEO STATE ===
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AudioAnalysisResult | null>(null);
  const [musicStyle, setMusicStyle] = useState<VideoStyle>("Fantasy");
  const [musicAspect, setMusicAspect] = useState<AspectRatio>("16:9");
  const [lyrics, setLyrics] = useState<LyricScene[]>(DEFAULT_LYRICS);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [musicGeneratedUrl, setMusicGeneratedUrl] = useState<string | null>(null);
  const [isRecordingMusicVideo, setIsRecordingMusicVideo] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recordCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentTimeRef = useRef(0);
  const analysisRef = useRef<AudioAnalysisResult | null>(null);
  const musicStyleRef = useRef<VideoStyle>(musicStyle);
  const lyricsRef = useRef<LyricScene[]>(lyrics);

  useEffect(() => {
    analysisRef.current = analysis;
  }, [analysis]);
  useEffect(() => {
    musicStyleRef.current = musicStyle;
  }, [musicStyle]);
  useEffect(() => {
    lyricsRef.current = lyrics;
  }, [lyrics]);

  // === B. TEXT TO VIDEO STATE ===
  const [t2vPrompt, setT2vPrompt] = useState(
    "A glowing crystal citadel floating above a midnight indigo ocean, volumetric purple and cyan god rays, cinematic 24fps drone orbit"
  );
  const [t2vStyle, setT2vStyle] = useState<VideoStyle>("Cinematic");
  const [t2vDuration, setT2vDuration] = useState(8);
  const [t2vAspect, setT2vAspect] = useState<AspectRatio>("16:9");
  const [t2vResultUrl, setT2vResultUrl] = useState<string | null>(null);
  const [t2vJobNote, setT2vJobNote] = useState<string | null>(null);

  // === C. IMAGE TO VIDEO STATE ===
  const [i2vImageSrc, setI2vImageSrc] = useState("/images/sample-romantic.jpg");
  const [i2vImageName, setI2vImageName] = useState("sample-romantic.jpg");
  const [i2vPrompt, setI2vPrompt] = useState(
    "Gentle rain droplets shimmering in warm neon reflections, subtle cinematic push-in camera motion"
  );
  const [i2vMotion, setI2vMotion] = useState("push-in");
  const [i2vPreserveSubject, setI2vPreserveSubject] = useState(true);
  const [i2vStyle, setI2vStyle] = useState<VideoStyle>("Romantic");
  const [i2vAspect, setI2vAspect] = useState<AspectRatio>("9:16");
  const [i2vCameraActive, setI2vCameraActive] = useState(true);
  const [i2vMotionUrl, setI2vMotionUrl] = useState<string | null>(null);
  const i2vCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // === D. VIDEO TO VIDEO STATE ===
  const [v2vUrl, setV2vUrl] = useState<string | null>(null);
  const [v2vFileName, setV2vFileName] = useState<string | null>(null);
  const [v2vUploadId, setV2vUploadId] = useState<string | null>(null);
  const [v2vStyle, setV2vStyle] = useState<VideoStyle>("3D");
  const [v2vFilter, setV2vFilter] = useState("cyberpunk");
  const [v2vEnhance, setV2vEnhance] = useState(true);
  const [v2vPrompt, setV2vPrompt] = useState(
    "Transform into futuristic neon cinematic film aesthetic with volumetric rim lighting"
  );

  const showToast = (msg: string, tone: "success" | "error" | "info" = "success") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4500);
  };

  // === Music to Video Canvas Renderer (Beat-Reactive + Synced Subtitles) ===
  const drawMusicVideoFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      timeSec: number,
      peaks: number[] | null,
      activeStyle: VideoStyle,
      activeLyrics: LyricScene[]
    ) => {
      const styleObj =
        VIDEO_STYLES.find((s) => s.id === activeStyle) || VIDEO_STYLES[0];
      const beatPhase = peaks ? peaks[Math.floor(timeSec * 10) % peaks.length] : 0.5;

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      if (activeStyle === "Romantic") {
        bgGrad.addColorStop(0, "#19081F");
        bgGrad.addColorStop(0.5, "#3B0E36");
        bgGrad.addColorStop(1, "#120A21");
      } else if (activeStyle === "Devotional") {
        bgGrad.addColorStop(0, "#1A0D05");
        bgGrad.addColorStop(0.5, "#3D1D09");
        bgGrad.addColorStop(1, "#130924");
      } else if (activeStyle === "Cartoon") {
        bgGrad.addColorStop(0, "#071B2E");
        bgGrad.addColorStop(0.5, "#0E3B54");
        bgGrad.addColorStop(1, "#1B103B");
      } else {
        bgGrad.addColorStop(0, "#050714");
        bgGrad.addColorStop(0.5, "#12183E");
        bgGrad.addColorStop(1, "#1D0C35");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Volumetric orbs pulsing with beat
      const orb1Radius = width * (0.28 + beatPhase * 0.14);
      const orb1 = ctx.createRadialGradient(
        width * (0.25 + Math.sin(timeSec * 0.7) * 0.08),
        height * 0.3,
        10,
        width * 0.25,
        height * 0.3,
        orb1Radius
      );
      orb1.addColorStop(0, `${styleObj.accent}99`);
      orb1.addColorStop(1, "transparent");
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, width, height);

      const orb2 = ctx.createRadialGradient(
        width * (0.76 + Math.cos(timeSec * 0.6) * 0.08),
        height * 0.68,
        10,
        width * 0.76,
        height * 0.68,
        width * (0.26 + beatPhase * 0.12)
      );
      orb2.addColorStop(0, "rgba(34, 211, 238, 0.55)");
      orb2.addColorStop(1, "transparent");
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, width, height);

      // Floating starlight particles
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      for (let i = 0; i < 32; i++) {
        const px = ((i * 97 + timeSec * (16 + (i % 5) * 6)) % width + width) % width;
        const py = ((i * 61 - timeSec * (10 + (i % 4) * 5)) % height + height) % height;
        const r = 1.2 + (i % 3) * (0.6 + beatPhase * 0.5);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Beat-synced radial waveform ring in center
      const cx = width / 2;
      const cy = height * 0.42;
      const baseRadius = Math.min(width, height) * 0.18;
      const bars = 48;
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 + timeSec * 0.35;
        const pVal = peaks
          ? peaks[(i * 2 + Math.floor(timeSec * 12)) % peaks.length]
          : 0.35 + Math.abs(Math.sin(timeSec * 3 + i * 0.4)) * 0.5;
        const barLen = 14 + pVal * (42 + beatPhase * 28);
        const x1 = cx + Math.cos(angle) * baseRadius;
        const y1 = cy + Math.sin(angle) * baseRadius;
        const x2 = cx + Math.cos(angle) * (baseRadius + barLen);
        const y2 = cy + Math.sin(angle) * (baseRadius + barLen);

        ctx.strokeStyle = i % 2 === 0 ? "#22D3EE" : styleObj.accent;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Style & Beat badge top-left
      ctx.fillStyle = "rgba(6, 10, 26, 0.72)";
      ctx.fillRect(24, 22, 236, 36);
      ctx.strokeStyle = "rgba(139, 92, 246, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 22, 236, 36);
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "600 13px sans-serif";
      ctx.fillText(
        `${activeStyle.toUpperCase()} • ${analysis?.bpm ?? 120} BPM`,
        38,
        45
      );

      // Active synchronized lyric subtitle
      const currentScene = activeLyrics.find(
        (l) => timeSec >= l.start && timeSec <= l.end
      );
      if (currentScene) {
        const text = currentScene.text;
        ctx.font = `700 ${Math.round(Math.min(width, height) * 0.048)}px sans-serif`;
        ctx.textAlign = "center";
        const maxWidth = width * 0.84;
        const words = text.split(" ");
        const lines: string[] = [];
        let line = "";
        for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = word;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);

        const lineHeight = Math.round(Math.min(width, height) * 0.062);
        const startY = height * 0.78 - ((lines.length - 1) * lineHeight) / 2;

        // Subtle glass subtitle backdrop
        ctx.fillStyle = "rgba(5, 8, 22, 0.65)";
        ctx.fillRect(
          width * 0.08,
          startY - lineHeight * 0.82,
          width * 0.84,
          lines.length * lineHeight + 24
        );

        lines.forEach((ln, idx) => {
          ctx.shadowColor = styleObj.accent;
          ctx.shadowBlur = 14;
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(ln, width / 2, startY + idx * lineHeight);
        });
        ctx.shadowBlur = 0;
        ctx.textAlign = "left";
      }
    },
    [analysis]
  );

  // Animate Music Canvas in a single stable RAF loop (no frame-by-frame teardown)
  useEffect(() => {
    if (activeTab !== "music-to-video") return;
    const canvas = musicCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastUiSync = 0;
    const render = (now: number) => {
      const el = audioRef.current;
      const timeSec = el && !el.paused ? el.currentTime : currentTimeRef.current;
      const peaks = analysisRef.current?.waveformPeaks || null;
      drawMusicVideoFrame(
        ctx,
        canvas.width,
        canvas.height,
        timeSec,
        peaks,
        musicStyleRef.current,
        lyricsRef.current
      );
      if (el && !el.paused) {
        currentTimeRef.current = el.currentTime;
        if (now - lastUiSync > 160) {
          lastUiSync = now;
          setCurrentTime(el.currentTime);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, drawMusicVideoFrame]);

  const handleMusicUpload = async (file: File) => {
    setApiAlert(null);
    setBusy(true);
    setProgress(20);
    setProgressLabel("Analyzing MP3/WAV waveform, BPM & musical mood...");
    try {
      const { analysis: result, audioUrl: url } = await analyzeAudioFile(file);
      setMusicFile(file);
      setAudioUrl(url);
      setAnalysis(result);
      setProgress(65);

      // Auto-scale default lyrics or preserve lines to fit audio duration
      const dur = Math.max(4, result.duration);
      setLyrics((prev) => {
        const seg = dur / Math.max(1, prev.length);
        return prev.map((item, idx) => ({
          ...item,
          start: Number((idx * seg).toFixed(1)),
          end: Number(((idx + 1) * seg).toFixed(1)),
        }));
      });

      // Upload privately to temp storage (auto-expires)
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "audio");
      await fetch("/api/upload", { method: "POST", body: fd }).catch(() => {});

      setProgress(100);
      showToast(
        `Analyzed "${file.name}" — Detected ${result.bpm} BPM (${result.mood})`,
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not decode audio file.",
        "error"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLoadDemoTrack = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(35);
    setProgressLabel("Synthesizing 120 BPM cinematic demo soundtrack...");
    try {
      const { wavFile, analysis: result, audioUrl: url } =
        await createDemoBeatTrack();
      setMusicFile(wavFile);
      setAudioUrl(url);
      setAnalysis(result);
      setLyrics(DEFAULT_LYRICS);
      setProgress(100);
      showToast(
        `Loaded Studio Demo Track — ${result.bpm} BPM • ${result.mood}`,
        "success"
      );
    } catch {
      showToast("Unable to synthesize demo audio in this browser.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleTranscribeLyrics = async () => {
    if (!musicFile) {
      showToast("Upload an MP3 or WAV track (or load the demo track) first.", "error");
      return;
    }
    setApiAlert(null);
    setBusy(true);
    setProgress(30);
    setProgressLabel("Sending audio to Speech-to-Text transcription API...");

    try {
      const fd = new FormData();
      fd.append("file", musicFile);
      fd.append("language", "auto");

      setProgress(65);
      const res = await fetch("/api/ai/transcribe", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      setProgress(100);

      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "Transcription failed.", "error");
        }
        return;
      }

      if (Array.isArray(data.segments) && data.segments.length > 0) {
        setLyrics(
          data.segments.map(
            (
              seg: { start: number; end: number; text: string },
              idx: number
            ) => ({
              id: `stt-${idx}-${Date.now()}`,
              start: Number(seg.start.toFixed(1)),
              end: Number(seg.end.toFixed(1)),
              text: seg.text || "Untitled lyric line",
              cameraDirection: "Beat-matched cinematic motion",
            })
          )
        );
        showToast(`Lyrics transcribed via ${data.provider}!`, "success");
      } else if (data.text) {
        setLyrics([
          {
            id: `stt-full-${Date.now()}`,
            start: 0,
            end: analysis?.duration || 10,
            text: data.text,
            cameraDirection: "Cinematic wide tracking shot",
          },
        ]);
        showToast(`Lyrics transcribed via ${data.provider}!`, "success");
      }
    } catch {
      showToast("Network error while contacting Speech-to-Text API.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateMusicScenesApi = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(30);
    setProgressLabel("Requesting AI music video scene synthesis...");
    try {
      const combinedLyrics = lyrics.map((l) => l.text).join(" / ");
      const res = await fetch("/api/ai/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "music-scene",
          prompt: `Music video (${analysis?.bpm ?? 120} BPM, ${analysis?.mood ?? "Cinematic"} mood). Lyrics theme: ${combinedLyrics.slice(0, 350)}`,
          style: musicStyle,
          durationSeconds: Math.min(30, Math.max(4, Math.round(analysis?.duration || 12))),
          aspectRatio: musicAspect,
        }),
      });
      const data = await res.json();
      setProgress(100);

      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "Scene generation failed.", "error");
        }
        return;
      }

      if (data.videoUrl) {
        setMusicGeneratedUrl(data.videoUrl);
        showToast(`AI Music Video generated via ${data.provider}!`, "success");
      }
    } catch {
      showToast("Could not connect to AI video route.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleExportSyncedMusicVideo = async () => {
    if (!audioUrl) {
      showToast("Upload an MP3/WAV file or load the demo track to export synced video.", "error");
      return;
    }
    const canvas = recordCanvasRef.current;
    const audioEl = audioRef.current;
    if (!canvas || !audioEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx || typeof MediaRecorder === "undefined") {
      showToast("Video canvas recording is not supported in this browser.", "error");
      return;
    }

    setIsRecordingMusicVideo(true);
    setProgress(10);
    setProgressLabel("Recording beat-synced kinetic lyric video...");

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const peaks = analysis?.waveformPeaks || null;
      recorder.start();
      audioEl.currentTime = 0;
      await audioEl.play();

      const maxDur = Math.min(15, analysis?.duration || 12);
      const startedAt = performance.now();

      await new Promise<void>((resolve) => {
        const interval = setInterval(() => {
          const elapsed = (performance.now() - startedAt) / 1000;
          const pct = Math.min(98, (elapsed / maxDur) * 100);
          setProgress(pct);
          drawMusicVideoFrame(ctx, canvas.width, canvas.height, elapsed, peaks, musicStyle, lyrics);
          if (elapsed >= maxDur || audioEl.ended) {
            clearInterval(interval);
            resolve();
          }
        }, 33);
      });

      recorder.stop();
      audioEl.pause();

      await new Promise<void>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          setMusicGeneratedUrl(URL.createObjectURL(blob));
          triggerBrowserDownload(
            blob,
            `epic-music-video-${musicStyle.toLowerCase()}.webm`
          );
          resolve();
        };
      });

      setProgress(100);
      showToast("Synced lyric video exported & downloaded (.webm)!", "success");
    } catch {
      showToast("Export interrupted. Try again after pressing Play.", "error");
    } finally {
      setIsRecordingMusicVideo(false);
      setBusy(false);
    }
  };

  // === Image to Video Live Canvas Motion Preview ===
  useEffect(() => {
    if (activeTab !== "image-to-video" || !i2vCameraActive) return;
    const canvas = i2vCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = i2vImageSrc;

    let rafId = 0;
    let startTime = performance.now();

    const render = (now: number) => {
      const t = ((now - startTime) / 1000) % 6;
      const norm = t / 6; // 0..1
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#05060D";
      ctx.fillRect(0, 0, w, h);

      if (img.complete && img.naturalWidth > 0) {
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canvasRatio = w / h;
        let drawW = w;
        let drawH = h;
        if (imgRatio > canvasRatio) {
          drawH = h;
          drawW = h * imgRatio;
        } else {
          drawW = w;
          drawH = w / imgRatio;
        }

        let scale = 1.08;
        let offsetX = 0;
        let offsetY = 0;

        if (i2vMotion === "push-in") {
          scale = 1.02 + norm * 0.18;
        } else if (i2vMotion === "pan-right") {
          scale = 1.16;
          offsetX = (norm - 0.5) * w * 0.12;
        } else if (i2vMotion === "orbit") {
          scale = 1.14;
          offsetX = Math.sin(norm * Math.PI * 2) * w * 0.05;
          offsetY = Math.cos(norm * Math.PI * 2) * h * 0.04;
        } else if (i2vMotion === "pulse") {
          scale = 1.06 + Math.abs(Math.sin(norm * Math.PI * 4)) * 0.09;
        }

        const finalW = drawW * scale;
        const finalH = drawH * scale;
        const dx = (w - finalW) / 2 + offsetX;
        const dy = (h - finalH) / 2 + offsetY;
        ctx.drawImage(img, dx, dy, finalW, finalH);

        // Subtle cinematic vignette & style rim glow
        const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
        vig.addColorStop(0, "transparent");
        vig.addColorStop(1, "rgba(5, 6, 16, 0.52)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, i2vImageSrc, i2vMotion, i2vCameraActive]);

  // === B. Text to Video API Call ===
  const handleGenerateTextToVideo = async () => {
    setApiAlert(null);
    setT2vJobNote(null);
    setBusy(true);
    setProgress(25);
    setProgressLabel("Submitting Text-to-Video job to connected AI model...");
    try {
      const res = await fetch("/api/ai/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "text-to-video",
          prompt: t2vPrompt,
          style: t2vStyle,
          durationSeconds: t2vDuration,
          aspectRatio: t2vAspect,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "Video generation failed.", "error");
        }
        return;
      }
      if (data.videoUrl) {
        setT2vResultUrl(data.videoUrl);
        showToast(`Video generated via ${data.provider}!`, "success");
      } else {
        setT2vJobNote(`Job submitted to ${data.provider} (Job ID: ${data.jobId || "queued"}). Status: ${data.status}`);
        showToast("Video job submitted to AI provider.", "info");
      }
    } catch {
      showToast("Failed to reach AI Video API endpoint.", "error");
    } finally {
      setBusy(false);
    }
  };

  // === AI Prompt Enhancer ===
  const handleEnhancePrompt = async (
    currentPrompt: string,
    style: VideoStyle,
    setter: (val: string) => void
  ) => {
    setApiAlert(null);
    setBusy(true);
    setProgress(40);
    setProgressLabel("Enhancing cinematic prompt with AI Assistant...");
    try {
      const res = await fetch("/api/ai/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: currentPrompt,
          task: "enhance-prompt",
          style,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "Prompt enhancement failed.", "error");
        }
        return;
      }
      if (data.output) {
        setter(data.output);
        showToast(`Prompt enhanced via ${data.provider}!`, "success");
      }
    } catch {
      showToast("Could not reach AI prompt assistant.", "error");
    } finally {
      setBusy(false);
    }
  };

  // === C. Image to Video API Call ===
  const handleGenerateImageToVideo = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(30);
    setProgressLabel("Sending Image-to-Video motion request to AI model...");
    try {
      const res = await fetch("/api/ai/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "image-to-video",
          prompt: `${i2vPrompt}. Camera motion: ${i2vMotion}`,
          style: i2vStyle,
          durationSeconds: 8,
          aspectRatio: i2vAspect,
          sourceImageUrl: i2vImageSrc.startsWith("http") ? i2vImageSrc : undefined,
          preserveSubject: i2vPreserveSubject,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
          showToast(
            "Live browser camera motion preview is ready right now; connect an AI Video key for neural diffusion video.",
            "info"
          );
        } else {
          showToast(data.error || "Image-to-Video failed.", "error");
        }
        return;
      }
      if (data.videoUrl) {
        setI2vMotionUrl(data.videoUrl);
        showToast(`Image animated via ${data.provider}!`, "success");
      }
    } catch {
      showToast("Network error contacting Image-to-Video API.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleExportI2vCanvasMotion = () => {
    const canvas = i2vCanvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      showToast("Browser recording unavailable.", "error");
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    setBusy(true);
    setProgress(15);
    setProgressLabel("Recording animated camera motion preview (5s WebM)...");
    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.start();
    const start = performance.now();
    const timer = setInterval(() => {
      setProgress(Math.min(96, ((performance.now() - start) / 5000) * 100));
    }, 150);

    setTimeout(() => {
      clearInterval(timer);
      recorder.stop();
    }, 5000);

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      setI2vMotionUrl(URL.createObjectURL(blob));
      triggerBrowserDownload(blob, `epic-motion-${i2vMotion}.webm`);
      setProgress(100);
      setBusy(false);
      showToast("Motion clip recorded & downloaded (.webm)!", "success");
    };
  };

  // === D. Video to Video Handlers ===
  const handleVideoUpload = async (file: File) => {
    if (v2vUrl) URL.revokeObjectURL(v2vUrl);
    const url = URL.createObjectURL(file);
    setV2vUrl(url);
    setV2vFileName(file.name);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "video");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.ok && data.upload?.id) {
        setV2vUploadId(data.upload.id);
        showToast(`Loaded "${file.name}" securely into temporary workspace.`, "success");
      }
    } catch {
      showToast(`Loaded "${file.name}" locally for live filter preview.`, "info");
    }
  };

  const handleRunVideoToVideoApi = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(30);
    setProgressLabel("Submitting Video-to-Video neural style transfer...");
    try {
      const res = await fetch("/api/ai/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "video-to-video",
          prompt: v2vPrompt,
          style: v2vStyle,
          durationSeconds: 8,
          aspectRatio: "16:9",
          sourceVideoName: v2vFileName || undefined,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "Video-to-Video failed.", "error");
        }
        return;
      }
      showToast(`Video restyled via ${data.provider}!`, "success");
    } catch {
      showToast("Could not reach Video-to-Video API.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleServerFfmpegEnhance = async () => {
    setApiAlert(null);
    if (!v2vUploadId) {
      showToast("Upload a video clip first to run server FFmpeg enhancement.", "error");
      return;
    }
    setBusy(true);
    setProgress(40);
    setProgressLabel("Checking server FFmpeg binary for quality enhancement...");
    try {
      const res = await fetch("/api/media/ffmpeg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "enhance",
          uploadId: v2vUploadId,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "FFmpeg enhancement failed.", "error");
        }
        return;
      }
      showToast("FFmpeg quality enhancement completed!", "success");
    } catch {
      showToast("Could not reach FFmpeg media API.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMusicProject = () => {
    saveLocalProject({
      title: `Music Video — ${musicStyle} (${analysis?.bpm ?? 120} BPM)`,
      toolId: "music-to-video",
      category: "video",
      style: musicStyle,
      aspectRatio: musicAspect,
      thumbnailUrl: "/images/sample-fantasy.jpg",
      notes: `Synced ${lyrics.length} lyric scenes (${analysis?.mood || "Cinematic"} mood).`,
      state: { lyrics, musicStyle, musicAspect, analysis },
    });
    onProjectSaved?.();
    showToast("Saved Music Video storyboard to My Projects (browser local storage)!", "success");
  };

  const aspectCanvasDims = (ratio: AspectRatio) =>
    ratio === "9:16"
      ? { w: 540, h: 960 }
      : ratio === "1:1"
        ? { w: 720, h: 720 }
        : { w: 960, h: 540 };

  const tabs: Array<{ id: VideoTab; label: string; icon: React.ReactNode }> = [
    { id: "music-to-video", label: "A. Music to Video", icon: <Music className="w-4 h-4" /> },
    { id: "text-to-video", label: "B. Text to Video", icon: <Wand2 className="w-4 h-4" /> },
    { id: "image-to-video", label: "C. Image to Video", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "video-to-video", label: "D. Video to Video", icon: <Film className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-tool Switcher Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              activeTab === t.id
                ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white shadow-[0_8px_24px_rgba(124,58,237,0.4)]"
                : "bg-[#0F1633]/85 text-[#B4C3E4] border border-violet-400/20 hover:border-cyan-400/45 hover:text-white"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <ApiSetupBanner alert={apiAlert} onDismiss={() => setApiAlert(null)} />
      <ProgressIndicator
        active={busy}
        label={progressLabel}
        progress={progress}
      />
      <StatusToast message={toast?.msg || null} tone={toast?.tone} />

      {/* === A. MUSIC TO VIDEO === */}
      {activeTab === "music-to-video" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Controls & Lyrics */}
          <div className="xl:col-span-7 space-y-5">
            {/* Audio Upload Card */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                    <Music className="w-5 h-5 text-violet-400" />
                    Upload Song (MP3 / WAV)
                  </h3>
                  <p className="text-xs text-[#9FB0D4] mt-0.5">
                    Real Web Audio BPM & mood detection, lyric synchronization & beat-reactive visuals.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadDemoTrack}
                  className="btn-epic-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Load 120 BPM Demo Track
                </button>
              </div>

              <label className="block rounded-xl border-2 border-dashed border-violet-400/35 hover:border-cyan-400/60 bg-[#080D20]/80 p-6 text-center cursor-pointer transition-colors">
                <Upload className="w-7 h-7 text-cyan-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-white">
                  {musicFile ? musicFile.name : "Drop MP3 or WAV song here, or click to browse"}
                </p>
                <p className="text-xs text-[#8FA3CE] mt-1">
                  Max 25 MB • Private temporary processing • Auto-deleted after 60 min
                </p>
                <input
                  type="file"
                  accept="audio/mpeg,audio/wav,audio/x-wav,audio/mp3"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleMusicUpload(f);
                  }}
                />
              </label>

              {/* Real Beat & Mood Metrics + Waveform */}
              {analysis && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-xl bg-[#0A1026] border border-violet-400/25 p-3">
                      <span className="text-[11px] text-[#8FA3CE] block">Detected BPM</span>
                      <span className="font-mono text-lg font-bold text-cyan-300">{analysis.bpm}</span>
                    </div>
                    <div className="rounded-xl bg-[#0A1026] border border-violet-400/25 p-3">
                      <span className="text-[11px] text-[#8FA3CE] block">Music Mood</span>
                      <span className="text-sm font-semibold text-fuchsia-300 truncate block">{analysis.mood}</span>
                    </div>
                    <div className="rounded-xl bg-[#0A1026] border border-violet-400/25 p-3">
                      <span className="text-[11px] text-[#8FA3CE] block">Beat Peaks</span>
                      <span className="font-mono text-lg font-bold text-violet-300">{analysis.beatTimestamps.length}</span>
                    </div>
                    <div className="rounded-xl bg-[#0A1026] border border-violet-400/25 p-3">
                      <span className="text-[11px] text-[#8FA3CE] block">Duration</span>
                      <span className="font-mono text-lg font-bold text-emerald-300">{analysis.duration}s</span>
                    </div>
                  </div>

                  {/* Visual Waveform Bars */}
                  <div className="rounded-xl bg-[#070B1A] border border-violet-500/25 p-3">
                    <div className="h-16 flex items-end gap-[2px]">
                      {analysis.waveformPeaks.slice(0, 80).map((peak, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t-sm transition-all"
                          style={{
                            height: `${Math.max(12, peak * 100)}%`,
                            background:
                              i % 3 === 0
                                ? "linear-gradient(180deg, #22D3EE, #3B82F6)"
                                : "linear-gradient(180deg, #C084FC, #7C3AED)",
                            opacity:
                              currentTime > 0 &&
                              i / 80 <= currentTime / Math.max(1, analysis.duration)
                                ? 1
                                : 0.45,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {audioUrl && (
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  controls
                  className="w-full h-10 rounded-lg"
                  onPlay={() => setIsPlayingMusic(true)}
                  onPause={() => setIsPlayingMusic(false)}
                  onTimeUpdate={(e) => {
                    currentTimeRef.current = e.currentTarget.currentTime;
                  }}
                />
              )}
            </div>

            {/* Visual Style & Format Picker */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-base font-semibold text-white">
                  Visual Style & Aspect Ratio
                </h4>
                <div className="flex items-center gap-1.5">
                  {(["16:9", "9:16", "1:1"] as AspectRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setMusicAspect(r)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition-colors ${
                        musicAspect === r
                          ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/50"
                          : "bg-white/5 text-[#9FB0D4] border border-white/10 hover:text-white"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VIDEO_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setMusicStyle(st.id)}
                    className={`p-2.5 rounded-xl text-left border transition-all ${
                      musicStyle === st.id
                        ? "border-cyan-400/70 bg-violet-600/25 shadow-[0_0_18px_rgba(139,92,246,0.3)]"
                        : "border-white/10 bg-[#0A1026]/80 hover:border-violet-400/40"
                    }`}
                  >
                    <div className={`h-1.5 w-10 rounded-full bg-gradient-to-r ${st.gradient} mb-2`} />
                    <div className="text-xs font-semibold text-white">{st.id}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Lyrics Editor & Speech-to-Text */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-semibold text-white">
                    Lyrics & Scene Synchronization ({lyrics.length} Scenes)
                  </h4>
                  <p className="text-xs text-[#9FB0D4]">
                    Auto-transcribe via Whisper API or edit lyric scenes and timestamps directly.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTranscribeLyrics}
                    className="btn-epic-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Mic className="w-3.5 h-3.5 text-fuchsia-400" />
                    Auto-Transcribe Lyrics
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLyrics((prev) => [
                        ...prev,
                        {
                          id: `lyric-${Date.now()}`,
                          start: prev.length ? prev[prev.length - 1].end : 0,
                          end: (prev.length ? prev[prev.length - 1].end : 0) + 3,
                          text: "Write your next lyric line here...",
                          cameraDirection: "Smooth cinematic glide",
                        },
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600/30 border border-violet-400/40 text-violet-200 hover:bg-violet-600/45 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Scene
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {lyrics.map((scene, idx) => {
                  const isActiveLine =
                    currentTime >= scene.start && currentTime <= scene.end;
                  return (
                    <div
                      key={scene.id}
                      className={`rounded-xl p-3 border transition-colors ${
                        isActiveLine
                          ? "bg-violet-600/20 border-cyan-400/50"
                          : "bg-[#080D20]/90 border-white/10"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-violet-500/20 text-violet-200">
                          Scene {idx + 1}
                        </span>
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          value={scene.start}
                          onChange={(e) =>
                            setLyrics((prev) =>
                              prev.map((l) =>
                                l.id === scene.id
                                  ? { ...l, start: Number(e.target.value) }
                                  : l
                              )
                            )
                          }
                          className="w-16 px-2 py-1 rounded bg-[#050814] border border-white/15 text-xs font-mono text-cyan-300"
                          aria-label="Start seconds"
                        />
                        <span className="text-xs text-[#8FA3CE]">to</span>
                        <input
                          type="number"
                          step="0.5"
                          min={0.5}
                          value={scene.end}
                          onChange={(e) =>
                            setLyrics((prev) =>
                              prev.map((l) =>
                                l.id === scene.id
                                  ? { ...l, end: Number(e.target.value) }
                                  : l
                              )
                            )
                          }
                          className="w-16 px-2 py-1 rounded bg-[#050814] border border-white/15 text-xs font-mono text-cyan-300"
                          aria-label="End seconds"
                        />
                        <input
                          type="text"
                          value={scene.cameraDirection}
                          onChange={(e) =>
                            setLyrics((prev) =>
                              prev.map((l) =>
                                l.id === scene.id
                                  ? { ...l, cameraDirection: e.target.value }
                                  : l
                              )
                            )
                          }
                          placeholder="Camera angle / scene direction"
                          className="flex-1 min-w-[140px] px-2.5 py-1 rounded bg-[#050814] border border-white/10 text-xs text-[#C6D5F5]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setLyrics((prev) =>
                              prev.filter((l) => l.id !== scene.id)
                            )
                          }
                          className="p-1 text-[#8FA3CE] hover:text-rose-400"
                          aria-label="Delete scene"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={scene.text}
                        onChange={(e) =>
                          setLyrics((prev) =>
                            prev.map((l) =>
                              l.id === scene.id
                                ? { ...l, text: e.target.value }
                                : l
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-violet-400/20 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Synced Preview & Export */}
          <div className="xl:col-span-5 space-y-4">
            <div className="glass-card rounded-2xl p-5 space-y-4 sticky top-24">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-display text-base font-semibold text-white">
                    Beat-Synced Lyric Video Preview
                  </h4>
                  <p className="text-xs text-[#9FB0D4]">
                    {musicStyle} • {musicAspect} • {isPlayingMusic ? "Playing Live" : "Paused"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {audioUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        const el = audioRef.current;
                        if (!el) return;
                        if (el.paused) {
                          void el.play().catch(() => {});
                        } else {
                          el.pause();
                        }
                      }}
                      className="btn-epic-secondary px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                    >
                      {isPlayingMusic ? <Pause className="w-3.5 h-3.5 text-cyan-300" /> : <Play className="w-3.5 h-3.5 text-cyan-300" />}
                      <span>{isPlayingMusic ? "Pause" : "Play"}</span>
                    </button>
                  )}
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    Sync Active
                  </span>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-violet-500/35 bg-[#05060D] flex items-center justify-center">
                <canvas
                  ref={musicCanvasRef}
                  width={aspectCanvasDims(musicAspect).w}
                  height={aspectCanvasDims(musicAspect).h}
                  className="w-full h-auto max-h-[420px] object-contain"
                />
              </div>

              {/* Hidden canvas for clean export dimensions */}
              <canvas
                ref={recordCanvasRef}
                width={aspectCanvasDims(musicAspect).w}
                height={aspectCanvasDims(musicAspect).h}
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy || isRecordingMusicVideo}
                  onClick={handleGenerateMusicScenesApi}
                  className="btn-epic-primary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate AI Video Scenes
                </button>
                <button
                  type="button"
                  disabled={busy || isRecordingMusicVideo || !audioUrl}
                  onClick={handleExportSyncedMusicVideo}
                  className="btn-epic-secondary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Download className="w-4 h-4 text-cyan-400" />
                  Export Synced Video
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const srt = buildSrtContent(lyrics);
                    triggerBrowserDownload(
                      new Blob([srt], { type: "text/plain" }),
                      `epic-lyrics-${musicStyle.toLowerCase()}.srt`
                    );
                    showToast("Exported timed .SRT subtitle file!", "success");
                  }}
                  className="text-xs text-cyan-300 hover:text-cyan-200 font-medium inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Subtitles (.SRT)
                </button>
                <button
                  type="button"
                  onClick={handleSaveMusicProject}
                  className="text-xs text-violet-300 hover:text-white font-medium inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save to My Projects
                </button>
              </div>

              {musicGeneratedUrl && (
                <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs text-emerald-200">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      Exported / Generated Video Ready
                    </span>
                    <a
                      href={musicGeneratedUrl}
                      download="epic-music-video.webm"
                      className="underline font-semibold"
                    >
                      Download
                    </a>
                  </div>
                  <video
                    src={musicGeneratedUrl}
                    controls
                    className="w-full rounded-lg max-h-48 bg-black"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === B. TEXT TO VIDEO === */}
      {activeTab === "text-to-video" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-blue-400" />
                Text to Video Generator
              </h3>
              <button
                type="button"
                onClick={() => handleEnhancePrompt(t2vPrompt, t2vStyle, setT2vPrompt)}
                className="text-xs px-3 py-1.5 rounded-lg bg-violet-500/20 border border-violet-400/40 text-violet-200 hover:bg-violet-500/35 inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                Enhance Prompt
              </button>
            </div>

            <div>
              <label className="text-xs font-medium text-[#A5B4D4] block mb-1.5">
                Describe your video scene
              </label>
              <textarea
                rows={4}
                value={t2vPrompt}
                onChange={(e) => setT2vPrompt(e.target.value)}
                placeholder="Describe characters, environment, camera movement, and lighting..."
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#A5B4D4] block">
                Visual Style
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VIDEO_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setT2vStyle(st.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      t2vStyle === st.id
                        ? "bg-violet-600/30 border-cyan-400/70 text-white"
                        : "bg-[#0A1026] border-white/10 text-[#A5B4D4] hover:text-white"
                    }`}
                  >
                    {st.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#080D20] border border-white/10 p-3.5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Duration</span>
                  <span className="font-mono text-cyan-300">{t2vDuration} sec</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={30}
                  step={2}
                  value={t2vDuration}
                  onChange={(e) => setT2vDuration(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>

              <div className="rounded-xl bg-[#080D20] border border-white/10 p-3.5 space-y-2">
                <span className="text-xs text-[#A5B4D4] block">Aspect Ratio</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["16:9", "9:16", "1:1"] as AspectRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setT2vAspect(r)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-semibold ${
                        t2vAspect === r
                          ? "bg-cyan-500/25 border border-cyan-400/60 text-cyan-200"
                          : "bg-white/5 border border-white/10 text-[#9FB0D4]"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGenerateTextToVideo}
              className="w-full btn-epic-primary py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              Generate Video via Connected AI API
            </button>
          </div>

          <div className="lg:col-span-6 glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div>
              <h4 className="font-display text-base font-semibold text-white mb-1">
                Generation Preview Stage ({t2vAspect})
              </h4>
              <p className="text-xs text-[#9FB0D4] mb-4">
                Displays real AI-generated video output when an AI video provider key is active on the server.
              </p>
            </div>

            <div className="flex-1 min-h-[280px] rounded-2xl border border-violet-400/30 bg-[#060916] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
              {t2vResultUrl ? (
                <video
                  src={t2vResultUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full h-full max-h-[340px] rounded-xl object-contain"
                />
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/30 border border-cyan-400/35 flex items-center justify-center mb-4">
                    <Film className="w-8 h-8 text-cyan-300" />
                  </div>
                  <p className="text-sm font-semibold text-white">
                    Ready to Render in {t2vStyle} ({t2vAspect} • {t2vDuration}s)
                  </p>
                  <p className="text-xs text-[#9FB0D4] max-w-sm mt-2 leading-relaxed">
                    EPIC AI STUDIO never fakes AI video outputs. Connect Fal AI, Replicate, or Runway in `.env` to generate real diffusion videos, or use the Music-to-Video & Timeline Editor for instant browser video exports.
                  </p>
                  {t2vJobNote && (
                    <p className="mt-3 text-xs font-mono text-cyan-300 bg-cyan-500/10 px-3 py-2 rounded-lg border border-cyan-400/30">
                      {t2vJobNote}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-[#8FA3CE] pt-2 border-t border-white/10">
              <span>Formats supported: 9:16 Reels • 16:9 Cinema • 1:1 Feed</span>
              <button
                type="button"
                onClick={() => {
                  saveLocalProject({
                    title: `Text-to-Video: ${t2vPrompt.slice(0, 32)}`,
                    toolId: "text-to-video",
                    category: "video",
                    style: t2vStyle,
                    aspectRatio: t2vAspect,
                    thumbnailUrl: "/images/hero-cinema.jpg",
                    notes: t2vPrompt,
                    state: { t2vPrompt, t2vStyle, t2vDuration, t2vAspect },
                  });
                  onProjectSaved?.();
                  showToast("Saved prompt project to My Projects!", "success");
                }}
                className="text-cyan-300 hover:text-white inline-flex items-center gap-1 font-medium"
              >
                <Save className="w-3.5 h-3.5" />
                Save Prompt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === C. IMAGE TO VIDEO === */}
      {activeTab === "image-to-video" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-5">
            <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-fuchsia-400" />
              Image to Video & Camera Motion
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Romantic Rain", src: "/images/sample-romantic.jpg" },
                { label: "Fantasy Citadel", src: "/images/sample-fantasy.jpg" },
                { label: "Neon Monolith", src: "/images/hero-cinema.jpg" },
              ].map((sample) => (
                <button
                  key={sample.src}
                  type="button"
                  onClick={() => {
                    setI2vImageSrc(sample.src);
                    setI2vImageName(sample.label);
                  }}
                  className={`rounded-xl overflow-hidden border text-left transition-all ${
                    i2vImageSrc === sample.src
                      ? "border-cyan-400 ring-2 ring-cyan-400/30"
                      : "border-white/15 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    src={sample.src}
                    alt={sample.label}
                    className="w-full h-20 object-cover"
                  />
                  <div className="px-2 py-1 text-[11px] font-medium text-white bg-[#080D20]">
                    {sample.label}
                  </div>
                </button>
              ))}
            </div>

            <label className="block rounded-xl border border-dashed border-violet-400/40 hover:border-cyan-400/60 bg-[#080D20] p-4 text-center cursor-pointer">
              <Upload className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
              <span className="text-xs text-white font-medium block">
                Upload your own image (PNG, JPG, WEBP) — Active: {i2vImageName}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setI2vImageSrc(URL.createObjectURL(f));
                    setI2vImageName(f.name);
                  }
                }}
              />
            </label>

            <div>
              <label className="text-xs text-[#A5B4D4] block mb-1.5">
                Animation & Camera Prompt
              </label>
              <textarea
                rows={3}
                value={i2vPrompt}
                onChange={(e) => setI2vPrompt(e.target.value)}
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CAMERA_MOTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setI2vMotion(m.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    i2vMotion === m.id
                      ? "bg-fuchsia-600/20 border-cyan-400/60 text-white"
                      : "bg-[#0A1026] border-white/10 text-[#A5B4D4]"
                  }`}
                >
                  <div className="text-xs font-semibold">{m.label}</div>
                  <div className="text-[11px] opacity-75">{m.desc}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2.5 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={i2vPreserveSubject}
                  onChange={(e) => setI2vPreserveSubject(e.target.checked)}
                  className="accent-cyan-400 w-4 h-4 rounded"
                />
                <span>Preserve main subject lock</span>
              </label>
              <div className="flex items-center gap-1.5">
                {(["9:16", "16:9", "1:1"] as AspectRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setI2vAspect(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono ${
                      i2vAspect === r
                        ? "bg-cyan-500/25 border border-cyan-400/60 text-cyan-200"
                        : "bg-white/5 border border-white/10 text-[#9FB0D4]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleGenerateImageToVideo}
                className="btn-epic-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Generate AI Image-to-Video
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleExportI2vCanvasMotion}
                className="btn-epic-secondary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                Record Camera Motion (WebM)
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-base font-semibold text-white">
                Live Camera Motion Preview ({i2vAspect})
              </h4>
              <button
                type="button"
                onClick={() => setI2vCameraActive((p) => !p)}
                className="px-3 py-1 rounded-lg text-xs bg-white/10 text-cyan-200 inline-flex items-center gap-1.5"
              >
                {i2vCameraActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {i2vCameraActive ? "Pause Motion" : "Play Motion"}
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-violet-500/35 bg-[#05060D] flex items-center justify-center">
              <canvas
                ref={i2vCanvasRef}
                width={aspectCanvasDims(i2vAspect).w}
                height={aspectCanvasDims(i2vAspect).h}
                className="w-full h-auto max-h-[420px] object-contain"
              />
            </div>

            {i2vMotionUrl && (
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3">
                <div className="flex items-center justify-between text-xs text-emerald-200 mb-2">
                  <span className="font-semibold">Animated Motion Video Ready</span>
                  <a href={i2vMotionUrl} download="epic-image-motion.webm" className="underline">
                    Download WebM
                  </a>
                </div>
                <video src={i2vMotionUrl} controls className="w-full max-h-48 rounded-lg bg-black" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* === D. VIDEO TO VIDEO === */}
      {activeTab === "video-to-video" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-5">
            <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              Video to Video Style & Enhancement
            </h3>

            <label className="block rounded-xl border-2 border-dashed border-violet-400/40 hover:border-cyan-400/60 bg-[#080D20] p-6 text-center cursor-pointer">
              <Upload className="w-7 h-7 text-cyan-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-white block">
                {v2vFileName || "Upload MP4, WEBM, or MOV footage"}
              </span>
              <span className="text-xs text-[#8FA3CE] mt-1 block">
                Up to 50 MB • Live cinematic LUT preview & neural restyle API
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleVideoUpload(f);
                }}
              />
            </label>

            <div>
              <label className="text-xs text-[#A5B4D4] block mb-1.5">
                Target Visual Transformation Prompt
              </label>
              <textarea
                rows={3}
                value={v2vPrompt}
                onChange={(e) => setV2vPrompt(e.target.value)}
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs text-[#A5B4D4] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-violet-400" />
                Live Cinematic Color Grade Preview
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {VIDEO_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setV2vFilter(f.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                      v2vFilter === f.id
                        ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200"
                        : "bg-[#0A1026] border-white/10 text-[#A5B4D4]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={v2vEnhance}
                onChange={(e) => setV2vEnhance(e.target.checked)}
                className="accent-cyan-400 w-4 h-4"
              />
              <span>Enable AI clarity & sharpness enhancement</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleRunVideoToVideoApi}
                className="btn-epic-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Run AI Video-to-Video
              </button>
              <button
                type="button"
                disabled={busy || !v2vUrl}
                onClick={handleServerFfmpegEnhance}
                className="btn-epic-secondary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Film className="w-4 h-4 text-cyan-400" />
                FFmpeg Server Enhance
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
            <h4 className="font-display text-base font-semibold text-white">
              Real-Time Filtered Video Monitor
            </h4>
            <div className="min-h-[300px] rounded-2xl border border-violet-400/30 bg-[#05060D] flex items-center justify-center overflow-hidden p-3">
              {v2vUrl ? (
                <video
                  src={v2vUrl}
                  controls
                  loop
                  className="w-full max-h-[360px] rounded-xl object-contain transition-all"
                  style={{
                    filter:
                      VIDEO_FILTERS.find((f) => f.id === v2vFilter)?.css ||
                      "none",
                  }}
                />
              ) : (
                <div className="text-center p-6">
                  <Film className="w-10 h-10 text-violet-400 mx-auto mb-3" />
                  <p className="text-sm font-medium text-white">
                    Upload a video clip to preview live cinematic LUTs
                  </p>
                  <p className="text-xs text-[#9FB0D4] mt-1">
                    Switch between Cyberpunk Neon, Teal & Orange, Midnight Noir, and Crystal HDR live.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
