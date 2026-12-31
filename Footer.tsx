"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles, HardDrive, Mail } from "lucide-react";
import { EpicLogo } from "./EpicLogo";

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-violet-500/20 bg-[#050814]/95 backdrop-blur-xl">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <EpicLogo size="md" showTagline />
            <p className="text-sm text-[#9FB0D4] leading-relaxed">
              Free-to-access online AI video, photo, music video, and voiceover
              studio built for mobile & desktop creators. Zero login, zero
              subscriptions, zero hidden paywalls.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                No Login Required
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300">
                <HardDrive className="w-3.5 h-3.5" />
                Local-First Projects
              </span>
            </div>
          </div>

          {/* AI Studios */}
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Creative Studios
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9FB0D4]">
              <li>
                <Link href="/studio/music-to-video" className="hover:text-cyan-300 transition-colors">
                  Music to Video Studio
                </Link>
              </li>
              <li>
                <Link href="/studio/text-to-video" className="hover:text-cyan-300 transition-colors">
                  Text & Image to Video
                </Link>
              </li>
              <li>
                <Link href="/studio/text-to-image" className="hover:text-cyan-300 transition-colors">
                  AI Photo & Poster Studio
                </Link>
              </li>
              <li>
                <Link href="/studio/tts-voiceover" className="hover:text-cyan-300 transition-colors">
                  Hindi / English / Odia Voiceovers
                </Link>
              </li>
              <li>
                <Link href="/studio/timeline-editor" className="hover:text-cyan-300 transition-colors">
                  Multi-Track Video Editor
                </Link>
              </li>
              <li>
                <Link href="/studio/quick-auto-captions" className="hover:text-cyan-300 transition-colors">
                  11 Quick AI Creator Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9FB0D4]">
              <li>
                <Link href="/" className="hover:text-cyan-300 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-cyan-300 transition-colors">
                  My Local Projects
                </Link>
              </li>
              <li>
                <Link href="/guide" className="text-fuchsia-300 font-medium hover:text-white transition-colors">
                  How to Use Guide (Hinglish / हिन्दी)
                </Link>
              </li>
              <li>
                <Link href="/install" className="text-cyan-300 font-medium hover:text-white transition-colors">
                  Download &amp; Install Center
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-cyan-300 transition-colors">
                  About &amp; Deployment Guide
                </Link>
              </li>
              <li>
                <Link href="/about#api-status" className="hover:text-cyan-300 transition-colors">
                  AI API Setup Status
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-cyan-300 transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Privacy */}
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Legal & Trust
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9FB0D4]">
              <li>
                <Link href="/privacy" className="hover:text-cyan-300 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-cyan-300 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/studio/voice-clone" className="hover:text-cyan-300 transition-colors">
                  Voice Cloning Consent Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex items-center gap-1.5 hover:text-cyan-300 transition-colors">
                  <Mail className="w-3.5 h-3.5 text-violet-400" />
                  Studio Contact Form
                </Link>
              </li>
            </ul>
            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200/90 leading-relaxed">
              Projects are stored locally in your browser. Export project
              backups regularly before clearing browser data.
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7D90B8]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>
              © {new Date().getFullYear()} EPIC AI STUDIO — Free AI Video & Photo Creation Platform.
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
