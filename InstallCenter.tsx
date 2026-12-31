"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Download,
  Smartphone,
  Monitor,
  Terminal,
  Container,
  Cloud,
  Copy,
  Check,
  CheckCircle2,
  Cpu,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  HardDrive,
  Sparkles,
  FileCode2,
  ArrowRight,
  Server,
} from "lucide-react";
import { SystemStatusResponse, triggerBrowserDownload } from "@/lib/studio-types";
import { MobileInstallWizard } from "./MobileInstallWizard";

type PlatformTab = "mobile" | "windows" | "maclinux" | "docker" | "cloud";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const CHECKLIST_KEY = "epic_ai_studio_install_checklist_v1";

const CHECKLIST_ITEMS = [
  { id: "node", label: "Install Node.js 20+ (or open as Mobile/Desktop PWA)", tag: "Required" },
  { id: "postgres", label: "Start local PostgreSQL 15+ or create free Neon DB URL", tag: "Required" },
  { id: "env", label: "Download & configure .env file with DATABASE_URL", tag: "Required" },
  { id: "deps", label: "Run npm install to download packages", tag: "Required" },
  { id: "schema", label: "Run npx drizzle-kit push --force to create tables", tag: "Required" },
  { id: "ffmpeg", label: "Optional: Install FFmpeg binary for server MP4 export", tag: "Optional" },
  { id: "keys", label: "Optional: Add Groq / OpenAI / Fal / ElevenLabs keys in .env", tag: "Optional" },
];

const DOWNLOAD_ARTIFACTS = [
  {
    id: "mobile-html",
    title: "Offline Mobile Studio (Zero 403 Error!)",
    filename: "EPIC-AI-STUDIO-Mobile-Offline.html",
    desc: "Single-file offline app! Open directly inside Android Chrome or iPhone Files — Music Video, Poster, Voiceover, Teleprompter & Collage work 100% offline with zero server.",
    badge: "Best for Mobile",
    accent: "from-emerald-600/30 to-cyan-500/20 border-emerald-400/50",
  },
  {
    id: "source-zip",
    title: "Complete Source Code Archive (ZIP)",
    filename: "epic-ai-studio-source.zip",
    desc: "Clean full-stack Next.js project (src/, public/, package.json, setup scripts, Docker, offline HTML — NO secrets/.env). Unzip & push directly to GitHub/Vercel.",
    badge: "Full Project",
    accent: "from-violet-600/30 to-fuchsia-500/20 border-violet-400/50",
  },
  {
    id: "setup-windows",
    title: "Windows One-Click Installer",
    filename: "install-epic-ai-studio.bat",
    desc: "Checks Node.js, opens .env setup, installs packages, pushes Drizzle schema & launches localhost:3000.",
    badge: "Windows 10/11",
    accent: "from-blue-600/25 to-cyan-500/15 border-blue-400/35",
  },
  {
    id: "setup-mac-linux",
    title: "macOS & Linux Installer Script",
    filename: "install-epic-ai-studio.sh",
    desc: "Automated bash setup checking Node 20+, PostgreSQL, FFmpeg, installing dependencies & starting the studio.",
    badge: "macOS / Linux",
    accent: "from-violet-600/25 to-fuchsia-500/15 border-violet-400/35",
  },
  {
    id: "env-template",
    title: "Environment Variables Template",
    filename: ".env.example",
    desc: "Fully documented template for DATABASE_URL, Groq, OpenAI, Fal, Replicate, ElevenLabs & TTL settings.",
    badge: "Config",
    accent: "from-emerald-600/25 to-cyan-500/15 border-emerald-400/35",
  },
  {
    id: "docker-compose",
    title: "Docker Compose Stack",
    filename: "docker-compose.yml",
    desc: "Spins up PostgreSQL 16 + EPIC AI STUDIO together with a single command and persistent database volume.",
    badge: "Docker",
    accent: "from-cyan-600/25 to-blue-600/15 border-cyan-400/35",
  },
  {
    id: "dockerfile",
    title: "Production Dockerfile (+ FFmpeg)",
    filename: "Dockerfile",
    desc: "Node 20 slim image pre-installed with FFmpeg so server-side MP4 export & video enhancement work out of the box.",
    badge: "Container",
    accent: "from-fuchsia-600/25 to-violet-600/15 border-fuchsia-400/35",
  },
  {
    id: "install-guide",
    title: "Offline Installation Handbook",
    filename: "EPIC-AI-STUDIO-INSTALL-GUIDE.md",
    desc: "Complete Markdown guide covering Android/iPhone PWA, Windows, macOS, Linux, Docker & Free Cloud hosting.",
    badge: "Handbook",
    accent: "from-amber-500/20 to-orange-500/10 border-amber-400/35",
  },
];

