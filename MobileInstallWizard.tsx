"use client";

import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Download,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Sparkles,
  Globe,
  Terminal,
  ShieldCheck,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { PhoneInstallSimulator } from "./PhoneInstallSimulator";

type MobileLang = "hinglish" | "hi" | "en";
type DetectedDevice = "android" | "ios" | "desktop";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const MOBILE_COPY = {
  hinglish: {
    badge: "Mobile App Install Guide (Android & iPhone)",
    title: "Mobile Pe EPIC AI STUDIO Kaise Install Karein?",
    subtitle:
      "Play Store ya kisi APK file ki zaroorat nahi! EPIC AI STUDIO ek fast Progressive Web App (PWA) hai — sirf 10 seconds mein aapke phone ki Home Screen par full-screen app ki tarah install ho jata hai.",
    detectedPrefix: "Detected Device:",
    installNow: "Abhi Phone Par Install Karein",
    installed: "App Aapke Device Par Install Ho Chuka Hai",
    shareLink: "Phone Par Link Share Karein",
    copyLink: "App Link Copy Karein",
    copied: "Link Copy Ho Gaya!",
    androidTitle: "Android Phone / Tablet (Chrome, Edge, Samsung Internet)",
    androidSteps: [
      "Apne Android phone mein Google Chrome (ya Samsung Internet / Edge) kholein aur EPIC AI STUDIO link open karein.",
      "Screen ke top-right corner mein 3-dot menu (⋮) icon par tap karein.",
      "Menu mein 'Install App' ya 'Add to Home screen' par tap karein.",
      "'Install' confirm karein — 5 second mein EPIC AI STUDIO icon aapki Home Screen par aa jayega aur bina browser bar ke full-screen chalega!",
    ],
    iosTitle: "iPhone / iPad (Safari Browser)",
    iosNote: "Zaroori Tip: iPhone par Chrome se install nahi hota — link ko Apple Safari browser mein kholein.",
    iosSteps: [
      "Apne iPhone ya iPad par Safari browser mein EPIC AI STUDIO open karein.",
      "Niche toolbar mein beech wale Share icon (square ke andar upar arrow ↑) par tap karein.",
      "Niche scroll karein aur 'Add to Home Screen' option par tap karein.",
      "Top-right mein 'Add' par tap karein — ab EPIC AI STUDIO app icon se seedha open hoga!",
    ],
    whyPwaTitle: "PWA App Install Karne Ke Fayde",
    benefits: [
      "Zero Login & Zero Storage: Play Store download ya email signup nahi.",
      "Full-Screen Studio: Bina browser address bar ke clean mobile editing.",
      "Quick Shortcuts: Home icon ko long-press karke seedha Music to Video, Photo Studio, Voiceover ya Editor kholein.",
      "Auto-Updated: Har naya AI tool bina dobara download kiye turant milta hai.",
    ],
    termuxTitle: "Advanced (Optional): Android Phone Par Offline Server (Termux)",
    termuxDesc:
      "Agar aap developer hain aur phone ke andar local Node.js + FFmpeg server chalana chahte hain, toh F-Droid se Termux install karke ye commands chalayein:",
  },
  hi: {
    badge: "मोबाइल ऐप इंस्टॉल गाइड (Android और iPhone)",
    title: "मोबाइल पर EPIC AI STUDIO कैसे इंस्टॉल करें?",
    subtitle:
      "किसी Play Store या APK फाइल की ज़रूरत नहीं! EPIC AI STUDIO एक तेज़ Progressive Web App (PWA) है जो सिर्फ 10 सेकंड में आपके फोन की होम स्क्रीन पर फुल-स्क्रीन ऐप की तरह इंस्टॉल हो जाता है।",
    detectedPrefix: "पहचाना गया डिवाइस:",
    installNow: "अभी फोन पर इंस्टॉल करें",
    installed: "ऐप आपके डिवाइस पर इंस्टॉल हो चुका है",
    shareLink: "फोन पर लिंक शेयर करें",
    copyLink: "लिंक कॉपी करें",
    copied: "लिंक कॉपी हो गया!",
    androidTitle: "Android फोन / टैबलेट (Chrome, Edge, Samsung Internet)",
    androidSteps: [
      "अपने Android फोन में Google Chrome खोलें और EPIC AI STUDIO वेबसाइट खोलें।",
      "ऊपर दाईं ओर बने तीन डॉट मेनू (⋮) पर टैप करें।",
      "मेनू में 'Install App' या 'Add to Home screen' पर टैप करें।",
      "'Install' की पुष्टि करें — ऐप आइकन आपकी होम स्क्रीन पर जुड़ जाएगा!",
    ],
    iosTitle: "iPhone / iPad (Safari ब्राउज़र)",
    iosNote: "ज़रूरी सूचना: iPhone पर इसे Safari ब्राउज़र में खोलकर ही होम स्क्रीन पर जोड़ा जा सकता है।",
    iosSteps: [
      "अपने iPhone या iPad पर Safari ब्राउज़र में EPIC AI STUDIO खोलें।",
      "नीचे टूलबार में बीच वाले Share आइकन (↑) पर टैप करें।",
      "नीचे स्क्रॉल करके 'Add to Home Screen' पर टैप करें।",
      "ऊपर दाईं ओर 'Add' दबाएं — अब ऐप सीधे होम स्क्रीन से खुलेगा!",
    ],
    whyPwaTitle: "मोबाइल PWA ऐप के फायदे",
    benefits: [
      "कोई लॉगिन या पासवर्ड नहीं — खोलते ही सीधा क्रिएट करें।",
      "बहुत कम स्पेस लेता है और अपने आप अपडेट रहता है।",
      "बिना ब्राउज़र बार के फुल-स्क्रीन वीडियो और फोटो एडिटिंग।",
      "आइकन दबाकर रखने पर सीधे Music to Video और Photo Studio खुलते हैं।",
    ],
    termuxTitle: "एडवांस्ड (वैकल्पिक): Android में Termux से लोकल सर्वर चलाएं",
    termuxDesc:
      "यदि आप फोन के अंदर खुद का Node.js + FFmpeg सर्वर चलाना चाहते हैं, तो F-Droid से Termux इंस्टॉल करके ये कमांड चलाएं:",
  },
  en: {
    badge: "Mobile App Install Guide (Android & iPhone)",
    title: "How to Install EPIC AI STUDIO on Mobile",
    subtitle:
      "No Play Store download or APK sideloading needed. EPIC AI STUDIO is an installable Progressive Web App (PWA) that adds a full-screen studio icon to your phone's home screen in 10 seconds.",
    detectedPrefix: "Detected Device:",
    installNow: "Install Now on This Device",
    installed: "App Already Installed on This Device",
    shareLink: "Share Link to Phone",
    copyLink: "Copy App Link",
    copied: "Link Copied!",
    androidTitle: "Android Phone / Tablet (Chrome, Edge, Samsung Internet)",
    androidSteps: [
      "Open EPIC AI STUDIO inside Google Chrome (or Samsung Internet / Edge) on your Android phone.",
      "Tap the three-dot menu icon (⋮) in the top-right corner of Chrome.",
      "Tap 'Install App' (or 'Add to Home screen' → 'Install').",
      "Launch EPIC AI STUDIO directly from your home screen in full-screen app mode!",
    ],
    iosTitle: "iPhone / iPad (Safari Browser)",
    iosNote: "Important: On iOS/iPadOS, open the link in Apple Safari (Chrome on iOS does not support Add to Home Screen web apps).",
    iosSteps: [
      "Open EPIC AI STUDIO in Safari on your iPhone or iPad.",
      "Tap the Share button (square with an upward arrow ↑) in the bottom toolbar.",
      "Scroll down and tap 'Add to Home Screen'.",
      "Keep 'Open as Web App' enabled and tap 'Add' in the top-right corner.",
    ],
    whyPwaTitle: "Why Install as a Mobile PWA",
    benefits: [
      "Zero login, zero account, and instant launch from your phone home screen.",
      "Full-screen editing workspace without browser address bars.",
      "App-icon quick shortcuts to Music to Video, Photo Studio, Voiceover & Editor.",
      "Automatic updates with offline shell caching via Service Worker.",
    ],
    termuxTitle: "Advanced (Optional): Self-Host Locally Inside Android (Termux)",
    termuxDesc:
      "Developers who want to run the Node.js + FFmpeg server locally on an Android phone can install Termux from F-Droid and run:",
  },
};

