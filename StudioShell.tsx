"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Video,
  Camera,
  Mic,
  Film,
  Zap,
  Cpu,
  HardDrive,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  BookOpen,
} from "lucide-react";
import {
  ALL_STUDIO_TOOLS,
  STUDIO_CATEGORIES,
  StudioCategory,
  StudioToolId,
  SystemStatusResponse,
} from "@/lib/studio-types";
import { VideoCreationStudio } from "./VideoCreationStudio";
import { PhotoStudio, PhotoToolId } from "./PhotoStudio";
import { AudioVoiceStudio, AudioToolId } from "./AudioVoiceStudio";
import { VideoEditorStudio } from "./VideoEditorStudio";
import { QuickToolsStudio, QuickToolId } from "./QuickToolsStudio";

interface StudioShellProps {
  initialTool?: StudioToolId;
}

function getCategoryForTool(toolId: StudioToolId): StudioCategory {
  const found = ALL_STUDIO_TOOLS.find((t) => t.id === toolId);
  return found?.category || "video";
}

const CATEGORY_ICONS: Record<StudioCategory, React.ReactNode> = {
  video: <Video className="w-4 h-4" />,
  photo: <Camera className="w-4 h-4" />,
  audio: <Mic className="w-4 h-4" />,
  editor: <Film className="w-4 h-4" />,
  quick: <Zap className="w-4 h-4" />,
};