export function InstallCenter() {
  const [activeTab, setActiveTab] = useState<PlatformTab>("mobile");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<SystemStatusResponse | null>(null);
  const [healthOk, setHealthOk] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  // PWA Install prompt state
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const [pwaHint, setPwaHint] = useState<string | null>(null);

  // Client-side custom .env generator state (never sent to server)
  const [envDbUrl, setEnvDbUrl] = useState(
    "postgresql://postgres:postgres@127.0.0.1:5432/app_db"
  );
  const [envGroqKey, setEnvGroqKey] = useState("");
  const [envOpenAiKey, setEnvOpenAiKey] = useState("");
  const [envFalKey, setEnvFalKey] = useState("");
  const [envReplicateKey, setEnvReplicateKey] = useState("");
  const [envElevenKey, setEnvElevenKey] = useState("");
  const [envTtl, setEnvTtl] = useState(60);
  const [envStatusMsg, setEnvStatusMsg] = useState<string | null>(null);

  const checkServerLive = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const [hRes, sRes] = await Promise.all([
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/status", { cache: "no-store" }),
      ]);
      setHealthOk(hRes.ok);
      if (sRes.ok) setStatus(await sRes.json());
    } catch {
      setHealthOk(false);
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    void checkServerLive();
    try {
      const saved = window.localStorage.getItem(CHECKLIST_KEY);
      if (saved) setCheckedSteps(JSON.parse(saved));
    } catch {
      // ignore
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setPwaInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    if (
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone
    ) {
      setPwaInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, [checkServerLive]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Fallback
    }
  };

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleTriggerPwaInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setPwaInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setPwaHint(
      "Use your browser menu: Android Chrome (⋮ → Install App), iPhone Safari (Share → Add to Home Screen), or Desktop Chrome/Edge (Install icon in the address bar)."
    );
  };

  const buildCustomEnvContent = () => {
    const lines = [
      "# EPIC AI STUDIO — Generated Environment Configuration (.env)",
      "# Generated locally in your browser — keep this file private on your server.",
      "",
      `DATABASE_URL=${envDbUrl.trim() || "postgresql://postgres:postgres@127.0.0.1:5432/app_db"}`,
      "RATE_LIMIT_SALT=epic-ai-studio-private-salt-change-me",
      `TEMP_FILE_TTL_MINUTES=${envTtl}`,
      "",
      "# Optional Server-Side AI Provider Keys",
      `GROQ_API_KEY=${envGroqKey.trim()}`,
      `OPENAI_API_KEY=${envOpenAiKey.trim()}`,
      `FAL_KEY=${envFalKey.trim()}`,
      `REPLICATE_API_TOKEN=${envReplicateKey.trim()}`,
      `ELEVENLABS_API_KEY=${envElevenKey.trim()}`,
      "",
      "# Optional FFmpeg binary path (leave blank for system PATH)",
      "FFMPEG_PATH=",
    ];
    return lines.join("\n");
  };

  const handleDownloadCustomEnv = () => {
    const content = buildCustomEnvContent();
    triggerBrowserDownload(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
      ".env"
    );
    setEnvStatusMsg("Downloaded custom .env file locally! Place it in the project root folder.");
    setTimeout(() => setEnvStatusMsg(null), 4500);
  };

  const completedRequired = CHECKLIST_ITEMS.filter(
    (i) => i.tag === "Required" && checkedSteps[i.id]
  ).length;
  const totalRequired = CHECKLIST_ITEMS.filter((i) => i.tag === "Required").length;

  const tabs: Array<{ id: PlatformTab; label: string; icon: React.ReactNode }> = [
    { id: "mobile", label: "Android & iPhone", icon: <Smartphone className="w-4 h-4" /> },
    { id: "windows", label: "Windows PC", icon: <Monitor className="w-4 h-4" /> },
    { id: "maclinux", label: "macOS & Linux", icon: <Terminal className="w-4 h-4" /> },
    { id: "docker", label: "Docker Stack", icon: <Container className="w-4 h-4" /> },
    { id: "cloud", label: "Free Cloud Hosting", icon: <Cloud className="w-4 h-4" /> },
  ];

  return (
    <div className="pt-[96px] pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Hero Banner */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 lg:p-10 relative overflow-hidden border-violet-400/35">
        <div className="absolute -top-24 right-10 w-80 h-80 rounded-full bg-violet-600/20 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-cyan-500/20 blur-[100px] pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                100% Free • Open Self-Host • No Login
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/15 border border-cyan-400/35 text-cyan-200">
                Next.js 16 • PostgreSQL • PWA Ready
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Download &amp; Install{" "}
              <span className="text-epic-gradient">EPIC AI STUDIO</span>
            </h1>

            <p className="text-sm sm:text-base text-[#B4C4E6] max-w-2xl leading-relaxed">
              Install directly on your <strong>Android, iPhone, tablet, or desktop</strong> as
              an instant app, or download the complete full-stack source &amp; one-click setup
              scripts to run locally on Windows, macOS, Linux, Docker, or free cloud hosting.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleTriggerPwaInstall}
                disabled={pwaInstalled}
                className="btn-epic-primary px-6 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>
                  {pwaInstalled
                    ? "App Installed on This Device"
                    : "Install App to Device (PWA)"}
                </span>
              </button>

              <a
                href="#download-files"
                className="btn-epic-secondary px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <FileCode2 className="w-4 h-4 text-cyan-400" />
                <span>Download Setup Files</span>
              </a>

              <Link
                href="/studio"
                className="btn-epic-secondary px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-fuchsia-400" />
                <span>Open Studio Now</span>
              </Link>
            </div>

            {pwaHint && (
              <div className="rounded-xl bg-cyan-500/12 border border-cyan-400/35 px-4 py-3 text-xs sm:text-sm text-cyan-100">
                {pwaHint}
              </div>
            )}
          </div>

          {/* Right App Icon & Live Server Diagnostic Card */}
          <div className="lg:col-span-4 rounded-2xl bg-[#070B1A]/95 border border-violet-500/30 p-5 space-y-4">
            <div className="flex items-center gap-4">
              <img
                src="/icons/epic-icon.png"
                alt="EPIC AI STUDIO App Icon"
                className="w-16 h-16 rounded-2xl border border-cyan-400/40 shadow-[0_0_24px_rgba(139,92,246,0.45)] object-cover shrink-0"
              />
              <div>
                <div className="font-display text-base font-bold text-white">
                  EPIC AI STUDIO
                </div>
                <div className="text-xs text-[#9FB0D4]">
                  Free AI Video, Photo, Audio &amp; NLE
                </div>
                <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-mono text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  v1.0 Production Build
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#0B122B] border border-white/10 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#9FB0D4] inline-flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-cyan-400" />
                  Server Healthcheck
                </span>
                <button
                  type="button"
                  onClick={checkServerLive}
                  className="text-cyan-300 hover:text-white inline-flex items-center gap-1 font-mono text-[11px]"
                >
                  <RefreshCw className={`w-3 h-3 ${checkingHealth ? "animate-spin" : ""}`} />
                  Test
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9FB0D4]">Database &amp; API</span>
                <span
                  className={`font-mono font-semibold ${
                    healthOk ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {healthOk === null ? "Checking..." : healthOk ? "ONLINE (200 OK)" : "OFFLINE"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9FB0D4]">Connected AI APIs</span>
                <span className="font-mono text-violet-300 font-semibold">
                  {status
                    ? `${status.connectedServices} / ${status.totalServices} Active`
                    : "Checking..."}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 403 Forbidden Permanent Solution Box */}
      <section className="rounded-3xl border border-emerald-400/45 bg-gradient-to-br from-emerald-500/12 via-[#0D1533]/95 to-violet-600/15 p-6 sm:p-8 space-y-5 shadow-[0_18px_50px_rgba(16,185,129,0.14)]">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/45 text-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            403 Forbidden Error Ka Pakka Solution
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Phone Mein <span className="text-emerald-300">Bina 403 Error</span> Ke Kaise Chalayein?
          </h2>
          <p className="text-sm text-[#C6D5F5] max-w-3xl leading-relaxed">
            <code>*.e2b.app</code> link ek temporary preview sandbox hota hai jo external mobile browser mein <strong>403 Forbidden</strong> de sakta hai. Niche diye <strong>2 instant download options</strong> se app aapke phone par hamesha chalega:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#070B1A]/95 border border-emerald-400/40 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-emerald-300 uppercase">
                Solution 1 • Sabse Aasan (10 Seconds, Mobile Friendly)
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Offline Mobile HTML File Download Karein
              </h3>
              <p className="text-xs sm:text-sm text-[#B8C7E5] leading-relaxed">
                Koi GitHub, Vercel, coding ya server nahi chahiye! Bas 1 HTML file download karein aur phone ke <strong>Files → Chrome</strong> se open karein. Hamesha <strong>100% offline</strong> chalegi!
              </p>
            </div>
            <a
              href="/api/download/mobile-html"
              download="EPIC-AI-STUDIO-Mobile-Offline.html"
              className="btn-epic-primary py-3 px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Offline Mobile App (.html)</span>
            </a>
          </div>

          <div className="rounded-2xl bg-[#070B1A]/95 border border-violet-400/40 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-violet-300 uppercase">
                Solution 2 • Permanent 24×7 Online App (Vercel / GitHub)
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Complete Full-Stack Project ZIP Download Karein
              </h3>
              <p className="text-xs sm:text-sm text-[#B8C7E5] leading-relaxed">
                Pura Next.js project + scripts ek hi clean ZIP mein (<code>.env</code> secrets excluded). Unzip karke GitHub par upload karein aur <strong>Vercel + Neon DB</strong> par free permanent link banayein!
              </p>
            </div>
            <a
              href="/api/download/source-zip"
              download="epic-ai-studio-source.zip"
              className="btn-epic-secondary py-3 px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 border-violet-400/55"
            >
              <FileCode2 className="w-4 h-4 text-cyan-300" />
              <span>Download Full Source ZIP (.zip)</span>
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Device-Aware Mobile Install Wizard (Android & iPhone) */}
      <MobileInstallWizard />

      {/* Direct Downloadable Installation Files */}
      <section id="download-files" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-300">
              Direct Downloads
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Ready-to-Run Setup Scripts &amp; Config Files
            </h2>
          </div>
          <span className="text-xs text-[#9FB0D4]">
            Download any file directly to your device — no registration required
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DOWNLOAD_ARTIFACTS.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl p-5 bg-gradient-to-br ${item.accent} border backdrop-blur-xl flex flex-col justify-between gap-4`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#060916]/70 border border-white/15 text-cyan-200">
                    {item.badge}
                  </span>
                  <code className="text-[11px] font-mono text-[#C6D5F5] truncate">
                    {item.filename}
                  </code>
                </div>
                <h3 className="font-display text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-[#C4D3F0] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <a
                href={`/api/download/${item.id}`}
                download={item.filename}
                className="btn-epic-secondary py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" />
                <span>Download {item.filename}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Step-by-Step Platform Installation Guide */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.22em] text-fuchsia-300">
              Step-by-Step Walkthrough
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Choose Your Platform to Install
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                  activeTab === t.id
                    ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white shadow-[0_8px_20px_rgba(124,58,237,0.38)]"
                    : "bg-[#080D22] border border-white/10 text-[#B4C3E4] hover:border-cyan-400/50 hover:text-white"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: MOBILE & PWA */}
        {activeTab === "mobile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="rounded-2xl bg-[#080D22] border border-emerald-400/25 p-5 space-y-3">
              <div className="text-xs font-mono text-emerald-300 uppercase">
                Android (Chrome / Edge)
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Install on Android Phone or Tablet
              </h3>
              <ol className="space-y-2 text-xs sm:text-sm text-[#B8C7E5] list-decimal list-inside leading-relaxed">
                <li>Open EPIC AI STUDIO in Google Chrome on your Android device.</li>
                <li>Tap the <strong>three-dot menu (⋮)</strong> at the top-right corner.</li>
                <li>Tap <strong>Install App</strong> (or <strong>Add to Home screen</strong>).</li>
                <li>Confirm — EPIC AI STUDIO appears on your home screen and opens full-screen like a native app!</li>
              </ol>
              <button
                type="button"
                onClick={handleTriggerPwaInstall}
                className="w-full btn-epic-primary py-2.5 rounded-xl text-xs font-semibold mt-2"
              >
                Trigger Android Install Prompt
              </button>
            </div>

            <div className="rounded-2xl bg-[#080D22] border border-cyan-400/25 p-5 space-y-3">
              <div className="text-xs font-mono text-cyan-300 uppercase">
                iPhone &amp; iPad (Safari)
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Install on iOS / iPadOS
              </h3>
              <ol className="space-y-2 text-xs sm:text-sm text-[#B8C7E5] list-decimal list-inside leading-relaxed">
                <li>Open EPIC AI STUDIO in <strong>Safari</strong> on your iPhone or iPad.</li>
                <li>Tap the <strong>Share icon</strong> (square with upward arrow) in the bottom toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> — launch directly from your Home Screen with no App Store login.</li>
              </ol>
            </div>

            <div className="rounded-2xl bg-[#080D22] border border-violet-400/25 p-5 space-y-3">
              <div className="text-xs font-mono text-violet-300 uppercase">
                Optional: Run Local Server in Termux
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Android Power Users (Termux)
              </h3>
              <p className="text-xs text-[#A5B4D4]">
                Run the full Node.js &amp; FFmpeg server directly on Android via F-Droid Termux:
              </p>
              <CodeBlock
                id="termux-cmd"
                copiedId={copiedId}
                onCopy={copyText}
                code={`pkg update && pkg install nodejs postgresql ffmpeg git
npm install
npx drizzle-kit push --force
npm run build && npm run start`}
              />
            </div>
          </div>
        )}

        {/* TAB 2: WINDOWS */}
        {activeTab === "windows" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-white">
                Install Locally on Windows 10 / 11
              </h3>
              <ol className="space-y-3 text-sm text-[#C2D1EE] list-decimal list-inside leading-relaxed">
                <li>
                  Install <strong>Node.js 20 LTS or newer</strong> from{" "}
                  <code className="text-cyan-300">nodejs.org</code> and{" "}
                  <strong>PostgreSQL 16</strong> (or copy a free{" "}
                  <code className="text-cyan-300">DATABASE_URL</code> from{" "}
                  <code className="text-cyan-300">neon.tech</code>).
                </li>
                <li>
                  Download the project source folder and save{" "}
                  <code className="text-cyan-300">install-epic-ai-studio.bat</code> +{" "}
                  <code className="text-cyan-300">.env.example</code> inside the root folder.
                </li>
                <li>
                  Double-click <code className="text-cyan-300">install-epic-ai-studio.bat</code>{" "}
                  — it creates your <code className="text-cyan-300">.env</code>, installs packages,
                  pushes PostgreSQL tables, builds the app, and opens{" "}
                  <code className="text-cyan-300">http://localhost:3000</code>.
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-cyan-300">
                Or Run Manually in PowerShell / Command Prompt:
              </div>
              <CodeBlock
                id="win-cmd"
                copiedId={copiedId}
                onCopy={copyText}
                code={`# 1. Install dependencies
npm install

# 2. Create your environment file from template
copy .env.example .env
notepad .env

# 3. Push PostgreSQL database tables
npx drizzle-kit push --force

# 4. Build & start production server
npm run build
npm run start`}
              />
            </div>
          </div>
        )}

        {/* TAB 3: MACOS & LINUX */}
        {activeTab === "maclinux" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-white">
                Install Locally on macOS or Ubuntu / Debian Linux
              </h3>
              <p className="text-sm text-[#C2D1EE] leading-relaxed">
                Install Node.js 20+, PostgreSQL, and optional FFmpeg using Homebrew (macOS) or{" "}
                <code className="text-cyan-300">apt</code> (Ubuntu/Debian), then run the downloaded{" "}
                <code className="text-cyan-300">install-epic-ai-studio.sh</code> script.
              </p>
              <div className="rounded-xl bg-[#070B1A] border border-violet-400/25 p-4 text-xs text-[#A5B4D4] space-y-1.5">
                <div className="font-semibold text-white">System Package Helpers:</div>
                <div className="font-mono text-cyan-300">
                  macOS: brew install node postgresql@16 ffmpeg
                </div>
                <div className="font-mono text-cyan-300">
                  Ubuntu: sudo apt update &amp;&amp; sudo apt install -y postgresql ffmpeg
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-violet-300">
                Terminal Commands (macOS / Linux):
              </div>
              <CodeBlock
                id="mac-cmd"
                copiedId={copiedId}
                onCopy={copyText}
                code={`# Option A: Run the downloaded installer script
chmod +x install-epic-ai-studio.sh
./install-epic-ai-studio.sh

# Option B: Manual setup
npm install
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL
npx drizzle-kit push --force
npm run build && npm run start`}
              />
            </div>
          </div>
        )}

        {/* TAB 4: DOCKER */}
        {activeTab === "docker" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-white">
                One-Command Docker Install (Includes PostgreSQL 16 + FFmpeg)
              </h3>
              <p className="text-sm text-[#C2D1EE] leading-relaxed">
                Docker is the cleanest way to self-host EPIC AI STUDIO with every feature
                enabled — including server-side FFmpeg MP4 transcoding and PostgreSQL persistence.
              </p>
              <ol className="space-y-2 text-xs sm:text-sm text-[#B8C7E5] list-decimal list-inside">
                <li>
                  Download <code className="text-cyan-300">Dockerfile</code> and{" "}
                  <code className="text-cyan-300">docker-compose.yml</code> from the cards above
                  into your project directory.
                </li>
                <li>
                  Optionally export your AI provider keys in your shell (e.g.{" "}
                  <code className="text-cyan-300">export GROQ_API_KEY=...</code>).
                </li>
                <li>
                  Run <code className="text-cyan-300">docker compose up --build</code> and open{" "}
                  <code className="text-cyan-300">http://localhost:3000</code>.
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-cyan-300">
                Launch Full Stack with Docker Compose:
              </div>
              <CodeBlock
                id="docker-cmd"
                copiedId={copiedId}
                onCopy={copyText}
                code={`# Start PostgreSQL 16 + EPIC AI STUDIO (with FFmpeg)
docker compose up --build -d

# Check logs
docker compose logs -f studio

# Verify healthcheck
curl http://localhost:3000/api/health`}
              />
            </div>
          </div>
        )}

        {/* TAB 5: FREE CLOUD HOSTING */}
        {activeTab === "cloud" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-white">
                Deploy Free Online (Vercel / Render / Railway + Neon DB)
              </h3>
              <ol className="space-y-2.5 text-xs sm:text-sm text-[#C2D1EE] list-decimal list-inside leading-relaxed">
                <li>
                  Create a free PostgreSQL database on <strong>Neon</strong> (
                  <code className="text-cyan-300">neon.tech</code>) or{" "}
                  <strong>Supabase</strong> and copy your <code className="text-cyan-300">DATABASE_URL</code>.
                </li>
                <li>
                  Push the EPIC AI STUDIO folder to your GitHub repository.
                </li>
                <li>
                  Import the GitHub repo on <strong>Vercel</strong> (free Hobby tier) or{" "}
                  <strong>Render</strong> (free web service).
                </li>
                <li>
                  Add <code className="text-cyan-300">DATABASE_URL</code> and any optional AI
                  keys (<code className="text-cyan-300">GROQ_API_KEY</code>,{" "}
                  <code className="text-cyan-300">OPENAI_API_KEY</code>,{" "}
                  <code className="text-cyan-300">FAL_KEY</code>,{" "}
                  <code className="text-cyan-300">ELEVENLABS_API_KEY</code>) under Environment
                  Variables, then click <strong>Deploy</strong>.
                </li>
                <li>
                  Start immediately on your free <code className="text-cyan-300">.vercel.app</code>{" "}
                  / <code className="text-cyan-300">.onrender.com</code> subdomain, and attach a
                  custom domain anytime in Domain Settings!
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-emerald-300">
                Initialize Cloud Database Schema Once:
              </div>
              <CodeBlock
                id="cloud-cmd"
                copiedId={copiedId}
                onCopy={copyText}
                code={`# Point DATABASE_URL to your Neon / Supabase PostgreSQL URL
export DATABASE_URL="postgresql://user:pass@ep-free-db.neon.tech/neondb?sslmode=require"

# Push Drizzle tables remotely
npx drizzle-kit push --force

# Verify live endpoints after cloud deployment
curl https://your-subdomain.vercel.app/api/health
curl https://your-subdomain.vercel.app/api/status`}
              />
            </div>
          </div>
        )}
      </section>

      {/* Interactive Client-Side .env Generator + Setup Progress Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Client-Side .env Builder */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-cyan-400" />
                Interactive <code className="text-cyan-300">.env</code> Config Generator
              </h2>
              <p className="text-xs text-[#A5B4D4] mt-1">
                Fill in your database URL and optional AI provider keys to generate a ready-to-save{" "}
                <code className="text-cyan-300">.env</code> file. Everything stays strictly in your browser and is never sent to any server.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 shrink-0">
              100% Local
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[#A5B4D4] block mb-1">
                PostgreSQL DATABASE_URL (Required)
              </label>
              <input
                type="text"
                value={envDbUrl}
                onChange={(e) => setEnvDbUrl(e.target.value)}
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 px-3 py-2 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[#A5B4D4] block mb-1">
                  GROQ_API_KEY (Free-tier Whisper &amp; Llama)
                </label>
                <input
                  type="password"
                  value={envGroqKey}
                  onChange={(e) => setEnvGroqKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full rounded-xl bg-[#070B1A] border border-white/15 px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-[#A5B4D4] block mb-1">
                  OPENAI_API_KEY (Images, Whisper, TTS)
                </label>
                <input
                  type="password"
                  value={envOpenAiKey}
                  onChange={(e) => setEnvOpenAiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full rounded-xl bg-[#070B1A] border border-white/15 px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-[#A5B4D4] block mb-1">
                  FAL_KEY (Kling AI Video &amp; Flux Images)
                </label>
                <input
                  type="password"
                  value={envFalKey}
                  onChange={(e) => setEnvFalKey(e.target.value)}
                  placeholder="fal_..."
                  className="w-full rounded-xl bg-[#070B1A] border border-white/15 px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-[#A5B4D4] block mb-1">
                  ELEVENLABS_API_KEY (Hindi/English/Odia Voice)
                </label>
                <input
                  type="password"
                  value={envElevenKey}
                  onChange={(e) => setEnvElevenKey(e.target.value)}
                  placeholder="eleven_..."
                  className="w-full rounded-xl bg-[#070B1A] border border-white/15 px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-[#A5B4D4] block mb-1">
                  REPLICATE_API_TOKEN (Optional Video/Music)
                </label>
                <input
                  type="password"
                  value={envReplicateKey}
                  onChange={(e) => setEnvReplicateKey(e.target.value)}
                  placeholder="r8_..."
                  className="w-full rounded-xl bg-[#070B1A] border border-white/15 px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="text-[#A5B4D4] block mb-1">
                  Temporary File Auto-Delete (Minutes)
                </label>
                <input
                  type="number"
                  min={10}
                  max={1440}
                  value={envTtl}
                  onChange={(e) => setEnvTtl(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#070B1A] border border-white/15 px-3 py-2 font-mono text-cyan-300"
                />
              </div>
            </div>
          </div>

          {envStatusMsg && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-200">
              {envStatusMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadCustomEnv}
              className="btn-epic-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Download Custom .env
            </button>
            <button
              type="button"
              onClick={() => copyText("custom-env", buildCustomEnvContent())}
              className="btn-epic-secondary px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {copiedId === "custom-env" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>{copiedId === "custom-env" ? "Copied .env!" : "Copy .env Text"}</span>
            </button>
          </div>
        </div>

        {/* Interactive Setup Progress Checklist */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-violet-400" />
              Install Checklist
            </h2>
            <span className="text-xs font-mono text-cyan-300">
              {completedRequired}/{totalRequired} Required Done
            </span>
          </div>

          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#22D3EE] transition-all duration-300"
              style={{
                width: `${Math.round((completedRequired / totalRequired) * 100)}%`,
              }}
            />
          </div>

          <div className="space-y-2">
            {CHECKLIST_ITEMS.map((item) => {
              const done = Boolean(checkedSteps[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleStep(item.id)}
                  className={`w-full p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    done
                      ? "bg-emerald-500/12 border-emerald-400/35 text-emerald-100"
                      : "bg-[#080D22] border-white/10 text-[#C6D5F5] hover:border-violet-400/45"
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      done ? "text-emerald-400" : "text-[#64748B]"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium ${done ? "line-through opacity-80" : ""}`}>
                      {item.label}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                      item.tag === "Required"
                        ? "bg-violet-500/20 text-violet-200"
                        : "bg-cyan-500/15 text-cyan-200"
                    }`}
                  >
                    {item.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live AI Provider Readiness Strip */}
      {status && (
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              Current Installation AI Engine Readiness
            </h2>
            <Link
              href="/studio"
              className="text-xs font-semibold text-cyan-300 hover:underline inline-flex items-center gap-1"
            >
              Start Creating in Studio <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {status.services.map((svc) => (
              <div
                key={svc.key}
                className={`rounded-xl p-3.5 border space-y-1 ${
                  svc.configured
                    ? "bg-emerald-500/10 border-emerald-400/35"
                    : "bg-[#080D22] border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-white truncate">
                    {svc.label}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      svc.configured
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-amber-500/15 text-amber-200"
                    }`}
                  >
                    {svc.configured ? "Ready" : "Setup Req"}
                  </span>
                </div>
                <p className="text-[11px] text-[#8FA3CE] line-clamp-2">
                  {svc.configured ? svc.activeProvider : svc.missingEnvVars.join(", ")}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CodeBlock({
  id,
  code,
  copiedId,
  onCopy,
}: {
  id: string;
  code: string;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}) {
  const isCopied = copiedId === id;
  return (
    <div className="relative rounded-xl bg-[#040712] border border-violet-400/25 overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 bg-[#080D22]">
        <span className="text-[11px] font-mono text-[#8FA3CE]">shell / terminal</span>
        <button
          type="button"
          onClick={() => onCopy(id, code)}
          className="text-[11px] font-semibold text-cyan-300 hover:text-white inline-flex items-center gap-1"
        >
          {isCopied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 text-xs font-mono text-[#D6E4FF] overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
