"use client";

import React from "react";

interface EpicLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function EpicLogo({ size = "md", showTagline = false }: EpicLogoProps) {
  const iconDim = size === "sm" ? 32 : size === "lg" ? 48 : 38;
  const titleClass =
    size === "sm"
      ? "text-base"
      : size === "lg"
        ? "text-2xl"
        : "text-lg";

  return (
    <div className="inline-flex items-center gap-3 select-none group">
      <div
        className="relative flex items-center justify-center rounded-xl p-[2px] bg-gradient-to-br from-[#A855F7] via-[#3B82F6] to-[#22D3EE] shadow-[0_0_24px_rgba(139,92,246,0.45)] group-hover:shadow-[0_0_32px_rgba(34,211,238,0.65)] transition-shadow"
        style={{ width: iconDim, height: iconDim }}
      >
        <div className="w-full h-full rounded-[10px] bg-[#070B1A] flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 48 48"
            width={iconDim - 6}
            height={iconDim - 6}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="epicPrismA" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
              <linearGradient id="epicPrismB" x1="8" y1="40" x2="42" y2="8" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#EC4899" />
                <stop offset="55%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            {/* Outer aperture prism ring */}
            <path
              d="M24 4L41.32 14V34L24 44L6.68 34V14L24 4Z"
              stroke="url(#epicPrismA)"
              strokeWidth="2.4"
              fill="rgba(139,92,246,0.12)"
            />
            {/* Inner luminous play-spark triangle */}
            <path
              d="M18.5 15.5L33.5 24L18.5 32.5V15.5Z"
              fill="url(#epicPrismB)"
            />
            {/* AI starlight node */}
            <circle cx="35.5" cy="12.5" r="2.6" fill="#22D3EE" />
            <path
              d="M12 24H15.5"
              stroke="#F472B6"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${titleClass} flex items-center gap-1.5`}
        >
          <span className="text-white">EPIC</span>
          <span className="bg-gradient-to-r from-[#C084FC] via-[#38BDF8] to-[#F472B6] bg-clip-text text-transparent">
            AI STUDIO
          </span>
        </span>
        {showTagline && (
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#8EA2CC] mt-1 font-medium">
            Free Creative Suite
          </span>
        )}
      </div>
    </div>
  );
}
