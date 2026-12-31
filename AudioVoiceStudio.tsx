"use client";

import React, { useState, useEffect } from "react";
import {
  Mic,
  Volume2,
  Sparkles,
  Download,
  Sliders,
  Music,
  ShieldAlert,
  CheckCircle2,
  FileText,
  Play,
  Upload,
  Save,
} from "lucide-react";
import {
  ApiSetupAlert,
  buildSrtContent,
  triggerBrowserDownload,
} from "@/lib/studio-types";
import {
  processAudioCleanup,
  createDemoBeatTrack,
  encodeAudioBufferToWav,
} from "@/lib/audio-engine";
import {
  ApiSetupBanner,
  ProgressIndicator,
  StatusToast,
} from "@/components/ApiStatusBanner";
import { saveLocalProject } from "@/lib/local-projects";

export type AudioToolId =
  | "tts-voiceover"
  | "auto-subtitles"
  | "audio-cleanup"
  | "ai-music"
  | "voice-clone";

interface AudioVoiceStudioProps {
  initialTool: AudioToolId;
  onToolChange?: (tool: AudioToolId) => void;
  onProjectSaved?: () => void;
}

const LANGUAGES = [
  {
    code: "hi" as const,
    bcp47: "hi-IN",
    label: "Hindi (हिन्दी)",
    sampleScript:
      "नमस्ते दोस्तों! एपिक एआई स्टूडियो में आपका स्वागत है। बिना किसी लॉगिन के अपनी शानदार एआई वीडियो और फोटो कहानियाँ बनाएं।",
  },
  {
    code: "en" as const,
    bcp47: "en-US",
    label: "English",
    sampleScript:
      "Welcome to EPIC AI STUDIO. Turn your music, photos, and ideas into cinematic videos with synchronized subtitles and studio voiceovers completely free.",
  },
  {
    code: "or" as const,
    bcp47: "or-IN",
    label: "Odia (ଓଡ଼ିଆ)",
    sampleScript:
      "ନମସ୍କାର! ଏପିକ୍ ଏଆଇ ଷ୍ଟୁଡିଓକୁ ସ୍ୱାଗତ। ବିନା ଲଗଇନ୍ ରେ ଆପଣଙ୍କର ମନପସନ୍ଦ ଭିଡିଓ ଏବଂ ଭଏସଓଭର ତିଆରି କରନ୍ତୁ।",
  },
];

