export type AspectRatio = "9:16" | "16:9" | "1:1";

export type VideoStyle =
  | "Fantasy"
  | "Cinematic"
  | "Romantic"
  | "Devotional"
  | "Cartoon"
  | "Realistic"
  | "3D";

export const VIDEO_STYLES: Array<{
  id: VideoStyle;
  gradient: string;
  accent: string;
  tagline: string;
}> = [
  {
    id: "Fantasy",
    gradient: "from-violet-600 via-fuchsia-500 to-cyan-400",
    accent: "#a855f7",
    tagline: "Floating citadels, glowing starlight & ethereal mist",
  },
  {
    id: "Cinematic",
    gradient: "from-blue-600 via-indigo-500 to-amber-400",
    accent: "#3b82f6",
    tagline: "Anamorphic film contrast, volumetric god rays & 24fps motion",
  },
  {
    id: "Romantic",
    gradient: "from-pink-500 via-rose-400 to-amber-300",
    accent: "#ec4899",
    tagline: "Warm bokeh rain, golden-hour rim light & soft lens bloom",
  },
  {
    id: "Devotional",
    gradient: "from-amber-500 via-orange-500 to-purple-600",
    accent: "#f59e0b",
    tagline: "Sacred temple glow, serene diyas & celestial sunrise aura",
  },
  {
    id: "Cartoon",
    gradient: "from-cyan-400 via-emerald-400 to-yellow-300",
    accent: "#22d3ee",
    tagline: "Bold cel-shaded lines, vibrant worlds & expressive energy",
  },
  {
    id: "Realistic",
    gradient: "from-slate-500 via-blue-500 to-emerald-400",
    accent: "#10b981",
    tagline: "Photorealistic lighting, natural textures & true-to-life optics",
  },
  {
    id: "3D",
    gradient: "from-purple-600 via-cyan-500 to-pink-500",
    accent: "#8b5cf6",
    tagline: "Octane-lit 3D renders, glossy materials & spatial depth",
  },
];

export type StudioCategory =
  | "video"
  | "photo"
  | "audio"
  | "editor"
  | "quick";

export type StudioToolId =
  // AI Video Creation
  | "music-to-video"
  | "text-to-video"
  | "image-to-video"
  | "video-to-video"
  // AI Photo Studio
  | "text-to-image"
  | "ai-photo-edit"
  | "bg-remove"
  | "bg-replace"
  | "image-enhance"
  | "ai-expand"
  | "photo-retouch"
  | "poster-maker"
  | "youtube-thumbnail"
  | "social-media-design"
  | "product-ad"
  // AI Audio & Voice Studio
  | "tts-voiceover"
  | "auto-subtitles"
  | "audio-cleanup"
  | "ai-music"
  | "voice-clone"
  // Video Editing Studio
  | "timeline-editor"
  // Quick AI Tools
  | "quick-auto-captions"
  | "quick-ai-camera"
  | "quick-ai-retouch"
  | "quick-video-enhancer"
  | "quick-autocut"
  | "quick-collage"
  | "quick-teleprompter"
  | "quick-slow-motion"
  | "quick-bg-remover"
  | "quick-ai-image"
  | "quick-ai-video";

export interface StudioToolDefinition {
  id: StudioToolId;
  name: string;
  shortName: string;
  category: StudioCategory;
  description: string;
  badge?: string;
  accentColor: string;
  href: string;
}

export const STUDIO_CATEGORIES: Array<{
  id: StudioCategory;
  label: string;
  subtitle: string;
  defaultTool: StudioToolId;
}> = [
  {
    id: "video",
    label: "AI Video Studio",
    subtitle: "Music, Text, Image & Video-to-Video",
    defaultTool: "music-to-video",
  },
  {
    id: "photo",
    label: "AI Photo Studio",
    subtitle: "11 Darkroom, Poster & Thumbnail Tools",
    defaultTool: "text-to-image",
  },
  {
    id: "audio",
    label: "Audio & Voice",
    subtitle: "Hindi, English & Odia Voiceovers + Cleanup",
    defaultTool: "tts-voiceover",
  },
  {
    id: "editor",
    label: "Video Editor",
    subtitle: "Multi-Track Timeline & MP4/WebM Export",
    defaultTool: "timeline-editor",
  },
  {
    id: "quick",
    label: "Quick AI Tools",
    subtitle: "11 Fast Creator Utilities",
    defaultTool: "quick-auto-captions",
  },
];

