import { db } from "@/db";
import { studioPresets } from "@/db/schema";
import { count } from "drizzle-orm";

export const INITIAL_PRESETS = [
  {
    id: "preset-music-fantasy",
    title: "Neon Starlight — Music Video Storyboard",
    category: "music-video",
    style: "Fantasy",
    aspectRatio: "16:9",
    description:
      "Beat-synchronized 6-scene fantasy music video storyboard with glowing citadel transitions and kinetic lyric subtitles.",
    thumbnailUrl: "/images/sample-fantasy.jpg",
    configJson: {
      tool: "music-to-video",
      bpm: 118,
      mood: "Euphoric Cinematic",
      scenes: [
        { time: "00:00 - 00:08", lyric: "Beneath the violet skyline, the city starts to glow", camera: "Slow aerial dolly forward" },
        { time: "00:08 - 00:16", lyric: "Every heartbeat echoes through rivers made of light", camera: "Orbital crane rise" },
        { time: "00:16 - 00:24", lyric: "We chase the midnight horizon until the stars collide", camera: "Beat-cut kinetic zoom" },
      ],
    },
  },
  {
    id: "preset-romantic-reel",
    title: "Midnight Rain — 9:16 Cinematic Reel",
    category: "image-to-video",
    style: "Romantic",
    aspectRatio: "9:16",
    description:
      "Vertical Instagram Reels & YouTube Shorts template with warm neon bokeh motion, parallax drift, and synced captions.",
    thumbnailUrl: "/images/sample-romantic.jpg",
    configJson: {
      tool: "image-to-video",
      motion: "Cinematic Push-In + Gentle Rain Shimmer",
      preserveSubject: true,
      duration: 10,
    },
  },
  {
    id: "preset-product-poster",
    title: "Obsidian Pulse — Product Launch Poster",
    category: "photo",
    style: "Realistic",
    aspectRatio: "1:1",
    description:
      "High-contrast commercial product campaign layout with cyan/magenta rim lighting and bold editorial typography.",
    thumbnailUrl: "/images/sample-product.jpg",
    configJson: {
      tool: "poster-maker",
      headline: "HEAR THE FUTURE",
      subheadline: "STUDIO SERIES X1 • ZERO DISTORTION",
      badge: "NEW DROP",
    },
  },
  {
    id: "preset-hero-trailer",
    title: "Monolith Horizon — Sci-Fi Trailer Sequence",
    category: "timeline",
    style: "3D",
    aspectRatio: "16:9",
    description:
      "Multi-track timeline sequence combining atmospheric synth score, dramatic captions, and neon color grading.",
    thumbnailUrl: "/images/hero-cinema.jpg",
    configJson: {
      tool: "video-editor",
      clips: 3,
      durationSeconds: 18,
      lut: "cyberpunk-neon",
    },
  },
];

export async function ensureSeededPresets() {
  try {
    const existing = await db.select({ value: count() }).from(studioPresets);
    if ((existing[0]?.value ?? 0) > 0) {
      return;
    }
    for (const preset of INITIAL_PRESETS) {
      await db
        .insert(studioPresets)
        .values(preset)
        .onConflictDoNothing();
    }
  } catch {
    // Graceful fallback if DB tables not initialized yet
  }
}