export function MobileInstallWizard() {
  const [lang, setLang] = useState<MobileLang>("hinglish");
  const [device, setDevice] = useState<DetectedDevice>("android");
  const [selectedGuide, setSelectedGuide] = useState<"android" | "ios">("android");
  const [activeStep, setActiveStep] = useState(0);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [swActive, setSwActive] = useState(false);
  const [isTempSandbox, setIsTempSandbox] = useState(false);

  useEffect(() => {
    const host = window.location.hostname || "";
    if (host.endsWith(".e2b.app") || host.includes("e2b-")) {
      setIsTempSandbox(true);
    }
    const ua = navigator.userAgent || "";
    if (/android/i.test(ua)) {
      setDevice("android");
      setSelectedGuide("android");
    } else if (/iphone|ipad|ipod/i.test(ua)) {
      setDevice("ios");
      setSelectedGuide("ios");
    } else {
      setDevice("desktop");
      setSelectedGuide("android");
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwActive(true))
        .catch(() => {});
    }

    if (
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone
    ) {
      setIsInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const t = MOBILE_COPY[lang];

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (device === "ios") {
      setSelectedGuide("ios");
      setStatusNote(
        "iPhone Safari: Niche Share (↑) button dabayein → 'Add to Home Screen' → 'Add' par tap karein."
      );
    } else {
      setSelectedGuide("android");
      setStatusNote(
        "Android Chrome: Upar right corner ke 3-dot menu (⋮) par tap karein → 'Install App' ya 'Add to Home screen' chunein."
      );
    }
  };

  const handleShareOrCopy = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/install`
        : "/install";

    if (typeof navigator !== "undefined" && navigator.share && device !== "desktop") {
      try {
        await navigator.share({
          title: "EPIC AI STUDIO – Free AI Video & Photo App",
          text: "Install EPIC AI STUDIO free on mobile (No login required):",
          url,
        });
        return;
      } catch {
        // user cancelled share, fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore
    }
  };

  const deviceLabel =
    device === "android"
      ? "Android Mobile"
      : device === "ios"
        ? "iPhone / iPad (iOS)"
        : "Desktop / Laptop";

  return (
    <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border-cyan-400/40 relative overflow-hidden">
      <div className="absolute -top-24 left-1/3 w-72 h-72 rounded-full bg-cyan-500/15 blur-[100px] pointer-events-none" />

      {/* Temporary Sandbox / 403 Forbidden Explanation Notice */}
      {isTempSandbox && (
        <div className="relative rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-500/15 via-[#1C142B]/95 to-rose-500/10 p-4 sm:p-5 flex items-start gap-3.5">
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm text-amber-100 leading-relaxed">
            <div className="font-bold text-amber-200">
              {lang === "hi"
                ? "महत्वपूर्ण सूचना: यह एक अस्थायी (Temporary) प्रीव्यू लिंक है"
                : lang === "en"
                  ? "Important: You Are Viewing a Temporary Preview Sandbox"
                  : "Zaroori Notice: Ye Temporary Preview Sandbox Link Hai (403 Error Se Bachein)"}
            </div>
            <p className="text-xs text-amber-100/90">
              {lang === "hi"
                ? "*.e2b.app लिंक कुछ समय बाद बंद (sleep) हो जाते हैं और मोबाइल Chrome में '403 FORBIDDEN — UNABLE TO RESUME SANDBOX' एरर दे सकते हैं। तुरंत ऑफ़लाइन चलाने के लिए HTML फ़ाइल या स्थायी वेबसाइट के लिए पूरा ZIP डाउनलोड करें।"
                : lang === "en"
                  ? "*.e2b.app preview URLs sleep automatically and return '403 FORBIDDEN — UNABLE TO RESUME SANDBOX' on mobile Chrome. Download the Offline Mobile HTML file (works forever with zero server) or the full Source ZIP to deploy permanently on Vercel/Render."
                  : "*.e2b.app preview link kuch der baad sleep ho jata hai — isliye mobile Chrome mein '403 FORBIDDEN — UNABLE TO RESUME SANDBOX' aa sakta hai. Bina 403 error ke chalane ke liye Offline Mobile App (.html) ya Full Source ZIP (.zip) download karein!"}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href="/api/download/mobile-html"
                download="EPIC-AI-STUDIO-Mobile-Offline.html"
                className="px-3 py-1.5 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-xs font-semibold hover:bg-emerald-500/35"
              >
                ⬇️ Offline Mobile App (.html)
              </a>
              <a
                href="/api/download/source-zip"
                download="epic-ai-studio-source.zip"
                className="px-3 py-1.5 rounded-lg bg-violet-500/25 border border-violet-400/50 text-violet-100 text-xs font-semibold hover:bg-violet-500/35"
              >
                ⬇️ Full Source ZIP (.zip)
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Header Row */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-fuchsia-500/20 border border-fuchsia-400/35 text-fuchsia-200">
          <Smartphone className="w-3.5 h-3.5 text-cyan-300" />
          {t.badge}
        </span>

        {/* Language Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#070B1A] border border-violet-400/30">
          <Globe className="w-4 h-4 text-cyan-400 ml-2 mr-1" />
          {(
            [
              { id: "hinglish", label: "Hinglish" },
              { id: "hi", label: "हिन्दी" },
              { id: "en", label: "English" },
            ] as const
          ).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLang(l.id)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                lang === l.id
                  ? "bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-white"
                  : "text-[#A5B4D4] hover:text-white"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Title + Actions */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.title}
          </h2>
          <p className="text-sm text-[#C2D1EE] leading-relaxed">{t.subtitle}</p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200">
              {t.detectedPrefix} {deviceLabel}
            </span>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 inline-flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {swActive ? "Offline Service Worker Active" : "PWA Manifest Ready"}
            </span>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-400/35 text-violet-200">
              192px &amp; 512px Icons Ready
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleInstallClick}
            disabled={isInstalled}
            className="btn-epic-primary py-3 px-5 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isInstalled ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>{t.installed}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>{t.installNow}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShareOrCopy}
            className="btn-epic-secondary py-2.5 px-5 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">{t.copied}</span>
              </>
            ) : device !== "desktop" ? (
              <>
                <Share2 className="w-4 h-4 text-cyan-400" />
                <span>{t.shareLink}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-cyan-400" />
                <span>{t.copyLink}</span>
              </>
            )}
          </button>

          {statusNote && (
            <div className="rounded-xl bg-cyan-500/12 border border-cyan-400/35 p-3 text-xs text-cyan-100 leading-relaxed">
              {statusNote}
            </div>
          )}
        </div>
      </div>

      {/* Android vs iPhone Selector & Visual Step Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedGuide("android");
              setActiveStep(0);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              selectedGuide === "android"
                ? "bg-gradient-to-r from-emerald-600 to-cyan-500 text-white shadow-[0_8px_22px_rgba(16,185,129,0.3)]"
                : "bg-[#080D22] border border-white/10 text-[#B4C3E4] hover:text-white"
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Android (Chrome / Edge)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedGuide("ios");
              setActiveStep(0);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              selectedGuide === "ios"
                ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-[0_8px_22px_rgba(168,85,247,0.35)]"
                : "bg-[#080D22] border border-white/10 text-[#B4C3E4] hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>iPhone &amp; iPad (Safari)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Clickable Step-by-Step Guide Card */}
          <div className="lg:col-span-7 rounded-2xl bg-[#080D22]/95 border border-violet-400/25 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                {selectedGuide === "android" ? t.androidTitle : t.iosTitle}
              </h3>
              <span className="text-[11px] font-mono text-cyan-300">
                Tap any step to preview
              </span>
            </div>

            {selectedGuide === "ios" && (
              <div className="rounded-xl bg-amber-500/12 border border-amber-400/35 px-3.5 py-2.5 text-xs text-amber-200">
                {t.iosNote}
              </div>
            )}

            <div className="space-y-2.5">
              {(selectedGuide === "android" ? t.androidSteps : t.iosSteps).map(
                (step, idx) => {
                  const isCurrent = activeStep === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`w-full text-left rounded-xl p-3.5 flex items-start gap-3 border transition-all ${
                        isCurrent
                          ? "bg-gradient-to-r from-violet-600/25 via-blue-600/20 to-cyan-500/20 border-cyan-400/70 shadow-[0_0_22px_rgba(34,211,238,0.2)]"
                          : "bg-[#050814] border-white/10 hover:border-violet-400/45"
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-bold text-white flex items-center justify-center shrink-0 ${
                          selectedGuide === "android"
                            ? "bg-gradient-to-br from-emerald-500 to-cyan-500"
                            : "bg-gradient-to-br from-violet-600 to-fuchsia-500"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-[#E4ECFF] leading-relaxed">
                        {step}
                      </p>
                    </button>
                  );
                }
              )}
            </div>

            <div className="rounded-xl bg-[#050814] border border-cyan-400/20 p-4 space-y-2">
              <div className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                {t.whyPwaTitle}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#B8C7E5]">
                {t.benefits.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Visual Phone Simulator */}
          <div className="lg:col-span-5 rounded-2xl bg-[#080D22]/90 border border-cyan-400/25 p-5 flex flex-col items-center justify-center">
            <PhoneInstallSimulator
              mode={selectedGuide}
              activeStep={activeStep}
              onStepChange={setActiveStep}
            />
          </div>
        </div>
      </div>

      {/* Optional Advanced Termux Local Server Box */}
      <div className="rounded-2xl bg-[#050814]/90 border border-violet-400/25 p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span>{t.termuxTitle}</span>
        </div>
        <p className="text-xs text-[#9FB0D4]">{t.termuxDesc}</p>
        <pre className="p-3 rounded-xl bg-[#04060D] border border-white/10 text-xs font-mono text-cyan-200 overflow-x-auto">
          <code>{`pkg update && pkg install -y nodejs-lts postgresql ffmpeg git
npm install
npx drizzle-kit push --force
npm run build && npm run start`}</code>
        </pre>
      </div>
    </section>
  );
}
