"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Scissors,
  Plus,
  Download,
  Upload,
  Sparkles,
  RotateCcw,
  Shuffle,
  Grid,
  Save,
  Trash2,
  SkipBack,
  SkipForward,
  Layers,
  Music,
  Type,
  Film,
  ChevronLeft,
  ChevronRight,
  Volume2,
} from "lucide-react";
import {
  AspectRatio,
  TimelineClip,
  SubtitleCue,
  VideoStyle,
  ApiSetupAlert,
  triggerBrowserDownload,
} from "@/lib/studio-types";
import {
  ApiSetupBanner,
  ProgressIndicator,
  StatusToast,
} from "@/components/ApiStatusBanner";
import { saveLocalProject } from "@/lib/local-projects";

interface VideoEditorStudioProps {
  onProjectSaved?: () => void;
}

const INITIAL_CLIPS: TimelineClip[] = [
  {
    id: "clip-1",
    title: "Monolith Horizon Intro",
    type: "image",
    src: "/images/hero-cinema.jpg",
    start: 0,
    duration: 4,
    trimStart: 0,
    speed: 1,
    filter: "cyberpunk",
    transition: "crossfade",
    styleLabel: "Cinematic",
  },
  {
    id: "clip-2",
    title: "Starlight Citadel",
    type: "image",
    src: "/images/sample-fantasy.jpg",
    start: 4,
    duration: 4,
    trimStart: 0,
    speed: 1,
    filter: "dreamy",
    transition: "neon-flash",
    styleLabel: "Fantasy",
  },
  {
    id: "clip-3",
    title: "Midnight Rain Finale",
    type: "image",
    src: "/images/sample-romantic.jpg",
    start: 8,
    duration: 4,
    trimStart: 0,
    speed: 1,
    filter: "teal-orange",
    transition: "dip-black",
    styleLabel: "Romantic",
  },
];

const INITIAL_SUBTITLES: SubtitleCue[] = [
  {
    id: "sub-1",
    start: 0.2,
    end: 3.8,
    text: "CREATE CINEMATIC STORIES WITH EPIC AI STUDIO",
    color: "#FFFFFF",
    position: "bottom",
  },
  {
    id: "sub-2",
    start: 4.1,
    end: 7.8,
    text: "TRIM, MERGE, GRADE & SYNC MUSIC IN ONE PLACE",
    color: "#22D3EE",
    position: "bottom",
  },
  {
    id: "sub-3",
    start: 8.1,
    end: 11.8,
    text: "EXPORT 9:16 REELS • 16:9 CINEMA • 1:1 POSTS",
    color: "#F472B6",
    position: "bottom",
  },
];

const FILTER_PRESETS: Record<string, string> = {
  original: "",
  cyberpunk: "contrast(1.18) saturate(1.42) hue-rotate(-10deg)",
  "teal-orange": "contrast(1.15) saturate(1.26) sepia(0.14)",
  noir: "grayscale(0.88) contrast(1.32)",
  dreamy: "contrast(1.06) saturate(1.3) brightness(1.08)",
};