export const ALL_STUDIO_TOOLS: StudioToolDefinition[] = [
  // AI Video Creation
  {
    id: "music-to-video",
    name: "Music to Video",
    shortName: "Music → Video",
    category: "video",
    description: "Upload MP3/WAV, detect BPM & mood, transcribe lyrics, sync subtitles & scenes.",
    badge: "Flagship",
    accentColor: "#a855f7",
    href: "/studio/music-to-video",
  },
  {
    id: "text-to-video",
    name: "Text to Video",
    shortName: "Text → Video",
    category: "video",
    description: "Turn written prompts into styled 9:16, 16:9, or 1:1 videos via connected AI models.",
    badge: "AI Model",
    accentColor: "#3b82f6",
    href: "/studio/text-to-video",
  },
  {
    id: "image-to-video",
    name: "Image to Video",
    shortName: "Image → Video",
    category: "video",
    description: "Animate still photos with camera motion, parallax depth & subject preservation.",
    accentColor: "#ec4899",
    href: "/studio/image-to-video",
  },
  {
    id: "video-to-video",
    name: "Video to Video",
    shortName: "Video → Video",
    category: "video",
    description: "Restyle footage, add cinematic LUTs & enhance video clarity.",
    accentColor: "#22d3ee",
    href: "/studio/video-to-video",
  },

  // AI Photo Studio
  {
    id: "text-to-image",
    name: "Text to Image",
    shortName: "Text → Image",
    category: "photo",
    description: "Generate bespoke AI visuals from prompts or refine them live in the darkroom.",
    accentColor: "#a855f7",
    href: "/studio/text-to-image",
  },
  {
    id: "ai-photo-edit",
    name: "AI Photo Editing",
    shortName: "Photo Editor",
    category: "photo",
    description: "Real-time studio color grading, lighting, vignette, glow & AI edit instructions.",
    accentColor: "#3b82f6",
    href: "/studio/ai-photo-edit",
  },
  {
    id: "bg-remove",
    name: "Background Removal",
    shortName: "BG Remove",
    category: "photo",
    description: "Instant foreground cutout with alpha checkerboard preview & transparent PNG export.",
    accentColor: "#10b981",
    href: "/studio/bg-remove",
  },
  {
    id: "bg-replace",
    name: "Background Replacement",
    shortName: "BG Replace",
    category: "photo",
    description: "Swap backgrounds with neon studios, twilight skies, or AI generated backdrops.",
    accentColor: "#ec4899",
    href: "/studio/bg-replace",
  },
  {
    id: "image-enhance",
    name: "Image Enhancement",
    shortName: "Enhance",
    category: "photo",
    description: "Boost micro-contrast, edge sharpness, dynamic range & studio clarity.",
    accentColor: "#22d3ee",
    href: "/studio/image-enhance",
  },
  {
    id: "ai-expand",
    name: "AI Expand",
    shortName: "AI Expand",
    category: "photo",
    description: "Extend images into 16:9 widescreen, 9:16 vertical reels, or 1:1 frames.",
    accentColor: "#8b5cf6",
    href: "/studio/ai-expand",
  },
  {
    id: "photo-retouch",
    name: "Photo Retouch",
    shortName: "Retouch",
    category: "photo",
    description: "Smooth lighting balance, portrait glow & subtle skin tone refinement.",
    accentColor: "#f59e0b",
    href: "/studio/photo-retouch",
  },
  {
    id: "poster-maker",
    name: "AI Poster Maker",
    shortName: "Poster Maker",
    category: "photo",
    description: "Compose cinematic event, music & movie posters with instant PNG download.",
    badge: "Popular",
    accentColor: "#ec4899",
    href: "/studio/poster-maker",
  },
  {
    id: "youtube-thumbnail",
    name: "YouTube Thumbnail Maker",
    shortName: "YT Thumbnail",
    category: "photo",
    description: "1280×720 high-CTR thumbnail studio with glowing headlines & subject spotlight.",
    badge: "16:9 HD",
    accentColor: "#ef4444",
    href: "/studio/youtube-thumbnail",
  },
  {
    id: "social-media-design",
    name: "Social Media Design Maker",
    shortName: "Social Design",
    category: "photo",
    description: "Ready-to-post Instagram, Reels, Shorts & square campaign layouts.",
    accentColor: "#3b82f6",
    href: "/studio/social-media-design",
  },
  {
    id: "product-ad",
    name: "Product Advertisement Images",
    shortName: "Product Ads",
    category: "photo",
    description: "Commercial rim-lit product stages with price tags, offers & studio shadows.",
    accentColor: "#22d3ee",
    href: "/studio/product-ad",
  },

  // Audio & Voice
  {
    id: "tts-voiceover",
    name: "Text to Speech & Voiceover",
    shortName: "Voiceover",
    category: "audio",
    description: "Male & Female voices in Hindi, English & Odia with script timing.",
    badge: "3 Languages",
    accentColor: "#8b5cf6",
    href: "/studio/tts-voiceover",
  },
  {
    id: "auto-subtitles",
    name: "Automatic Subtitles",
    shortName: "Subtitles",
    category: "audio",
    description: "Generate timed SRT & VTT captions synced cleanly to your voiceover script.",
    accentColor: "#22d3ee",
    href: "/studio/auto-subtitles",
  },
  {
    id: "audio-cleanup",
    name: "Audio Cleanup",
    shortName: "Audio Cleanup",
    category: "audio",
    description: "Real Web Audio high-pass noise cut, vocal EQ & WAV export in browser.",
    accentColor: "#10b981",
    href: "/studio/audio-cleanup",
  },
  {
    id: "ai-music",
    name: "AI Music Generation",
    shortName: "AI Music",
    category: "audio",
    description: "Generate AI scores via connected audio models or sketch beats locally.",
    accentColor: "#ec4899",
    href: "/studio/ai-music",
  },
  {
    id: "voice-clone",
    name: "Verified Voice Cloning",
    shortName: "Voice Clone",
    category: "audio",
    description: "Ethical voice cloning protected by mandatory recorded voice-owner consent.",
    badge: "Consent Gate",
    accentColor: "#f59e0b",
    href: "/studio/voice-clone",
  },

  // Video Editing Studio
  {
    id: "timeline-editor",
    name: "Video Editing Studio",
    shortName: "Timeline Editor",
    category: "editor",
    description: "Multi-track video/audio/subtitle timeline, trim, split, merge, transitions & export.",
    badge: "Full NLE",
    accentColor: "#3b82f6",
    href: "/studio/timeline-editor",
  },

  // Quick AI Tools (all 11)
  {
    id: "quick-auto-captions",
    name: "Auto Captions",
    shortName: "Auto Captions",
    category: "quick",
    description: "Create animated timed captions & export SRT files in seconds.",
    accentColor: "#22d3ee",
    href: "/studio/quick-auto-captions",
  },
  {
    id: "quick-ai-camera",
    name: "AI Camera",
    shortName: "AI Camera",
    category: "quick",
    description: "Live camera viewfinder with cinematic LUTs, 9:16/16:9 guides & instant capture.",
    accentColor: "#ec4899",
    href: "/studio/quick-ai-camera",
  },
  {
    id: "quick-ai-retouch",
    name: "AI Retouch",
    shortName: "AI Retouch",
    category: "quick",
    description: "Fast one-click lighting, warmth & portrait glow polish.",
    accentColor: "#f59e0b",
    href: "/studio/quick-ai-retouch",
  },
  {
    id: "quick-video-enhancer",
    name: "Video Enhancer",
    shortName: "Video Enhancer",
    category: "quick",
    description: "Real-time contrast, saturation & crispness boost for uploaded clips.",
    accentColor: "#3b82f6",
    href: "/studio/quick-video-enhancer",
  },
  {
    id: "quick-autocut",
    name: "AutoCut",
    shortName: "AutoCut",
    category: "quick",
    description: "Detect audio peaks & silent gaps automatically to mark highlight cuts.",
    accentColor: "#a855f7",
    href: "/studio/quick-autocut",
  },
  {
    id: "quick-collage",
    name: "Collage Maker",
    shortName: "Collage Maker",
    category: "quick",
    description: "Combine 2–4 photos into sleek neon-bordered grids & export PNG.",
    accentColor: "#10b981",
    href: "/studio/quick-collage",
  },
  {
    id: "quick-teleprompter",
    name: "Teleprompter",
    shortName: "Teleprompter",
    category: "quick",
    description: "Studio scroll prompter with speed control, font sizing & mirror mode.",
    accentColor: "#22d3ee",
    href: "/studio/quick-teleprompter",
  },
  {
    id: "quick-slow-motion",
    name: "Slow Motion",
    shortName: "Slow Motion",
    category: "quick",
    description: "Smooth 0.25x–1.0x playback preview & FFmpeg slow-mo export.",
    accentColor: "#8b5cf6",
    href: "/studio/quick-slow-motion",
  },
  {
    id: "quick-bg-remover",
    name: "Background Remover",
    shortName: "BG Remover",
    category: "quick",
    description: "Instant transparent cutout with tolerance slider & PNG download.",
    accentColor: "#10b981",
    href: "/studio/quick-bg-remover",
  },
  {
    id: "quick-ai-image",
    name: "AI Image Generator",
    shortName: "AI Image Gen",
    category: "quick",
    description: "Fast prompt-to-image launcher with aspect ratio & style chips.",
    accentColor: "#ec4899",
    href: "/studio/quick-ai-image",
  },
  {
    id: "quick-ai-video",
    name: "AI Video Generator",
    shortName: "AI Video Gen",
    category: "quick",
    description: "Fast prompt-to-video launcher for 9:16, 16:9 & 1:1 formats.",
    accentColor: "#3b82f6",
    href: "/studio/quick-ai-video",
  },
];