export function StudioShell({ initialTool = "music-to-video" }: StudioShellProps) {
  const router = useRouter();
  const [activeTool, setActiveTool] = useState<StudioToolId>(initialTool);
  const [activeCategory, setActiveCategory] = useState<StudioCategory>(
    getCategoryForTool(initialTool)
  );
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    setActiveTool(initialTool);
    setActiveCategory(getCategoryForTool(initialTool));
  }, [initialTool]);

  const fetchStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSystemStatus(data);
      }
    } catch {
      // ignore
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  const selectTool = useCallback(
    (toolId: StudioToolId, pushUrl = true) => {
      setActiveTool(toolId);
      setActiveCategory(getCategoryForTool(toolId));
      if (pushUrl) {
        router.replace(`/studio/${toolId}`, { scroll: false });
      }
    },
    [router]
  );

  const handlePhotoToolChange = useCallback(
    (t: PhotoToolId) => selectTool(t as StudioToolId),
    [selectTool]
  );

  const handleAudioToolChange = useCallback(
    (t: AudioToolId) => selectTool(t as StudioToolId),
    [selectTool]
  );

  const handleQuickToolChange = useCallback(
    (t: QuickToolId) => selectTool(t as StudioToolId),
    [selectTool]
  );

  const handleCategorySwitch = (cat: StudioCategory) => {
    setActiveCategory(cat);
    const meta = STUDIO_CATEGORIES.find((c) => c.id === cat);
    if (meta) {
      selectTool(meta.defaultTool);
    }
  };

  const handleProjectSaved = () => {
    setSavedBanner("Saved locally in your browser! Open My Projects to manage or export.");
    setTimeout(() => setSavedBanner(null), 4500);
  };

  const currentToolDef =
    ALL_STUDIO_TOOLS.find((t) => t.id === activeTool) || ALL_STUDIO_TOOLS[0];

  return (
    <div className="pt-[88px] pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Studio Header & Live API Status Strip */}
        <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Free Direct Access • No Login
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-violet-500/15 border border-violet-400/35 text-violet-200">
                  <Cpu className="w-3.5 h-3.5 text-cyan-300" />
                  {statusLoading
                    ? "Checking AI Engines..."
                    : `${systemStatus?.connectedServices ?? 0}/${systemStatus?.totalServices ?? 8} AI APIs Connected`}
                </span>
                {systemStatus && (
                  <span className="text-[11px] font-mono text-[#9FB0D4]">
                    Free-tier quota: {systemStatus.freeTierLimits.remainingThisHour}/
                    {systemStatus.freeTierLimits.aiRequestsPerHour} AI calls left this hr
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {currentToolDef.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#A5B4D4]">
                {currentToolDef.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={fetchStatus}
                className="btn-epic-secondary px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                title="Refresh server AI API readiness"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${statusLoading ? "animate-spin" : ""}`} />
                <span>Refresh APIs</span>
              </button>
              <Link
                href="/guide"
                className="btn-epic-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>How to Use</span>
              </Link>
              <Link
                href="/projects"
                className="btn-epic-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <HardDrive className="w-3.5 h-3.5 text-violet-400" />
                <span>My Projects</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Primary 5 Studio Category Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {STUDIO_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySwitch(cat.id)}
                  className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col gap-1 ${
                    isSelected
                      ? "bg-gradient-to-br from-violet-600/35 via-blue-600/25 to-cyan-500/20 border-cyan-400/65 shadow-[0_10px_28px_rgba(124,58,237,0.3)]"
                      : "bg-[#080D22]/85 border-white/10 hover:border-violet-400/45 hover:bg-[#0D1533]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`p-1.5 rounded-lg ${
                        isSelected
                          ? "bg-cyan-400/20 text-cyan-300"
                          : "bg-violet-500/15 text-violet-300"
                      }`}
                    >
                      {CATEGORY_ICONS[cat.id]}
                    </span>
                    <span className="font-display text-sm font-bold text-white">
                      {cat.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#9FB0D4] line-clamp-1">
                    {cat.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {savedBanner && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-2.5 text-xs text-emerald-200 flex items-center justify-between gap-2">
              <span>{savedBanner}</span>
              <Link href="/projects" className="underline font-semibold shrink-0">
                Open My Projects →
              </Link>
            </div>
          )}
        </div>

        {/* Active Studio Workspace */}
        {(activeCategory === "video") && (
          <VideoCreationStudio
            initialTool={
              activeTool === "text-to-video" ||
              activeTool === "image-to-video" ||
              activeTool === "video-to-video"
                ? activeTool
                : "music-to-video"
            }
            onToolChange={(t) => selectTool(t)}
            onProjectSaved={handleProjectSaved}
          />
        )}

        {(activeCategory === "photo") && (
          <PhotoStudio
            initialTool={activeTool as PhotoToolId}
            onToolChange={handlePhotoToolChange}
            onProjectSaved={handleProjectSaved}
          />
        )}

        {(activeCategory === "audio") && (
          <AudioVoiceStudio
            initialTool={activeTool as AudioToolId}
            onToolChange={handleAudioToolChange}
            onProjectSaved={handleProjectSaved}
          />
        )}

        {(activeCategory === "editor") && (
          <VideoEditorStudio onProjectSaved={handleProjectSaved} />
        )}

        {(activeCategory === "quick") && (
          <QuickToolsStudio
            initialTool={activeTool as QuickToolId}
            onToolChange={handleQuickToolChange}
          />
        )}

        {/* Transparent Local Storage & Free-Tier Disclosure Bar */}
        <div className="rounded-2xl bg-[#090F26]/90 border border-blue-400/20 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A5B4D4]">
          <div className="flex items-start gap-2.5">
            <HardDrive className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p>
              <strong className="text-white">Local-First Privacy:</strong> Your
              projects are saved in this browser&apos;s local storage — clearing
              browser data may remove locally saved projects. Export{" "}
              <code className="text-cyan-300">.epic.json</code> backups anytime in{" "}
              <Link href="/projects" className="text-cyan-300 underline">
                My Projects
              </Link>
              . Temporary server uploads expire automatically after{" "}
              {systemStatus?.tempStorage.ttlMinutes ?? 60} minutes.
            </p>
          </div>
          <Link
            href="/about#api-status"
            className="text-violet-300 hover:text-cyan-300 font-semibold shrink-0"
          >
            View API Setup Guide →
          </Link>
        </div>
      </div>
    </div>
  );
}
