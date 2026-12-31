import { LocalProject, StudioToolId } from "./studio-types";

const STORAGE_KEY = "epic_ai_studio_projects_v1";

export const STARTER_LOCAL_PROJECTS: LocalProject[] = [
  {
    id: "starter-neon-starlight",
    title: "Neon Starlight — Music Video Storyboard",
    toolId: "music-to-video",
    category: "video",
    style: "Fantasy",
    aspectRatio: "16:9",
    thumbnailUrl: "/images/sample-fantasy.jpg",
    createdAt: "2026-03-01T10:00:00.000Z",
    updatedAt: "2026-03-01T10:00:00.000Z",
    notes: "Beat-synced 118 BPM fantasy storyboard saved locally in browser.",
    state: {
      bpm: 118,
      mood: "Euphoric Cinematic",
      lyrics:
        "Beneath the violet skyline, the city starts to glow\nEvery heartbeat echoes through rivers made of light\nWe chase the midnight horizon until the stars collide",
    },
  },
  {
    id: "starter-midnight-reel",
    title: "Midnight Rain — 9:16 Cinematic Reel",
    toolId: "image-to-video",
    category: "video",
    style: "Romantic",
    aspectRatio: "9:16",
    thumbnailUrl: "/images/sample-romantic.jpg",
    createdAt: "2026-03-02T14:20:00.000Z",
    updatedAt: "2026-03-02T14:20:00.000Z",
    notes: "Vertical romantic rain motion scene with neon bokeh framing.",
    state: {
      motionPreset: "Cinematic Push-In",
      preserveSubject: true,
    },
  },
  {
    id: "starter-product-poster",
    title: "Obsidian Pulse — Headphone Launch Poster",
    toolId: "poster-maker",
    category: "photo",
    style: "Realistic",
    aspectRatio: "1:1",
    thumbnailUrl: "/images/sample-product.jpg",
    createdAt: "2026-03-03T09:15:00.000Z",
    updatedAt: "2026-03-03T09:15:00.000Z",
    notes: "High-contrast 1:1 social product campaign poster.",
    state: {
      headline: "HEAR THE FUTURE",
      subheadline: "STUDIO SERIES X1 • ZERO DISTORTION",
      badge: "NEW DROP",
    },
  },
  {
    id: "starter-trailer-edit",
    title: "Monolith Horizon — Multi-Track Trailer",
    toolId: "timeline-editor",
    category: "editor",
    style: "3D",
    aspectRatio: "16:9",
    thumbnailUrl: "/images/hero-cinema.jpg",
    createdAt: "2026-03-04T18:45:00.000Z",
    updatedAt: "2026-03-04T18:45:00.000Z",
    notes: "3-clip timeline project with synth music bed & kinetic subtitles.",
    state: {
      aspectRatio: "16:9",
      lut: "Cyberpunk Neon",
    },
  },
];

export function loadLocalProjects(): LocalProject[] {
  if (typeof window === "undefined") return STARTER_LOCAL_PROJECTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(STARTER_LOCAL_PROJECTS)
      );
      return STARTER_LOCAL_PROJECTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return STARTER_LOCAL_PROJECTS;
  } catch {
    return STARTER_LOCAL_PROJECTS;
  }
}

export function saveLocalProject(
  project: Omit<LocalProject, "id" | "createdAt" | "updatedAt"> & {
    id?: string;
  }
): LocalProject {
  const existing = loadLocalProjects();
  const now = new Date().toISOString();
  const id =
    project.id ||
    `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const record: LocalProject = {
    ...project,
    id,
    createdAt:
      existing.find((p) => p.id === id)?.createdAt || now,
    updatedAt: now,
  };

  const updated = [record, ...existing.filter((p) => p.id !== id)].slice(0, 60);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Storage quota fallback: strip heavy inline data URLs
      const trimmed = updated.map((item) => ({
        ...item,
        thumbnailUrl: item.thumbnailUrl.startsWith("data:")
          ? "/images/hero-cinema.jpg"
          : item.thumbnailUrl,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    }
  }
  return record;
}

export function deleteLocalProject(id: string): LocalProject[] {
  const existing = loadLocalProjects();
  const next = existing.filter((p) => p.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function createProjectBackupJson(projects: LocalProject[]): string {
  return JSON.stringify(
    {
      platform: "EPIC AI STUDIO",
      version: 1,
      exportedAt: new Date().toISOString(),
      projects,
    },
    null,
    2
  );
}

export function parseImportedProjectsJson(raw: string): LocalProject[] {
  const data = JSON.parse(raw);
  const items = Array.isArray(data)
    ? data
    : Array.isArray(data?.projects)
      ? data.projects
      : [];

  return items
    .filter(
      (item: unknown): item is LocalProject =>
        typeof item === "object" &&
        item !== null &&
        "title" in item &&
        "toolId" in item
    )
    .map((item: LocalProject) => ({
      ...item,
      id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
      toolId: (item.toolId || "timeline-editor") as StudioToolId,
    }));
}
