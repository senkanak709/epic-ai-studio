"use client";

import React from "react";
import { AlertTriangle, KeyRound, Terminal, CheckCircle2, Loader2, Info } from "lucide-react";
import { ApiSetupAlert } from "@/lib/studio-types";

interface ApiSetupBannerProps {
  alert: ApiSetupAlert | null;
  onDismiss?: () => void;
}

export function ApiSetupBanner({ alert, onDismiss }: ApiSetupBannerProps) {
  if (!alert) return null;

  return (
    <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/15 via-[#181329]/95 to-[#0D132B]/95 p-4 sm:p-5 shadow-[0_12px_36px_rgba(245,158,11,0.16)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5 text-amber-300" />
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-200 border border-amber-400/40">
                <AlertTriangle className="w-3.5 h-3.5" />
                API Setup Required
              </span>
              <span className="text-xs font-mono text-amber-300/80">
                {alert.service}
              </span>
            </div>
            <p className="text-sm text-[#F4F7FF] leading-relaxed">
              {alert.setupHint ||
                "This AI generation feature requires a server-side API key to be configured. No simulated or fake media was generated."}
            </p>
            {alert.missingEnvVars && alert.missingEnvVars.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-[#A5B4D4] inline-flex items-center gap-1 mr-1">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Server `.env` keys:
                </span>
                {alert.missingEnvVars.map((envVar) => (
                  <code
                    key={envVar}
                    className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#070B1A] border border-violet-400/30 text-cyan-300"
                  >
                    {envVar}
                  </code>
                ))}
              </div>
            )}
            {alert.supportedProviders && alert.supportedProviders.length > 0 && (
              <p className="text-xs text-[#9FB0D4]">
                Supported providers: {alert.supportedProviders.join(" • ")}
              </p>
            )}
            {alert.freeTierNotice && (
              <p className="text-xs text-emerald-300/90 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>{alert.freeTierNotice}</span>
              </p>
            )}
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-xs text-[#9FB0D4] hover:text-white px-2 py-1 rounded-lg bg-white/5 border border-white/10 shrink-0"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

interface ProgressIndicatorProps {
  active: boolean;
  label: string;
  progress: number;
  sublabel?: string;
}

export function ProgressIndicator({
  active,
  label,
  progress,
  sublabel,
}: ProgressIndicatorProps) {
  if (!active) return null;
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className="rounded-xl border border-violet-400/35 bg-[#0C132D]/90 p-4 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-white">
          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
          {label}
        </span>
        <span className="font-mono text-cyan-300">{Math.round(clamped)}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#22D3EE] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
      {sublabel && <p className="text-xs text-[#9FB0D4]">{sublabel}</p>}
    </div>
  );
}

export function StatusToast({
  message,
  tone = "success",
}: {
  message: string | null;
  tone?: "success" | "error" | "info";
}) {
  if (!message) return null;
  const styles =
    tone === "error"
      ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
      : tone === "info"
        ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-100"
        : "border-emerald-400/40 bg-emerald-500/15 text-emerald-100";

  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2.5 ${styles}`}
    >
      {tone === "success" ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
      ) : tone === "error" ? (
        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
      ) : (
        <Info className="w-4 h-4 text-cyan-300 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}
