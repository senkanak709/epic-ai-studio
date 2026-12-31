"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Play,
  Music,
  Camera,
  Mic,
  Film,
  Zap,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  HardDrive,
  Smartphone,
  Layers,
  Wand2,
  Sliders,
  Cpu,
  Mail,
} from "lucide-react";
import {
  ALL_STUDIO_TOOLS,
  STUDIO_CATEGORIES,
  StudioCategory,
} from "@/lib/studio-types";

interface PresetItem {
  id: string;
  title: string;
  category: string;
  style: string;
  aspectRatio: string;
  description: string;
  thumbnailUrl: string;
}

const HERO_STYLES = [
  {
    name: "Fantasy",
    image: "/images/sample-fantasy.jpg",
    prompt: "Luminous floating starlight citadel, volumetric purple nebula & beat-synced glow",
    bpm: 118,
    accent: "#A855F7",
  },
  {
    name: "Cinematic",
    image: "/images/hero-cinema.jpg",
    prompt: "Obsidian monolith over neon ocean, anamorphic cyan flare & 24fps drone orbit",
    bpm: 124,
    accent: "#22D3EE",
  },
  {
    name: "Romantic",
    image: "/images/sample-romantic.jpg",
    prompt: "Golden hour rain boulevard, neon bokeh portrait & smooth slow push-in",
    bpm: 94,
    accent: "#EC4899",
  },
  {
    name: "Product 3D",
    image: "/images/sample-product.jpg",
    prompt: "Commercial obsidian audio stage with electric cyan & magenta rim lights",
    bpm: 110,
    accent: "#3B82F6",
  },
];

const FAQ_ITEMS = [
  {
    q: "Is EPIC AI STUDIO really 100% free with no login or subscription?",
    a: "Yes! There are no login screens, no signups, no passwords, no payment gateways, and no subscription plans. Open any studio tool and start creating immediately on Android, iPhone, tablet, or desktop.",
  },
  {
    q: "How does local project saving work without an account?",
    a: "Your projects, storyboards, and settings are saved privately in your browser's local storage. You can export or import .epic.json project backup files and download your finished videos, PNG posters, WAV audio, and SRT captions directly. Please note that clearing browser cache/data may remove locally saved projects, so we recommend downloading project backups regularly.",
  },
  {
    q: "Which video formats and aspect ratios are supported?",
    a: "EPIC AI STUDIO supports 9:16 (Instagram Reels, YouTube Shorts, TikTok), 16:9 (YouTube & Cinema widescreen), and 1:1 (Instagram & social feed square) across the Video Editing Studio, AI Photo Studio, Poster Maker, and Quick Tools.",
  },
  {
    q: "Why does an AI button sometimes display 'API Setup Required'?",
    a: "EPIC AI STUDIO uses a modular server-side AI provider architecture (supporting Fal AI, Replicate, Runway, OpenAI, Groq Whisper, ElevenLabs, and FFmpeg). Whenever a server API key is not yet configured by the host, the studio honestly shows 'API Setup Required' instead of faking a video or image. All browser-native tools — including Beat & Mood Detection, Photo Darkroom, Background Removal, Poster & Thumbnail Maker, Multi-Track Video Editor, Audio Cleanup, Collage Maker, Teleprompter, and AI Camera — work immediately right out of the box!",
  },
  {
    q: "Which languages are supported in the AI Audio & Voice Studio?",
    a: "Our Audio & Voice Studio supports Male and Female voices in Hindi (हिन्दी), English, and Odia (ଓଡ଼िଆ), along with automatic SRT subtitle generation, real browser Web Audio noise cleanup, and consent-verified voice cloning.",
  },
  {
    q: "What is required before using AI Voice Cloning?",
    a: "Voice cloning is strictly protected by a mandatory verified consent gate. You must enter the voice owner's name and confirm both legal permission and anti-impersonation pledges before any voice cloning request is accepted.",
  },
];