export interface ServiceStatus {
  key: string;
  label: string;
  configured: boolean;
  activeProvider: string | null;
  supportedProviders: string[];
  missingEnvVars: string[];
  freeTierNotice: string;
  setupHint: string;
}

export interface SystemStatusResponse {
  ok: boolean;
  platform: string;
  accessMode: string;
  connectedServices: number;
  totalServices: number;
  services: ServiceStatus[];
  tempStorage: {
    ttlMinutes: number;
    cleanedOnCheck: number;
    maxAudioMb: number;
    maxImageMb: number;
    maxVideoMb: number;
  };
  freeTierLimits: {
    aiRequestsPerHour: number;
    remainingThisHour: number;
    resetAt: string;
    note: string;
  };
}

export interface ApiSetupAlert {
  service: string;
  message: string;
  supportedProviders?: string[];
  missingEnvVars?: string[];
  setupHint?: string;
  freeTierNotice?: string;
}

export interface LyricScene {
  id: string;
  start: number;
  end: number;
  text: string;
  cameraDirection: string;
}

export interface TimelineClip {
  id: string;
  title: string;
  type: "image" | "video" | "generated";
  src: string;
  start: number;
  duration: number;
  trimStart: number;
  speed: number;
  filter: string;
  transition: "none" | "crossfade" | "dip-black" | "neon-flash" | "slide";
  styleLabel: VideoStyle;
}

export interface SubtitleCue {
  id: string;
  start: number;
  end: number;
  text: string;
  color: string;
  position: "bottom" | "center" | "top";
}

export interface LocalProject {
  id: string;
  title: string;
  toolId: StudioToolId;
  category: StudioCategory;
  style: VideoStyle;
  aspectRatio: AspectRatio;
  thumbnailUrl: string;
  updatedAt: string;
  createdAt: string;
  notes: string;
  state: Record<string, unknown>;
}

export function formatSrtTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function buildSrtContent(
  cues: Array<{ start: number; end: number; text: string }>
): string {
  return cues
    .map(
      (cue, idx) =>
        `${idx + 1}\n${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}\n${cue.text.trim()}\n`
    )
    .join("\n");
}

export function triggerBrowserDownload(
  blob: Blob,
  filename: string
): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
