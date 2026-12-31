"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sparkles, FolderKanban, Cpu, Download, BookOpen } from "lucide-react";
import { EpicLogo } from "./EpicLogo";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "AI Tools", href: "/studio" },
  { label: "My Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projectCount, setProjectCount] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("epic_ai_studio_projects_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setProjectCount(parsed.length);
      }
    } catch {
      // ignore
    }
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#060916]/88 backdrop-blur-xl border-b border-violet-500/25 shadow-[0_12px_40px_rgba(3,6,18,0.85)]"
          : "bg-[#05060D]/60 backdrop-blur-md border-b border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0 focus:outline-none">
          <EpicLogo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  active
                    ? "text-white bg-violet-500/20 border border-violet-400/35 shadow-[0_0_20px_rgba(139,92,246,0.2)]"
                    : "text-[#B3C1E0] hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                {item.href === "/projects" && (
                  <FolderKanban className="w-3.5 h-3.5 text-cyan-400" />
                )}
                <span>{item.label}</span>
                {item.href === "/projects" && projectCount !== null && (
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    {projectCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/guide"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0F1633]/90 border border-fuchsia-400/30 text-[#E2D6FF] hover:border-cyan-400/60 hover:text-white transition-colors"
            title="Step-by-step guide in Hinglish, Hindi & English"
          >
            <BookOpen className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Guide</span>
          </Link>
          <Link
            href="/install"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0F1633]/90 border border-violet-400/35 text-[#D6E2FF] hover:border-cyan-400/60 hover:text-white transition-colors"
            title="Download setup scripts & install EPIC AI STUDIO"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Install</span>
          </Link>
          <Link
            href="/about#api-status"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0F1633]/90 border border-blue-400/25 text-[#C6D5F5] hover:border-cyan-400/50 transition-colors"
            title="View live AI API provider status"
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>API Status</span>
          </Link>
          <Link
            href="/studio"
            className="btn-epic-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Creating</span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/studio"
            className="btn-epic-primary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-xl bg-white/5 border border-violet-400/25 text-white hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#070B1A]/98 backdrop-blur-2xl border-b border-violet-500/30 px-4 pt-3 pb-5 space-y-1.5 shadow-2xl">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-gradient-to-r from-violet-600/30 to-blue-600/25 border border-violet-400/40 text-white"
                    : "text-[#B8C7E5] hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="text-[11px] font-mono text-cyan-300">Active</span>
                )}
              </Link>
            );
          })}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/guide"
              onClick={() => setMobileOpen(false)}
              className="btn-epic-secondary px-4 py-2.5 rounded-xl text-sm font-medium text-center inline-flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-fuchsia-400" />
              <span>How to Use (Hinglish / हिन्दी)</span>
            </Link>
            <Link
              href="/install"
              onClick={() => setMobileOpen(false)}
              className="btn-epic-secondary px-4 py-2.5 rounded-xl text-sm font-medium text-center inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>Download &amp; Install App</span>
            </Link>
            <Link
              href="/about#api-status"
              onClick={() => setMobileOpen(false)}
              className="btn-epic-secondary px-4 py-2.5 rounded-xl text-sm font-medium text-center"
            >
              Check Live AI API Status
            </Link>
            <p className="text-[11px] text-center text-[#8FA3CE]">
              100% Free Access • No Login • No Subscription
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