export function VideoEditorStudio({ onProjectSaved }: VideoEditorStudioProps) {
  const [clips, setClips] = useState<TimelineClip[]>(INITIAL_CLIPS);
  const [subtitles, setSubtitles] = useState<SubtitleCue[]>(INITIAL_SUBTITLES);
  const [selectedClipId, setSelectedClipId] = useState<string>(INITIAL_CLIPS[0].id);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");

  // Playback & transport state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [showGuides, setShowGuides] = useState(true);

  // Live Global / Selected Clip Adjustments (permanently visible control dock)
  const [brightness, setBrightness] = useState(102);
  const [contrast, setContrast] = useState(110);
  const [saturation, setSaturation] = useState(116);
  const [vignette, setVignette] = useState(32);
  const [speed, setSpeed] = useState(1.0);
  const [musicVolume, setMusicVolume] = useState(75);
  const [voiceVolume, setVoiceVolume] = useState(90);
  const [musicName, setMusicName] = useState<string>("Studio Ambient Synth Bed");
  const [voiceName, setVoiceName] = useState<string>("Hindi/English Narration Slot");
  const [newSubText, setNewSubText] = useState("");

  const [apiAlert, setApiAlert] = useState<ApiSetupAlert | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" | "info" } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const videoCacheRef = useRef<Record<string, HTMLVideoElement>>({});
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const playheadRef = useRef(0);
  const isPlayingRef = useRef(false);
  const busyRef = useRef(false);
  const speedRef = useRef(1.0);
  const totalDurationRef = useRef(12);
  const renderFnRef = useRef<(timeSec: number) => void>(() => {});

  const totalDuration = Math.max(
    2,
    clips.reduce((sum, c) => sum + c.duration, 0)
  );
  const selectedClip = clips.find((c) => c.id === selectedClipId) || clips[0];

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    totalDurationRef.current = totalDuration;
  }, [totalDuration]);

  const showToast = (msg: string, tone: "success" | "error" | "info" = "success") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4200);
  };

  // Preload images & videos for smooth canvas compositing
  useEffect(() => {
    clips.forEach((clip) => {
      if (clip.type === "image" && !imageCacheRef.current[clip.src]) {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.src = clip.src;
        imageCacheRef.current[clip.src] = img;
      } else if (clip.type === "video" && !videoCacheRef.current[clip.src]) {
        const vid = document.createElement("video");
        vid.src = clip.src;
        vid.muted = true;
        vid.playsInline = true;
        vid.crossOrigin = "anonymous";
        vid.preload = "auto";
        videoCacheRef.current[clip.src] = vid;
      }
    });
  }, [clips]);

  const getActiveClipAt = useCallback(
    (timeSec: number) => {
      let acc = 0;
      for (let i = 0; i < clips.length; i++) {
        const c = clips[i];
        if (timeSec >= acc && timeSec <= acc + c.duration) {
          return {
            clip: c,
            localTime: timeSec - acc,
            index: i,
          };
        }
        acc += c.duration;
      }
      return clips.length > 0
        ? {
            clip: clips[clips.length - 1],
            localTime: clips[clips.length - 1].duration,
            index: clips.length - 1,
          }
        : null;
    },
    [clips]
  );

  const renderEditorFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w =
        aspectRatio === "9:16" ? 540 : aspectRatio === "1:1" ? 720 : 960;
      const h =
        aspectRatio === "9:16" ? 960 : aspectRatio === "1:1" ? 720 : 540;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.fillStyle = "#05060D";
      ctx.fillRect(0, 0, w, h);

      const active = getActiveClipAt(timeSec);
      if (active) {
        const { clip, localTime } = active;
        const norm = Math.min(1, Math.max(0, localTime / Math.max(0.1, clip.duration)));
        const presetFilter = FILTER_PRESETS[clip.filter] || "";
        const combinedFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ${presetFilter}`.trim();

        ctx.save();
        ctx.filter = combinedFilter;

        // Transition easing near clip edges (first/last 0.45s)
        let alpha = 1;
        let slideX = 0;
        const edgeWindow = Math.min(0.45, clip.duration * 0.25);
        if (clip.transition === "crossfade" || clip.transition === "dip-black") {
          if (localTime < edgeWindow) {
            alpha = localTime / edgeWindow;
          } else if (clip.duration - localTime < edgeWindow) {
            alpha = (clip.duration - localTime) / edgeWindow;
          }
        } else if (clip.transition === "slide") {
          if (localTime < edgeWindow) {
            slideX = (1 - localTime / edgeWindow) * w * 0.35;
          }
        }
        ctx.globalAlpha = Math.max(0.05, Math.min(1, alpha));

        // Subtle Ken Burns motion for images
        const zoom = clip.type === "image" ? 1.03 + norm * 0.09 : 1;

        if (clip.type === "image") {
          const img = imageCacheRef.current[clip.src];
          if (img && img.complete && img.naturalWidth > 0) {
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const canRatio = w / h;
            let dw = w;
            let dh = h;
            if (imgRatio > canRatio) {
              dh = h;
              dw = h * imgRatio;
            } else {
              dw = w;
              dh = w / imgRatio;
            }
            const fw = dw * zoom;
            const fh = dh * zoom;
            ctx.drawImage(img, (w - fw) / 2 + slideX, (h - fh) / 2, fw, fh);
          }
        } else if (clip.type === "video") {
          const vid = videoCacheRef.current[clip.src];
          if (vid && vid.readyState >= 2) {
            vid.playbackRate = speed;
            if (isPlaying && vid.paused) {
              void vid.play().catch(() => {});
            } else if (!isPlaying && !vid.paused) {
              vid.pause();
            }
            const vidRatio = vid.videoWidth / Math.max(1, vid.videoHeight);
            const canRatio = w / h;
            let dw = w;
            let dh = h;
            if (vidRatio > canRatio) {
              dh = h;
              dw = h * vidRatio;
            } else {
              dw = w;
              dh = w / vidRatio;
            }
            ctx.drawImage(vid, (w - dw) / 2 + slideX, (h - dh) / 2, dw, dh);
          }
        }
        ctx.restore();

        // Neon Flash transition accent
        if (
          clip.transition === "neon-flash" &&
          localTime < Math.min(0.32, clip.duration * 0.2)
        ) {
          const flashAlpha = (1 - localTime / 0.32) * 0.42;
          const grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, `rgba(168, 85, 247, ${flashAlpha})`);
          grad.addColorStop(1, `rgba(34, 211, 238, ${flashAlpha})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Vignette
      if (vignette > 0) {
        const vig = ctx.createRadialGradient(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.28,
          w / 2,
          h / 2,
          Math.max(w, h) * 0.74
        );
        vig.addColorStop(0, "transparent");
        vig.addColorStop(1, `rgba(4, 6, 16, ${(vignette / 100) * 0.82})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }

      // Active Synchronized Subtitle Overlay
      const activeSub = subtitles.find(
        (s) => timeSec >= s.start && timeSec <= s.end
      );
      if (activeSub && activeSub.text.trim()) {
        ctx.save();
        ctx.font = `700 ${Math.round(Math.min(w, h) * 0.048)}px sans-serif`;
        ctx.textAlign = "center";
        const maxW = w * 0.84;
        const words = activeSub.text.split(" ");
        const lines: string[] = [];
        let line = "";
        words.forEach((word) => {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > maxW && line) {
            lines.push(line);
            line = word;
          } else {
            line = test;
          }
        });
        if (line) lines.push(line);

        const lh = Math.round(Math.min(w, h) * 0.062);
        const baseY =
          activeSub.position === "top"
            ? h * 0.14
            : activeSub.position === "center"
              ? h * 0.5
              : h * 0.84;

        ctx.fillStyle = "rgba(6, 9, 22, 0.72)";
        ctx.fillRect(
          w * 0.07,
          baseY - lh * 0.8,
          w * 0.86,
          lines.length * lh + 18
        );

        ctx.shadowColor = activeSub.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = activeSub.color;
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, w / 2, baseY + idx * lh);
        });
        ctx.restore();
      }

      // Optional Safe-Zone & Rule-of-Thirds Composition Grid (preview aid)
      if (showGuides && !busy) {
        ctx.save();
        ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(w / 3, 0);
        ctx.lineTo(w / 3, h);
        ctx.moveTo((w * 2) / 3, 0);
        ctx.lineTo((w * 2) / 3, h);
        ctx.moveTo(0, h / 3);
        ctx.lineTo(w, h / 3);
        ctx.moveTo(0, (h * 2) / 3);
        ctx.lineTo(w, (h * 2) / 3);
        ctx.stroke();
        ctx.strokeStyle = "rgba(139, 92, 246, 0.32)";
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88);
        ctx.restore();
      }
    },
    [
      aspectRatio,
      getActiveClipAt,
      brightness,
      contrast,
      saturation,
      vignette,
      speed,
      isPlaying,
      subtitles,
      showGuides,
      busy,
    ]
  );

  useEffect(() => {
    renderFnRef.current = renderEditorFrame;
  }, [renderEditorFrame]);

  // Single uninterrupted RAF loop synced with refs
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (isPlayingRef.current && !busyRef.current) {
        let next = playheadRef.current + dt * speedRef.current;
        if (next >= totalDurationRef.current) {
          next = 0;
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
        playheadRef.current = next;
        if (now - lastUiSync > 90) {
          lastUiSync = now;
          setPlayhead(next);
        }
      }

      if (!busyRef.current) {
        renderFnRef.current(playheadRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Re-sequence clip start times whenever clips change
  const normalizeClips = (items: TimelineClip[]) => {
    let cursor = 0;
    return items.map((c) => {
      const updated = { ...c, start: Number(cursor.toFixed(2)) };
      cursor += c.duration;
      return updated;
    });
  };

  const handleSplitClipAtPlayhead = () => {
    const active = getActiveClipAt(playhead);
    if (!active) return;
    const { clip, localTime, index } = active;
    if (localTime < 0.6 || clip.duration - localTime < 0.6) {
      showToast("Move the playhead at least 0.6s inside a clip to split/cut.", "info");
      return;
    }

    const firstHalf: TimelineClip = {
      ...clip,
      duration: Number(localTime.toFixed(2)),
    };
    const secondHalf: TimelineClip = {
      ...clip,
      id: `clip-split-${Date.now()}`,
      title: `${clip.title} (Cut 2)`,
      trimStart: Number((clip.trimStart + localTime).toFixed(2)),
      duration: Number((clip.duration - localTime).toFixed(2)),
    };

    const next = [...clips];
    next.splice(index, 1, firstHalf, secondHalf);
    setClips(normalizeClips(next));
    setSelectedClipId(secondHalf.id);
    showToast("Clip trimmed & split cleanly at playhead!", "success");
  };

  const handleAddDemoClip = () => {
    const samples = [
      { title: "Product Rim Shot", src: "/images/sample-product.jpg", style: "3D" as VideoStyle },
      { title: "Neon Skyline", src: "/images/hero-cinema.jpg", style: "Cinematic" as VideoStyle },
      { title: "Starlight Temple", src: "/images/sample-fantasy.jpg", style: "Fantasy" as VideoStyle },
    ];
    const pick = samples[clips.length % samples.length];
    const newClip: TimelineClip = {
      id: `clip-${Date.now()}`,
      title: pick.title,
      type: "image",
      src: pick.src,
      start: totalDuration,
      duration: 3.5,
      trimStart: 0,
      speed: 1,
      filter: "cyberpunk",
      transition: "crossfade",
      styleLabel: pick.style,
    };
    const next = normalizeClips([...clips, newClip]);
    setClips(next);
    setSelectedClipId(newClip.id);
    showToast("Merged new clip onto Video Track!", "success");
  };

  const handleUploadVideoClip = (file: File) => {
    const url = URL.createObjectURL(file);
    const newClip: TimelineClip = {
      id: `clip-vid-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      type: "video",
      src: url,
      start: totalDuration,
      duration: 6,
      trimStart: 0,
      speed: 1,
      filter: "original",
      transition: "crossfade",
      styleLabel: "Realistic",
    };
    const next = normalizeClips([...clips, newClip]);
    setClips(next);
    setSelectedClipId(newClip.id);
    showToast(`Added "${file.name}" to timeline!`, "success");
  };

  const handleUploadAudioTrack = (file: File, target: "music" | "voice") => {
    const url = URL.createObjectURL(file);
    if (target === "music") {
      setMusicName(file.name);
      if (musicAudioRef.current) {
        musicAudioRef.current.src = url;
        musicAudioRef.current.volume = musicVolume / 100;
      }
      showToast(`Loaded background music: ${file.name}`, "success");
    } else {
      setVoiceName(file.name);
      showToast(`Loaded voiceover track: ${file.name}`, "success");
    }
  };

  const handleMoveClip = (id: string, dir: -1 | 1) => {
    const idx = clips.findIndex((c) => c.id === id);
    if (idx < 0 || idx + dir < 0 || idx + dir >= clips.length) return;
    const next = [...clips];
    const [item] = next.splice(idx, 1);
    next.splice(idx + dir, 0, item);
    setClips(normalizeClips(next));
  };

  const handleAddSubtitle = () => {
    const text = newSubText.trim() || "NEW CINEMATIC SUBTITLE";
    const start = Number(playhead.toFixed(1));
    const end = Number(Math.min(totalDuration, start + 3).toFixed(1));
    const cue: SubtitleCue = {
      id: `sub-${Date.now()}`,
      start,
      end: Math.max(start + 1, end),
      text,
      color: "#FFFFFF",
      position: "bottom",
    };
    setSubtitles((prev) => [...prev, cue]);
    setNewSubText("");
    showToast("Added synchronized subtitle cue to Text Track!", "success");
  };

  const handleExportBrowserVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      showToast("Browser MediaRecorder video export is unavailable here.", "error");
      return;
    }

    setBusy(true);
    setIsPlaying(false);
    setProgress(8);
    setProgressLabel(`Rendering & encoding ${aspectRatio} video (${totalDuration.toFixed(1)}s)...`);

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4_500_000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.start();
      playheadRef.current = 0;
      setPlayhead(0);
      const startedAt = performance.now();

      await new Promise<void>((resolve) => {
        const timer = setInterval(() => {
          const elapsed = ((performance.now() - startedAt) / 1000) * speed;
          const clamped = Math.min(totalDuration, elapsed);
          const pct = Math.min(98, (clamped / totalDuration) * 100);
          setProgress(pct);
          playheadRef.current = clamped;
          setPlayhead(clamped);
          renderFnRef.current(clamped);
          if (elapsed >= totalDuration) {
            clearInterval(timer);
            resolve();
          }
        }, 33);
      });

      recorder.stop();
      await new Promise<void>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          const ext = mimeType.includes("mp4") ? "mp4" : "webm";
          triggerBrowserDownload(
            blob,
            `epic-studio-edit-${aspectRatio.replace(":", "x")}.${ext}`
          );
          resolve();
        };
      });

      setProgress(100);
      showToast("Exported composite timeline video directly to your device!", "success");
    } catch {
      showToast("Video export failed. Try again with a shorter duration.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleCheckServerFfmpegMp4 = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(35);
    setProgressLabel("Checking server FFmpeg engine for MP4 transcoding...");
    try {
      const res = await fetch("/api/media/ffmpeg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "export-mp4",
          uploadId: "timeline-export",
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok && data.code === "API_SETUP_REQUIRED") {
        setApiAlert(data);
        showToast(
          "Use 'Export Video (Browser)' right beside it for instant client-side video download!",
          "info"
        );
      }
    } catch {
      showToast("Could not reach server FFmpeg API.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleResetEditor = () => {
    setClips(INITIAL_CLIPS);
    setSubtitles(INITIAL_SUBTITLES);
    setAspectRatio("16:9");
    setBrightness(102);
    setContrast(110);
    setSaturation(116);
    setVignette(32);
    setSpeed(1.0);
    setPlayhead(0);
    setIsPlaying(false);
    showToast("Reset timeline to studio starter sequence.", "info");
  };

  const handleRandomizeGrade = () => {
    const filters = Object.keys(FILTER_PRESETS);
    const transitions: TimelineClip["transition"][] = [
      "crossfade",
      "dip-black",
      "neon-flash",
      "slide",
    ];
    setClips((prev) =>
      prev.map((c) => ({
        ...c,
        filter: filters[Math.floor(Math.random() * filters.length)],
        transition: transitions[Math.floor(Math.random() * transitions.length)],
      }))
    );
    setBrightness(96 + Math.floor(Math.random() * 20));
    setContrast(106 + Math.floor(Math.random() * 26));
    setSaturation(105 + Math.floor(Math.random() * 38));
    showToast("Applied randomized cinema LUTs & transitions!", "info");
  };

  return (
    <div className="space-y-5">
      <ApiSetupBanner alert={apiAlert} onDismiss={() => setApiAlert(null)} />
      <ProgressIndicator active={busy} label={progressLabel} progress={progress} />
      <StatusToast message={toast?.msg || null} tone={toast?.tone} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Live Preview Monitor & Multi-Track Timeline */}
        <div className="xl:col-span-8 space-y-4">
          {/* Preview Stage */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Film className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    Multi-Track Video Editing Studio
                  </h3>
                  <p className="text-[11px] font-mono text-[#9FB0D4]">
                    Timecode {playhead.toFixed(2)}s / {totalDuration.toFixed(2)}s • {speed.toFixed(2)}x Speed • {aspectRatio}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["16:9", "9:16", "1:1"] as AspectRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAspectRatio(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                      aspectRatio === r
                        ? "bg-cyan-500/25 border-cyan-400/60 text-cyan-100"
                        : "bg-[#080D20] border-white/10 text-[#9FB0D4]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowGuides((g) => !g)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border inline-flex items-center gap-1 ${
                    showGuides
                      ? "bg-violet-500/25 border-violet-400/50 text-violet-100"
                      : "bg-white/5 border-white/10 text-[#9FB0D4]"
                  }`}
                  title="Toggle Safe-Zone & Rule-of-Thirds Grid"
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Guides</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-violet-500/35 bg-[#04060E] flex items-center justify-center p-2 min-h-[300px]">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[420px] w-auto h-auto rounded-xl shadow-[0_18px_50px_rgba(0,0,0,0.85)]"
              />
            </div>

            {/* Transport Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setPlayhead(0);
                  }}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-[#B4C3E4] hover:text-white"
                  aria-label="Jump to start"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying((p) => {
                      const next = !p;
                      if (musicAudioRef.current && musicAudioRef.current.src) {
                        musicAudioRef.current.volume = musicVolume / 100;
                        if (next) void musicAudioRef.current.play().catch(() => {});
                        else musicAudioRef.current.pause();
                      }
                      return next;
                    });
                  }}
                  className="btn-epic-primary px-5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? "Pause" : "Play Preview"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setPlayhead((p) => Math.min(totalDuration, p + 1));
                  }}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-[#B4C3E4] hover:text-white"
                  aria-label="Step forward 1 second"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleSplitClipAtPlayhead}
                  className="btn-epic-secondary px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Scissors className="w-3.5 h-3.5 text-fuchsia-400" />
                  Trim / Cut Split
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleExportBrowserVideo}
                  className="btn-epic-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Video ({aspectRatio})
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCheckServerFfmpegMp4}
                  className="btn-epic-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Server FFmpeg MP4
                </button>
              </div>
            </div>
          </div>

          {/* Multi-Track Interactive Timeline */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                Multi-Track Timeline ({clips.length} Video Clips • {subtitles.length} Subtitles)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddDemoClip}
                  className="px-3 py-1.5 rounded-lg bg-violet-600/25 border border-violet-400/40 text-xs font-semibold text-white hover:bg-violet-600/40 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Merge Clip
                </button>
                <label className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/35 cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import Video</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadVideoClip(f);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Scrubber Slider */}
            <div className="space-y-1">
              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.05}
                value={playhead}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setIsPlaying(false);
                    playheadRef.current = val;
                    setPlayhead(val);
                  }}
                className="w-full epic-slider"
                aria-label="Timeline playhead scrubber"
              />
            </div>

            <div className="space-y-2.5 overflow-x-auto pb-1">
              {/* Track 1: Video Track */}
              <div className="rounded-xl bg-[#070B1A] border border-violet-500/25 p-3 space-y-2 min-w-[540px]">
                <div className="flex items-center justify-between text-[11px] text-violet-300 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5" /> VIDEO TRACK (Click to select • Trim / Reorder)
                  </span>
                  <span className="font-mono text-[#8FA3CE]">{totalDuration.toFixed(1)}s</span>
                </div>
                <div className="flex gap-2">
                  {clips.map((clip) => {
                    const widthPct = Math.max(16, (clip.duration / totalDuration) * 100);
                    const isSelected = clip.id === selectedClip?.id;
                    return (
                      <div
                        key={clip.id}
                        onClick={() => setSelectedClipId(clip.id)}
                        style={{ width: `${widthPct}%` }}
                        className={`rounded-xl p-2.5 cursor-pointer border transition-all relative overflow-hidden ${
                          isSelected
                            ? "bg-gradient-to-r from-violet-600/40 to-blue-600/35 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.28)]"
                            : "bg-[#101836] border-white/10 hover:border-violet-400/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-white truncate">
                            {clip.title}
                          </span>
                          <span className="text-[10px] font-mono text-cyan-300 shrink-0">
                            {clip.duration.toFixed(1)}s
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-1.5 text-[10px] text-[#9FB0D4]">
                          <span>{clip.transition}</span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveClip(clip.id, -1);
                              }}
                              className="p-0.5 hover:text-white"
                              title="Move Left"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveClip(clip.id, 1);
                              }}
                              className="p-0.5 hover:text-white"
                              title="Move Right"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                            {clips.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setClips((prev) =>
                                    normalizeClips(prev.filter((c) => c.id !== clip.id))
                                  );
                                }}
                                className="p-0.5 hover:text-rose-400"
                                title="Delete clip"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Track 2: Audio / Music & Voiceover Tracks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-[540px]">
                <div className="rounded-xl bg-[#070B1A] border border-emerald-400/25 p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5" /> Background Music Track
                    </div>
                    <div className="text-xs text-white truncate mt-0.5">{musicName}</div>
                  </div>
                  <label className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-[11px] text-emerald-100 cursor-pointer shrink-0">
                    Load MP3/WAV
                    <input
                      type="file"
                      accept="audio/mpeg,audio/wav"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAudioTrack(f, "music");
                      }}
                    />
                  </label>
                </div>

                <div className="rounded-xl bg-[#070B1A] border border-blue-400/25 p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-blue-300 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5" /> Voiceover Track
                    </div>
                    <div className="text-xs text-white truncate mt-0.5">{voiceName}</div>
                  </div>
                  <label className="px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-400/35 text-[11px] text-blue-100 cursor-pointer shrink-0">
                    Load VO
                    <input
                      type="file"
                      accept="audio/mpeg,audio/wav"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAudioTrack(f, "voice");
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Track 3: Text & Subtitles Track */}
              <div className="rounded-xl bg-[#070B1A] border border-fuchsia-400/25 p-3 space-y-2 min-w-[540px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-fuchsia-300 inline-flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5" /> TEXT & SUBTITLES TRACK
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newSubText}
                      onChange={(e) => setNewSubText(e.target.value)}
                      placeholder="Add subtitle at playhead..."
                      className="px-2.5 py-1 rounded-lg bg-[#050814] border border-white/15 text-xs text-white w-48"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubtitle}
                      className="px-2.5 py-1 rounded-lg bg-fuchsia-600/30 border border-fuchsia-400/40 text-xs font-semibold text-white hover:bg-fuchsia-600/45"
                    >
                      + Add
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {subtitles.map((sub) => (
                    <div
                      key={sub.id}
                      onClick={() => setPlayhead(sub.start)}
                      className="px-2.5 py-1 rounded-lg bg-fuchsia-500/15 border border-fuchsia-400/30 text-[11px] text-fuchsia-100 inline-flex items-center gap-2 cursor-pointer hover:border-cyan-400"
                    >
                      <span className="font-mono text-cyan-300">
                        {sub.start}s–{sub.end}s
                      </span>
                      <span className="max-w-[180px] truncate">{sub.text}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSubtitles((prev) => prev.filter((s) => s.id !== sub.id));
                        }}
                        className="text-fuchsia-300 hover:text-rose-400"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Permanently Visible Studio Inspector & Live Parameter Dock */}
        <div className="xl:col-span-4 glass-card rounded-2xl p-5 space-y-5 max-h-[820px] overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Live Clip & Color Inspector
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRandomizeGrade}
                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-fuchsia-300 hover:text-white"
                title="Randomize Grade & Transitions"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetEditor}
                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-cyan-300 hover:text-white"
                title="Reset Timeline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  saveLocalProject({
                    title: `Timeline Edit (${aspectRatio} • ${clips.length} clips)`,
                    toolId: "timeline-editor",
                    category: "editor",
                    style: selectedClip?.styleLabel || "Cinematic",
                    aspectRatio,
                    thumbnailUrl: clips[0]?.type === "image" ? clips[0].src : "/images/hero-cinema.jpg",
                    notes: `${clips.length} clips, ${subtitles.length} synced subtitles, ${speed}x speed.`,
                    state: { clips, subtitles, aspectRatio, brightness, contrast, saturation, speed },
                  });
                  onProjectSaved?.();
                  showToast("Saved multi-track timeline project locally!", "success");
                }}
                className="px-2.5 py-1.5 rounded-lg bg-violet-600/25 border border-violet-400/40 text-[11px] font-semibold text-violet-100 inline-flex items-center gap-1"
              >
                <Save className="w-3 h-3" />
                Save
              </button>
            </div>
          </div>

          {selectedClip && (
            <div className="rounded-xl bg-[#080D22] border border-violet-400/25 p-3.5 space-y-3">
              <div className="text-xs font-semibold text-white truncate">
                Selected Clip: {selectedClip.title}
              </div>

              {/* Clip Trim / Duration */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Clip Duration (Trim)</span>
                  <span className="font-mono text-cyan-300">{selectedClip.duration.toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={0.5}
                  value={selectedClip.duration}
                  onChange={(e) => {
                    const dur = Number(e.target.value);
                    setClips((prev) =>
                      normalizeClips(
                        prev.map((c) =>
                          c.id === selectedClip.id ? { ...c, duration: dur } : c
                        )
                      )
                    );
                  }}
                  className="w-full epic-slider"
                />
              </div>

              {/* Clip Transition */}
              <div className="space-y-1.5">
                <span className="text-xs text-[#A5B4D4] block">Transition Effect</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["crossfade", "dip-black", "neon-flash", "slide", "none"] as const).map(
                    (tr) => (
                      <button
                        key={tr}
                        type="button"
                        onClick={() =>
                          setClips((prev) =>
                            prev.map((c) =>
                              c.id === selectedClip.id ? { ...c, transition: tr } : c
                            )
                          )
                        }
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium capitalize border ${
                          selectedClip.transition === tr
                            ? "bg-violet-600/35 border-cyan-400/60 text-white"
                            : "bg-[#050814] border-white/10 text-[#9FB0D4]"
                        }`}
                      >
                        {tr}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Clip Filter LUT */}
              <div className="space-y-1.5">
                <span className="text-xs text-[#A5B4D4] block">Cinematic Filter / LUT</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.keys(FILTER_PRESETS).map((flt) => (
                    <button
                      key={flt}
                      type="button"
                      onClick={() =>
                        setClips((prev) =>
                          prev.map((c) =>
                            c.id === selectedClip.id ? { ...c, filter: flt } : c
                          )
                        )
                      }
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-medium capitalize border ${
                        selectedClip.filter === flt
                          ? "bg-cyan-500/25 border-cyan-400/60 text-cyan-100"
                          : "bg-[#050814] border-white/10 text-[#9FB0D4]"
                      }`}
                    >
                      {flt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Live Global Parameters (Speed, Color, Audio Mix) */}
          <div className="space-y-3">
            <span className="text-xs font-semibold text-white block">
              Playback Speed, Color Grade & Audio Mix
            </span>

            {[
              { label: "Speed Control (Slow-Mo / Fast)", val: speed, min: 0.25, max: 2.0, step: 0.05, unit: "x", set: setSpeed },
              { label: "Brightness", val: brightness, min: 60, max: 150, step: 1, unit: "%", set: setBrightness },
              { label: "Contrast", val: contrast, min: 60, max: 170, step: 1, unit: "%", set: setContrast },
              { label: "Saturation", val: saturation, min: 0, max: 200, step: 1, unit: "%", set: setSaturation },
              { label: "Cinematic Vignette", val: vignette, min: 0, max: 100, step: 1, unit: "%", set: setVignette },
              { label: "Background Music Volume", val: musicVolume, min: 0, max: 100, step: 1, unit: "%", set: setMusicVolume },
              { label: "Voiceover Volume", val: voiceVolume, min: 0, max: 100, step: 1, unit: "%", set: setVoiceVolume },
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
                  step={ctrl.step}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            ))}
          </div>

          <audio ref={musicAudioRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