export function HomeShowcase() {
  const [heroIdx, setHeroIdx] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<StudioCategory | "all">("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [presets, setPresets] = useState<PresetItem[]>([]);
  const [apiConnected, setApiConnected] = useState<{ c: number; t: number } | null>(null);

  useEffect(() => {
    fetch("/api/presets")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.presets)) setPresets(d.presets);
      })
      .catch(() => {});

    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.connectedServices === "number") {
          setApiConnected({ c: d.connectedServices, t: d.totalServices });
        }
      })
      .catch(() => {});
  }, []);

  const activeHero = HERO_STYLES[heroIdx];

  const visibleTools =
    selectedCategory === "all"
      ? ALL_STUDIO_TOOLS
      : ALL_STUDIO_TOOLS.filter((t) => t.category === selectedCategory);

  return (
    <div className="relative pt-[72px]">
      {/* === HERO SECTION === */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 epic-grid-overlay opacity-40 pointer-events-none" />
        <div className="absolute -top-24 left-1/4 w-[480px] h-[480px] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none animate-pulse-glow" />
        <div className="absolute top-16 right-1/5 w-[420px] h-[420px] rounded-full bg-cyan-500/20 blur-[120px] pointer-events-none animate-pulse-glow" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F1633]/90 border border-violet-400/35 shadow-[0_0_24px_rgba(139,92,246,0.25)]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981]" />
                <span className="text-xs font-semibold text-white">
                  100% Free AI Creative Platform
                </span>
                <span className="text-xs text-cyan-300 font-mono">
                  • No Login • No Subscription
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.06] text-white">
                Create Amazing Videos with the{" "}
                <span className="text-epic-gradient">Power of AI</span>
              </h1>

              <p className="text-base sm:text-lg text-[#B4C4E6] max-w-xl leading-relaxed">
                Turn your ideas, photos and music into stunning AI videos.
                Design posters, YouTube thumbnails, Hindi/English/Odia
                voiceovers, and multi-track edits right in your browser on
                Android, iPhone, tablet, or desktop.
              </p>

              {/* Primary Hero Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/studio"
                  className="btn-epic-primary px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Start Creating</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#featured-tools"
                  className="btn-epic-secondary px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4 text-cyan-400" />
                  <span>Explore AI Tools</span>
                </a>
                <Link
                  href="/install"
                  className="px-5 py-3.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 bg-fuchsia-500/15 border border-fuchsia-400/40 text-fuchsia-100 hover:border-cyan-400/70 hover:text-white transition-all"
                >
                  <Smartphone className="w-4 h-4 text-cyan-300" />
                  <span>Install on Mobile</span>
                </Link>
              </div>

              {/* High-signal Studio Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3">
                <div className="rounded-2xl bg-[#0B112B]/85 border border-violet-400/20 p-3">
                  <div className="font-display text-lg font-bold text-white">31+ Tools</div>
                  <div className="text-xs text-[#9FB0D4]">Video, Photo, Audio & NLE</div>
                </div>
                <div className="rounded-2xl bg-[#0B112B]/85 border border-blue-400/20 p-3">
                  <div className="font-display text-lg font-bold text-cyan-300">9:16 • 16:9 • 1:1</div>
                  <div className="text-xs text-[#9FB0D4]">Reels, Cinema & Square</div>
                </div>
                <div className="rounded-2xl bg-[#0B112B]/85 border border-fuchsia-400/20 p-3 col-span-2 sm:col-span-1">
                  <div className="font-display text-lg font-bold text-fuchsia-300">3 Languages</div>
                  <div className="text-xs text-[#9FB0D4]">Hindi • English • Odia</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Hero Studio Stage */}
            <div className="lg:col-span-6">
              <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-4 relative overflow-hidden border-violet-400/40">
                {/* Top Bar of Interactive Showcase */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-400" />
                    <span className="text-xs font-mono text-[#C6D5F5] ml-1">
                      EPIC STUDIO LIVE STAGE
                    </span>
                  </div>
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-400/35 text-cyan-300">
                    {activeHero.bpm} BPM • {activeHero.name} Style
                  </span>
                </div>

                {/* Visual Cinema Frame */}
                <div className="relative rounded-2xl overflow-hidden border border-cyan-400/30 aspect-[16/10] bg-[#05060D]">
                  <img
                    src={activeHero.image}
                    alt={`${activeHero.name} AI video frame preview`}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05060D] via-transparent to-[#05060D]/30" />

                  {/* Floating Format Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[#060916]/80 backdrop-blur-md border border-cyan-400/40 text-cyan-200">
                      4K READY
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[#060916]/80 backdrop-blur-md border border-fuchsia-400/40 text-fuchsia-200">
                      BEAT SYNC
                    </span>
                  </div>

                  {/* Live Lyric Caption & Spectrum Overlay */}
                  <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#060916]/82 backdrop-blur-md border border-violet-400/35 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {activeHero.prompt}
                      </span>
                      <Link
                        href="/studio/music-to-video"
                        className="text-[11px] font-semibold text-cyan-300 hover:underline shrink-0"
                      >
                        Open Studio →
                      </Link>
                    </div>
                    {/* Animated Spectrum Equalizer Bars */}
                    <div className="h-7 flex items-end gap-1">
                      {Array.from({ length: 28 }).map((_, idx) => {
                        const heightPct = 24 + ((idx * 37 + heroIdx * 23) % 76);
                        return (
                          <div
                            key={idx}
                            className="flex-1 rounded-t-sm transition-all duration-500"
                            style={{
                              height: `${heightPct}%`,
                              background:
                                idx % 3 === 0
                                  ? "linear-gradient(180deg, #22D3EE, #3B82F6)"
                                  : idx % 3 === 1
                                    ? "linear-gradient(180deg, #C084FC, #7C3AED)"
                                    : "linear-gradient(180deg, #F472B6, #EC4899)",
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Interactive Style Switcher Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {HERO_STYLES.map((item, idx) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                        heroIdx === idx
                          ? "bg-gradient-to-r from-violet-600/40 to-cyan-500/30 border-cyan-400/70 text-white shadow-[0_0_20px_rgba(34,211,238,0.25)]"
                          : "bg-[#090F26] border-white/10 text-[#A5B4D4] hover:border-violet-400/45 hover:text-white"
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>

                {/* Quick Direct Launch Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#A5B4D4]">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    {apiConnected
                      ? `AI Providers Online: ${apiConnected.c}/${apiConnected.t}`
                      : "Modular AI Provider Architecture Ready"}
                  </span>
                  <Link
                    href="/studio/timeline-editor"
                    className="text-violet-300 hover:text-cyan-300 font-semibold"
                  >
                    Launch Timeline Editor →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* === FEATURED TOOLS SECTION === */}
      <section
        id="featured-tools"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-300">
              All-In-One Free Creative Suite
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Every AI Video, Photo, Audio & Editing Tool
            </h2>
            <p className="text-sm sm:text-base text-[#A5B4D4] max-w-2xl">
              Click any tool below to jump directly into the live workspace.
              Zero account creation, zero credit cards, zero friction.
            </p>
          </div>
          <Link
            href="/studio"
            className="btn-epic-secondary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 self-start md:self-auto"
          >
            <span>Open Full Studio Hub</span>
            <ArrowRight className="w-4 h-4 text-cyan-400" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              selectedCategory === "all"
                ? "btn-epic-primary"
                : "bg-[#0F1633]/85 border border-violet-400/25 text-[#B4C3E4] hover:text-white"
            }`}
          >
            All 31 Tools
          </button>
          {STUDIO_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                selectedCategory === cat.id
                  ? "btn-epic-primary"
                  : "bg-[#0F1633]/85 border border-violet-400/25 text-[#B4C3E4] hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Tool Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shadow-[0_0_12px_currentColor]"
                    style={{
                      backgroundColor: tool.accentColor,
                      color: tool.accentColor,
                    }}
                  />
                  {tool.badge && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/35 text-cyan-200">
                      {tool.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs text-[#9FB0D4] leading-relaxed">
                  {tool.description}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-violet-300 group-hover:text-cyan-300 pt-2 border-t border-white/10">
                <span>Launch Tool Free</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* === LIVE FEATURED PRESETS SHOWCASE === */}
      {presets.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.22em] text-fuchsia-300">
                Starter Templates
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Launch Faster with Studio Presets
              </h2>
            </div>
            <Link
              href="/projects"
              className="text-xs sm:text-sm font-semibold text-cyan-300 hover:underline"
            >
              Browse & Save in My Projects →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {presets.slice(0, 4).map((preset) => (
              <Link
                key={preset.id}
                href="/studio"
                className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col group"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={preset.thumbnailUrl}
                    alt={preset.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090E21] via-transparent to-transparent" />
                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#060916]/80 border border-violet-400/40 text-violet-200">
                      {preset.style}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#060916]/80 border border-cyan-400/40 text-cyan-200">
                      {preset.aspectRatio}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {preset.title}
                    </h3>
                    <p className="text-xs text-[#9FB0D4] mt-1 line-clamp-2">
                      {preset.description}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-cyan-300 inline-flex items-center gap-1 pt-2">
                    Remix in Studio <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* === HOW IT WORKS === */}
      <section
        id="how-it-works"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10"
      >
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-300">
            How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            From Idea to Export in 3 Simple Steps
          </h2>
            <p className="text-sm sm:text-base text-[#A5B4D4]">
              Built for beginners on phones and pro creators on desktops alike.
            </p>
            <div className="pt-2">
              <Link
                href="/guide"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-fuchsia-500/15 border border-fuchsia-400/35 text-fuchsia-200 hover:border-cyan-400/60 hover:text-white transition-colors"
              >
                <span>Read Full Hinglish / हिन्दी / English Step-by-Step Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Upload Media or Write Your Idea",
              desc: "Drop in an MP3/WAV song, photo, or video clip — or write a prompt in English, Hindi, or Odia. No registration needed.",
              icon: <Music className="w-6 h-6 text-violet-300" />,
              href: "/studio/music-to-video",
              glow: "from-violet-600/25 to-blue-600/15 border-violet-400/35",
            },
            {
              step: "02",
              title: "Style, Sync & Edit on Live Timeline",
              desc: "Choose Fantasy, Cinematic, Romantic, Devotional, Cartoon, Realistic, or 3D styles. Trim clips, add subtitles, remove backgrounds & mix voiceovers.",
              icon: <Sliders className="w-6 h-6 text-cyan-300" />,
              href: "/studio/timeline-editor",
              glow: "from-cyan-500/25 to-blue-600/15 border-cyan-400/35",
            },
            {
              step: "03",
              title: "Export Directly & Save Locally",
              desc: "Download MP4/WebM videos (9:16, 16:9, 1:1), transparent PNG posters/thumbnails, mastered WAV audio, SRT captions & local .epic.json backups.",
              icon: <Wand2 className="w-6 h-6 text-fuchsia-300" />,
              href: "/studio/poster-maker",
              glow: "from-fuchsia-600/25 to-violet-600/15 border-fuchsia-400/35",
            },
          ].map((item) => (
            <div
              key={item.step}
              className={`rounded-3xl p-6 bg-gradient-to-br ${item.glow} border backdrop-blur-xl space-y-4 flex flex-col justify-between`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-[#070B1A]/90 border border-white/15 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="font-mono text-3xl font-bold text-white/20">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-[#B8C7E5] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <Link
                href={item.href}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-white pt-2"
              >
                Try Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* === FREE & PRIVACY-FIRST ARCHITECTURE BANNER === */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="glass-card rounded-3xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-cyan-400/30">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              Zero Account • Zero Payment • Privacy First
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Create Freely Without Giving Up Your Personal Data
            </h2>
            <p className="text-sm text-[#B4C4E6] leading-relaxed">
              EPIC AI STUDIO requires no email, no password, and no credit card.
              Your projects stay saved locally in your browser with one-click
              export, while server-side AI integrations protect API keys, enforce
              free-tier rate limits, and automatically delete temporary uploads.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { icon: <Smartphone className="w-4 h-4 text-cyan-400" />, text: "Mobile-first on Android, iPhone & Desktop" },
                { icon: <Layers className="w-4 h-4 text-violet-400" />, text: "9:16 Reels, 16:9 Cinema & 1:1 Social formats" },
                { icon: <HardDrive className="w-4 h-4 text-emerald-400" />, text: "Local project backups (.epic.json export/import)" },
                { icon: <CheckCircle2 className="w-4 h-4 text-fuchsia-400" />, text: "Verified consent mandatory for voice cloning" },
              ].map((f) => (
                <div key={f.text} className="flex items-center gap-2.5 text-xs sm:text-sm text-white">
                  {f.icon}
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#070B1A]/95 border border-violet-500/30 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <span className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-fuchsia-400" />
                AI Video • Photo • Audio • Editor
              </span>
              <span className="text-emerald-300 font-mono">FREE FOREVER</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <Link href="/studio/music-to-video" className="p-3 rounded-xl bg-violet-600/20 border border-violet-400/35 text-white hover:border-cyan-400 flex items-center gap-2">
                <Music className="w-4 h-4 text-violet-300" />
                <span>Music to Video</span>
              </Link>
              <Link href="/studio/poster-maker" className="p-3 rounded-xl bg-fuchsia-600/20 border border-fuchsia-400/35 text-white hover:border-cyan-400 flex items-center gap-2">
                <Camera className="w-4 h-4 text-fuchsia-300" />
                <span>Poster & Photo</span>
              </Link>
              <Link href="/studio/tts-voiceover" className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-400/35 text-white hover:border-cyan-300 flex items-center gap-2">
                <Mic className="w-4 h-4 text-cyan-300" />
                <span>3-Lang Voice</span>
              </Link>
              <Link href="/studio/quick-auto-captions" className="p-3 rounded-xl bg-blue-600/20 border border-blue-400/35 text-white hover:border-cyan-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-300" />
                <span>11 Quick Tools</span>
              </Link>
            </div>
            <Link
              href="/studio"
              className="w-full btn-epic-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 mt-1"
            >
              <Film className="w-4 h-4" />
              <span>Open Free Studio Now</span>
            </Link>
          </div>
        </div>
      </section>

      {/* === FAQ SECTION === */}
      <section
        id="faq"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8"
      >
        <div className="text-center space-y-2">
          <span className="text-xs font-mono uppercase tracking-[0.22em] text-violet-300">
            Frequently Asked Questions
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Everything You Need to Know
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`glass-card rounded-2xl overflow-hidden transition-colors ${
                  isOpen ? "border-cyan-400/50" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-sm sm:text-base font-semibold text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-cyan-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#B4C4E6] leading-relaxed border-t border-white/10 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* === CONTACT CALLOUT === */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border-violet-400/35">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Questions, API Help, or Feedback?
            </h3>
            <p className="text-sm text-[#A5B4D4]">
              Reach out directly through our Contact page or review our Privacy Policy & Terms.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="btn-epic-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>Contact Us</span>
            </Link>
            <Link
              href="/privacy"
              className="btn-epic-secondary px-4 py-2.5 rounded-xl text-sm font-semibold"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="btn-epic-secondary px-4 py-2.5 rounded-xl text-sm font-semibold"
            >
              Terms
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