export function AudioVoiceStudio({
  initialTool,
  onToolChange,
  onProjectSaved,
}: AudioVoiceStudioProps) {
  const [activeTool, setActiveTool] = useState<AudioToolId>(initialTool);
  const [apiAlert, setApiAlert] = useState<ApiSetupAlert | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" | "info" } | null>(null);

  // === TTS & Voiceover ===
  const [language, setLanguage] = useState<"en" | "hi" | "or">("hi");
  const [gender, setGender] = useState<"female" | "male">("female");
  const [speechRate, setSpeechRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [ttsText, setTtsText] = useState(LANGUAGES[0].sampleScript);
  const [generatedAudioSrc, setGeneratedAudioSrc] = useState<string | null>(null);
  const [generatedProvider, setGeneratedProvider] = useState<string | null>(null);

  // === Auto Subtitles ===
  const [wordsPerCue, setWordsPerCue] = useState(7);
  const [secPerCue, setSecPerCue] = useState(2.8);

  // === Audio Cleanup ===
  const [cleanupFile, setCleanupFile] = useState<File | null>(null);
  const [highPassHz, setHighPassHz] = useState(95);
  const [vocalBoostDb, setVocalBoostDb] = useState(4);
  const [compression, setCompression] = useState(0.55);
  const [normalize, setNormalize] = useState(true);
  const [cleanedUrl, setCleanedUrl] = useState<string | null>(null);

  // === AI Music ===
  const [musicPrompt, setMusicPrompt] = useState(
    "Atmospheric lo-fi synthwave beat with warm analog bass and dreamy flute melody for cinematic reels"
  );
  const [musicMood, setMusicMood] = useState("Cinematic Synthwave");
  const [musicDuration, setMusicDuration] = useState(15);
  const [synthUrl, setSynthUrl] = useState<string | null>(null);

  // === Verified Consent Voice Cloning ===
  const [consentOwnerName, setConsentOwnerName] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [nonImpersonationAccepted, setNonImpersonationAccepted] = useState(false);
  const [voiceSampleFile, setVoiceSampleFile] = useState<File | null>(null);
  const [cloneScript, setCloneScript] = useState(
    "This verified voice clone was authorized explicitly by the speaker for creative narration."
  );

  useEffect(() => {
    setActiveTool(initialTool);
    setApiAlert(null);
    onToolChange?.(initialTool);
  }, [initialTool, onToolChange]);

  const showToast = (msg: string, tone: "success" | "error" | "info" = "success") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4200);
  };

  const handleLanguageChange = (code: "en" | "hi" | "or") => {
    setLanguage(code);
    const lang = LANGUAGES.find((l) => l.code === code);
    if (lang) setTtsText(lang.sampleScript);
  };

  const buildAutoSubtitleCues = () => {
    const words = ttsText.trim().split(/\s+/).filter(Boolean);
    const cues: Array<{ start: number; end: number; text: string }> = [];
    for (let i = 0; i < words.length; i += wordsPerCue) {
      const chunk = words.slice(i, i + wordsPerCue).join(" ");
      const idx = cues.length;
      cues.push({
        start: Number((idx * secPerCue).toFixed(2)),
        end: Number(((idx + 1) * secPerCue).toFixed(2)),
        text: chunk,
      });
    }
    return cues;
  };

  const handleGenerateTtsApi = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(30);
    setProgressLabel("Synthesizing neural voiceover via connected TTS API...");
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: ttsText,
          language,
          gender,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok) {
        if (data.code === "API_SETUP_REQUIRED") {
          setApiAlert(data);
        } else {
          showToast(data.error || "TTS synthesis failed.", "error");
        }
        return;
      }
      if (data.audioBase64) {
        const src = `data:${data.mimeType};base64,${data.audioBase64}`;
        setGeneratedAudioSrc(src);
        setGeneratedProvider(data.provider);
        showToast(`Voiceover generated via ${data.provider}!`, "success");
      }
    } catch {
      showToast("Could not connect to TTS API route.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleBrowserVoicePreview = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast("Browser speech preview is not available on this device.", "error");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(ttsText);
    const langObj = LANGUAGES.find((l) => l.code === language) || LANGUAGES[1];
    utter.lang = langObj.bcp47;
    utter.rate = speechRate;
    utter.pitch = gender === "female" ? Math.min(1.5, pitch * 1.08) : Math.max(0.7, pitch * 0.9);

    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
      voices.find((v) => v.lang.toLowerCase().includes("en"));
    if (matched) utter.voice = matched;

    window.speechSynthesis.speak(utter);
    showToast(
      `Playing free Browser Speech Preview (${langObj.label} • ${gender})`,
      "info"
    );
  };

  const handleDownloadSubtitles = () => {
    const cues = buildAutoSubtitleCues();
    if (cues.length === 0) {
      showToast("Enter voiceover script text first.", "error");
      return;
    }
    const srt = buildSrtContent(cues);
    triggerBrowserDownload(
      new Blob([srt], { type: "text/plain;charset=utf-8" }),
      `epic-subtitles-${language}.srt`
    );
    showToast(`Downloaded ${cues.length} synced subtitle cues (.SRT)!`, "success");
  };

  const handleAudioCleanup = async () => {
    if (!cleanupFile) {
      showToast("Upload a WAV or MP3 audio clip first.", "error");
      return;
    }
    setBusy(true);
    setProgress(30);
    setProgressLabel("Applying Web Audio high-pass filter, vocal EQ & dynamics...");
    try {
      const { url, wavBlob } = await processAudioCleanup(cleanupFile, {
        highPassHz,
        vocalBoostDb,
        compression,
        normalize,
      });
      setCleanedUrl(url);
      setProgress(100);
      showToast("Audio cleaned & normalized! Ready to preview or download WAV.", "success");
      // Also allow quick direct download if desired
      void wavBlob;
    } catch {
      showToast("Could not decode audio file for cleanup.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateAiMusic = async () => {
    setApiAlert(null);
    setBusy(true);
    setProgress(35);
    setProgressLabel("Requesting AI music synthesis from connected audio provider...");
    try {
      const res = await fetch("/api/ai/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: musicPrompt,
          mood: musicMood,
          durationSeconds: musicDuration,
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok && data.code === "API_SETUP_REQUIRED") {
        setApiAlert(data);
        return;
      }
    } catch {
      showToast("Could not reach AI Music API.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleSynthAmbientPadWav = async (chordStyle: "dreamy" | "devotional" | "cinematic") => {
    setBusy(true);
    setProgress(40);
    setProgressLabel(`Synthesizing ${chordStyle} studio sketch instrumental (10s WAV)...`);
    try {
      const sampleRate = 44100;
      const offline = new OfflineAudioContext(2, sampleRate * 10, sampleRate);
      const chords =
        chordStyle === "devotional"
          ? [
              [146.83, 220, 293.66, 440],
              [164.81, 246.94, 329.63, 493.88],
            ]
          : chordStyle === "cinematic"
            ? [
                [130.81, 196, 261.63, 311.13],
                [116.54, 174.61, 233.08, 293.66],
              ]
            : [
                [220, 261.63, 329.63, 392],
                [174.61, 220, 261.63, 349.23],
              ];

      chords.forEach((chord, idx) => {
        const start = idx * 5;
        chord.forEach((freq) => {
          const osc = offline.createOscillator();
          const gain = offline.createGain();
          osc.type = chordStyle === "devotional" ? "sine" : "triangle";
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.11, start + 1.2);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 4.9);
          osc.connect(gain);
          gain.connect(offline.destination);
          osc.start(start);
          osc.stop(start + 4.95);
        });
      });

      const rendered = await offline.startRendering();
      const blob = encodeAudioBufferToWav(rendered);
      setSynthUrl(URL.createObjectURL(blob));
      setProgress(100);
      showToast(`Synthesized ${chordStyle} WAV soundtrack ready!`, "success");
    } catch {
      // fallback to demo beat
      const demo = await createDemoBeatTrack();
      setSynthUrl(demo.audioUrl);
      setProgress(100);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifiedVoiceClone = async () => {
    setApiAlert(null);
    if (!consentOwnerName.trim() || !consentConfirmed || !nonImpersonationAccepted) {
      showToast(
        "Voice cloning is strictly locked until voice owner name and both consent declarations are verified.",
        "error"
      );
      return;
    }
    setBusy(true);
    setProgress(35);
    setProgressLabel("Verifying legal consent record & checking voice clone API...");
    try {
      const res = await fetch("/api/ai/voice-clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consentOwnerName: consentOwnerName.trim(),
          consentConfirmed,
          nonImpersonationAccepted,
          targetScript: cloneScript,
          consentTimestamp: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      setProgress(100);
      if (!res.ok && data.code === "API_SETUP_REQUIRED") {
        setApiAlert(data);
      } else if (!res.ok) {
        showToast(data.error || "Voice cloning request rejected.", "error");
      }
    } catch {
      showToast("Could not reach Voice Cloning endpoint.", "error");
    } finally {
      setBusy(false);
    }
  };

  const tabs: Array<{ id: AudioToolId; label: string; icon: React.ReactNode }> = [
    { id: "tts-voiceover", label: "Text to Speech & Voiceover", icon: <Volume2 className="w-4 h-4" /> },
    { id: "auto-subtitles", label: "Automatic Subtitles", icon: <FileText className="w-4 h-4" /> },
    { id: "audio-cleanup", label: "Audio Cleanup", icon: <Sliders className="w-4 h-4" /> },
    { id: "ai-music", label: "AI Music", icon: <Music className="w-4 h-4" /> },
    { id: "voice-clone", label: "Voice Cloning (Consent)", icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTool(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              activeTool === t.id
                ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white shadow-[0_8px_22px_rgba(124,58,237,0.4)]"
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

      {/* === TTS & VOICEOVER === */}
      {activeTool === "tts-voiceover" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                <Mic className="w-5 h-5 text-violet-400" />
                AI Voiceover Studio (Hindi • English • Odia)
              </h3>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-mono">
                Male & Female Voices
              </span>
            </div>

            {/* Language & Gender Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs text-[#A5B4D4] block">Language</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => handleLanguageChange(l.code)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                        language === l.code
                          ? "bg-violet-600/35 border-cyan-400/70 text-white"
                          : "bg-[#080D20] border-white/10 text-[#9FB0D4]"
                      }`}
                    >
                      {l.code === "hi" ? "Hindi" : l.code === "or" ? "Odia" : "English"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-[#A5B4D4] block">AI Voice Gender</span>
                <div className="grid grid-cols-2 gap-2">
                  {(["female", "male"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                        gender === g
                          ? "bg-fuchsia-600/30 border-cyan-400/70 text-white"
                          : "bg-[#080D20] border-white/10 text-[#9FB0D4]"
                      }`}
                    >
                      {g} Voice
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A5B4D4] block mb-1.5">
                Voiceover Script ({ttsText.length} / 2500 chars)
              </label>
              <textarea
                rows={5}
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value)}
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3.5 text-sm text-white focus:outline-none focus:border-cyan-400 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Speech Speed</span>
                  <span className="font-mono text-cyan-300">{speechRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.6}
                  step={0.05}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Voice Pitch</span>
                  <span className="font-mono text-cyan-300">{pitch.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.05}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={handleGenerateTtsApi}
                className="btn-epic-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Generate Neural AI Voiceover
              </button>
              <button
                type="button"
                onClick={handleBrowserVoicePreview}
                className="btn-epic-secondary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 text-cyan-400" />
                Browser Speech Preview (Free)
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <h4 className="font-display text-base font-semibold text-white">
              Voiceover Output & Synced Subtitles
            </h4>
            <p className="text-xs text-[#9FB0D4] leading-relaxed">
              Connected ElevenLabs Multilingual v2 or OpenAI TTS delivers studio MP3 voiceovers in Hindi, English, and Odia. Browser speech preview works instantly without any API key.
            </p>

            {generatedAudioSrc ? (
              <div className="rounded-xl bg-[#080D22] border border-emerald-400/35 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-emerald-200">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Generated via {generatedProvider}
                  </span>
                  <a
                    href={generatedAudioSrc}
                    download={`epic-voiceover-${language}.mp3`}
                    className="underline font-semibold"
                  >
                    Download MP3
                  </a>
                </div>
                <audio src={generatedAudioSrc} controls className="w-full" />
              </div>
            ) : (
              <div className="rounded-xl bg-[#080D22] border border-violet-400/20 p-5 text-center space-y-2">
                <Volume2 className="w-8 h-8 text-cyan-400 mx-auto" />
                <p className="text-sm font-medium text-white">
                  Ready for {LANGUAGES.find((l) => l.code === language)?.label} ({gender})
                </p>
                <p className="text-xs text-[#8FA3CE]">
                  Click &ldquo;Browser Speech Preview&rdquo; to audition immediately, or configure ElevenLabs / OpenAI for downloadable neural audio.
                </p>
              </div>
            )}

            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadSubtitles}
                className="btn-epic-secondary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                Export Auto Subtitles (.SRT)
              </button>
              <button
                type="button"
                onClick={() => {
                  saveLocalProject({
                    title: `Voiceover (${language.toUpperCase()} - ${gender})`,
                    toolId: "tts-voiceover",
                    category: "audio",
                    style: "Cinematic",
                    aspectRatio: "16:9",
                    thumbnailUrl: "/images/hero-cinema.jpg",
                    notes: ttsText.slice(0, 120),
                    state: { language, gender, ttsText, speechRate, pitch },
                  });
                  onProjectSaved?.();
                  showToast("Saved voiceover script to My Projects!", "success");
                }}
                className="btn-epic-secondary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-violet-400" />
                Save Script
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === AUTO SUBTITLES === */}
      {activeTool === "auto-subtitles" && (
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Automatic Subtitles Generator (.SRT)
              </h3>
              <p className="text-xs text-[#9FB0D4]">
                Automatically splits your Hindi, English, or Odia script into timed caption blocks ready for YouTube, Reels & Video Editor.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadSubtitles}
              className="btn-epic-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download .SRT File
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <textarea
                rows={4}
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value)}
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3 text-sm text-white"
              />
            </div>
            <div className="space-y-3 rounded-xl bg-[#080D22] border border-white/10 p-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Words per subtitle</span>
                  <span className="font-mono text-cyan-300">{wordsPerCue}</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={14}
                  value={wordsPerCue}
                  onChange={(e) => setWordsPerCue(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Seconds per cue</span>
                  <span className="font-mono text-cyan-300">{secPerCue}s</span>
                </div>
                <input
                  type="range"
                  min={1.2}
                  max={6}
                  step={0.2}
                  value={secPerCue}
                  onChange={(e) => setSecPerCue(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[260px] overflow-y-auto">
            {buildAutoSubtitleCues().map((cue, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#080D22] border border-violet-400/20 p-3 space-y-1"
              >
                <div className="text-[11px] font-mono text-cyan-300">
                  #{idx + 1} • {cue.start}s → {cue.end}s
                </div>
                <p className="text-xs text-white leading-relaxed">{cue.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === AUDIO CLEANUP === */}
      {activeTool === "audio-cleanup" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
            <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-400" />
              Real Browser Audio Cleanup & Vocal Mastering
            </h3>
            <label className="block rounded-xl border-2 border-dashed border-emerald-400/35 hover:border-cyan-400/60 bg-[#080D20] p-6 text-center cursor-pointer">
              <Upload className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-white block">
                {cleanupFile ? cleanupFile.name : "Upload MP3 or WAV audio to clean noise & boost vocals"}
              </span>
              <span className="text-xs text-[#8FA3CE] mt-1 block">
                Runs locally in Web Audio OfflineContext — real downloadable 16-bit WAV output
              </span>
              <input
                type="file"
                accept="audio/mpeg,audio/wav,audio/x-wav"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setCleanupFile(f);
                }}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Rumble Cut (High-Pass)</span>
                  <span className="font-mono text-cyan-300">{highPassHz} Hz</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={240}
                  value={highPassHz}
                  onChange={(e) => setHighPassHz(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Vocal Clarity EQ (+2.8kHz)</span>
                  <span className="font-mono text-cyan-300">+{vocalBoostDb} dB</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={vocalBoostDb}
                  onChange={(e) => setVocalBoostDb(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A5B4D4]">Dynamics Compression</span>
                  <span className="font-mono text-cyan-300">{Math.round(compression * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={compression}
                  onChange={(e) => setCompression(Number(e.target.value))}
                  className="w-full epic-slider"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-white bg-[#080D22] border border-white/10 rounded-xl px-3.5 py-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={normalize}
                  onChange={(e) => setNormalize(e.target.checked)}
                  className="accent-emerald-400 w-4 h-4"
                />
                <span>Studio Loudness Normalization (-0.8 dB peak)</span>
              </label>
            </div>

            <button
              type="button"
              disabled={busy || !cleanupFile}
              onClick={handleAudioCleanup}
              className="btn-epic-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              Clean Audio & Render Master WAV
            </button>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <h4 className="font-display text-base font-semibold text-white">
              Cleaned Audio Output
            </h4>
            {cleanedUrl ? (
              <div className="rounded-xl bg-[#080D22] border border-emerald-400/35 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-emerald-200">
                  <span className="font-semibold inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Mastered WAV Ready
                  </span>
                  <a href={cleanedUrl} download="epic-cleaned-audio.wav" className="underline font-semibold">
                    Download WAV
                  </a>
                </div>
                <audio src={cleanedUrl} controls className="w-full" />
              </div>
            ) : (
              <p className="text-xs text-[#9FB0D4] leading-relaxed">
                Upload any recorded voiceover or song to filter out low-end mic rumble, lift vocal presence, compress dynamics, and export a crisp normalized WAV directly in your browser.
              </p>
            )}
          </div>
        </div>
      )}

      {/* === AI MUSIC === */}
      {activeTool === "ai-music" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
            <h3 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <Music className="w-5 h-5 text-fuchsia-400" />
              AI Music Generation & Ambient Score Sketchpad
            </h3>
            <textarea
              rows={3}
              value={musicPrompt}
              onChange={(e) => setMusicPrompt(e.target.value)}
              className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-4">
              <select
                value={musicMood}
                onChange={(e) => setMusicMood(e.target.value)}
                className="rounded-xl bg-[#080D22] border border-white/15 px-3 py-2.5 text-xs text-white"
              >
                <option>Cinematic Synthwave</option>
                <option>Fantasy Orchestral</option>
                <option>Devotional Ambient</option>
                <option>Romantic Lo-Fi</option>
                <option>High-Energy Trap</option>
              </select>
              <div className="flex items-center justify-between px-3 rounded-xl bg-[#080D22] border border-white/15 text-xs">
                <span className="text-[#A5B4D4]">Length</span>
                <span className="font-mono text-cyan-300">{musicDuration}s</span>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGenerateAiMusic}
              className="btn-epic-primary px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Generate via Connected AI Music API
            </button>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <p className="text-xs font-semibold text-cyan-300">
                Free Instant Browser Synth Score Sketchpad (No API Needed)
              </p>
              <div className="flex flex-wrap gap-2">
                {(["dreamy", "cinematic", "devotional"] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    disabled={busy}
                    onClick={() => handleSynthAmbientPadWav(style)}
                    className="btn-epic-secondary px-3.5 py-2 rounded-xl text-xs font-semibold capitalize"
                  >
                    Synthesize {style} Pad (10s WAV)
                  </button>
                ))}
              </div>
            </div>

            {synthUrl && (
              <div className="rounded-xl bg-[#080D22] border border-cyan-400/35 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-cyan-200">
                  <span className="font-semibold">Browser Synth Soundtrack Ready</span>
                  <a href={synthUrl} download="epic-studio-score.wav" className="underline font-semibold">
                    Download WAV
                  </a>
                </div>
                <audio src={synthUrl} controls className="w-full" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* === VOICE CLONING (STRICT VERIFIED CONSENT) === */}
      {activeTool === "voice-clone" && (
        <div className="glass-card rounded-2xl p-6 max-w-3xl space-y-5 border-amber-400/30">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Ethical AI Voice Cloning — Mandatory Verified Consent
              </h3>
              <p className="text-xs text-[#A5B4D4] mt-1 leading-relaxed">
                EPIC AI STUDIO prohibits unauthorized voice cloning or impersonation. You must provide the voice owner&apos;s full name and verify explicit legal permission before any voice cloning request is processed.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#A5B4D4] block mb-1.5">
                Verified Voice Owner Full Name *
              </label>
              <input
                type="text"
                value={consentOwnerName}
                onChange={(e) => setConsentOwnerName(e.target.value)}
                placeholder="Enter the consenting speaker's full name"
                className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-[#A5B4D4] block mb-1.5">
                Reference Audio Sample (WAV / MP3)
              </label>
              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-violet-400/35 bg-[#070B1A] px-3 py-2.5 text-xs text-cyan-200 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span className="truncate">
                  {voiceSampleFile ? voiceSampleFile.name : "Choose voice sample (optional until API connected)"}
                </span>
                <input
                  type="file"
                  accept="audio/mpeg,audio/wav"
                  className="hidden"
                  onChange={(e) => setVoiceSampleFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs text-[#A5B4D4] block mb-1.5">
              Test Narration Script
            </label>
            <textarea
              rows={2}
              value={cloneScript}
              onChange={(e) => setCloneScript(e.target.value)}
              className="w-full rounded-xl bg-[#070B1A] border border-violet-400/30 p-3 text-sm text-white"
            />
          </div>

          <div className="space-y-2.5 rounded-xl bg-[#080D22] border border-amber-400/25 p-4">
            <label className="flex items-start gap-2.5 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={consentConfirmed}
                onChange={(e) => setConsentConfirmed(e.target.checked)}
                className="accent-amber-400 w-4 h-4 mt-0.5"
              />
              <span>
                I confirm that I am the voice owner or hold explicit, documented written/recorded consent from <strong>{consentOwnerName || "the named speaker"}</strong> to synthesize this voice.
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={nonImpersonationAccepted}
                onChange={(e) => setNonImpersonationAccepted(e.target.checked)}
                className="accent-amber-400 w-4 h-4 mt-0.5"
              />
              <span>
                I will not use this technology to impersonate public figures, commit fraud, bypass voice biometrics, or deceive listeners without disclosure.
              </span>
            </label>
          </div>

          <button
            type="button"
            disabled={busy || !consentConfirmed || !nonImpersonationAccepted || !consentOwnerName.trim()}
            onClick={handleVerifiedVoiceClone}
            className="btn-epic-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-45"
          >
            <ShieldAlert className="w-4 h-4" />
            Verify Consent & Request Voice Clone API
          </button>
        </div>
      )}
    </div>
  );
}
