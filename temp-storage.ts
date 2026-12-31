import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { db } from "@/db";
import { tempUploads } from "@/db/schema";
import { eq, lt } from "drizzle-orm";

const PRIVATE_TEMP_DIR = path.join(process.cwd(), ".tmp-uploads");
const DEFAULT_TTL_MINUTES = 60;

export const ALLOWED_MIME_CONFIG: Record<
  string,
  { category: "audio" | "image" | "video"; ext: string; maxBytes: number }
> = {
  "audio/mpeg": { category: "audio", ext: ".mp3", maxBytes: 25 * 1024 * 1024 },
  "audio/mp3": { category: "audio", ext: ".mp3", maxBytes: 25 * 1024 * 1024 },
  "audio/wav": { category: "audio", ext: ".wav", maxBytes: 25 * 1024 * 1024 },
  "audio/x-wav": { category: "audio", ext: ".wav", maxBytes: 25 * 1024 * 1024 },
  "audio/wave": { category: "audio", ext: ".wav", maxBytes: 25 * 1024 * 1024 },
  "audio/ogg": { category: "audio", ext: ".ogg", maxBytes: 20 * 1024 * 1024 },
  "audio/mp4": { category: "audio", ext: ".m4a", maxBytes: 25 * 1024 * 1024 },
  "image/png": { category: "image", ext: ".png", maxBytes: 15 * 1024 * 1024 },
  "image/jpeg": { category: "image", ext: ".jpg", maxBytes: 15 * 1024 * 1024 },
  "image/webp": { category: "image", ext: ".webp", maxBytes: 15 * 1024 * 1024 },
  "video/mp4": { category: "video", ext: ".mp4", maxBytes: 50 * 1024 * 1024 },
  "video/webm": { category: "video", ext: ".webm", maxBytes: 50 * 1024 * 1024 },
  "video/quicktime": { category: "video", ext: ".mov", maxBytes: 50 * 1024 * 1024 },
};

export interface StoredTempFile {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  category: "audio" | "image" | "video";
  expiresAt: string;
  storedPath: string;
}

export async function ensurePrivateTempDir(): Promise<void> {
  await fs.mkdir(PRIVATE_TEMP_DIR, { recursive: true, mode: 0o700 });
}

export function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .slice(0, 120);
}

export async function cleanupExpiredUploads(): Promise<number> {
  const now = new Date();
  let removedCount = 0;

  try {
    const expired = await db
      .select()
      .from(tempUploads)
      .where(lt(tempUploads.expiresAt, now));

    for (const item of expired) {
      const target = path.join(PRIVATE_TEMP_DIR, path.basename(item.storedFilename));
      await fs.unlink(target).catch(() => {});
      await db.delete(tempUploads).where(eq(tempUploads.id, item.id));
      removedCount++;
    }
  } catch {
    // If DB table not yet pushed or directory missing, ignore safely
  }

  return removedCount;
}

export async function saveTemporaryUpload(
  file: File,
  allowedCategories?: Array<"audio" | "image" | "video">
): Promise<StoredTempFile> {
  const mime = file.type.toLowerCase();
  const config = ALLOWED_MIME_CONFIG[mime];

  if (!config) {
    throw new Error(
      `Unsupported file format (${file.type || "unknown"}). Allowed formats: MP3, WAV, OGG, M4A, PNG, JPG, WEBP, MP4, WEBM, MOV.`
    );
  }

  if (allowedCategories && !allowedCategories.includes(config.category)) {
    throw new Error(
      `This tool requires a ${allowedCategories.join(" or ")} file. Received ${config.category}.`
    );
  }

  if (file.size === 0) {
    throw new Error("Uploaded file is empty.");
  }

  if (file.size > config.maxBytes) {
    const maxMb = Math.round(config.maxBytes / (1024 * 1024));
    throw new Error(`File exceeds maximum allowed size of ${maxMb} MB.`);
  }

  await ensurePrivateTempDir();
  const id = crypto.randomUUID();
  const safeName = sanitizeFilename(file.name || `upload${config.ext}`);
  const storedFilename = `${id}${config.ext}`;
  const storedPath = path.join(PRIVATE_TEMP_DIR, storedFilename);

  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(storedPath, Buffer.from(arrayBuffer), { mode: 0o600 });

  const ttlMinutes = Number(process.env.TEMP_FILE_TTL_MINUTES) || DEFAULT_TTL_MINUTES;
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  try {
    await db.insert(tempUploads).values({
      id,
      originalName: safeName,
      storedFilename,
      mimeType: mime,
      sizeBytes: file.size,
      category: config.category,
      expiresAt,
    });
  } catch {
    // Keep local file reference if DB row insert fails
  }

  // Opportunistic background cleanup
  void cleanupExpiredUploads();

  return {
    id,
    originalName: safeName,
    mimeType: mime,
    sizeBytes: file.size,
    category: config.category,
    expiresAt: expiresAt.toISOString(),
    storedPath,
  };
}

export async function deleteTemporaryUpload(id: string): Promise<boolean> {
  try {
    const rows = await db
      .select()
      .from(tempUploads)
      .where(eq(tempUploads.id, id))
      .limit(1);

    if (rows.length === 0) return false;

    const target = path.join(
      PRIVATE_TEMP_DIR,
      path.basename(rows[0].storedFilename)
    );
    await fs.unlink(target).catch(() => {});
    await db.delete(tempUploads).where(eq(tempUploads.id, id));
    return true;
  } catch {
    return false;
  }
}

export async function getTemporaryUploadRecord(id: string) {
  try {
    const rows = await db
      .select()
      .from(tempUploads)
      .where(eq(tempUploads.id, id))
      .limit(1);
    if (rows.length === 0) return null;
    const record = rows[0];
    if (record.expiresAt.getTime() < Date.now()) {
      await deleteTemporaryUpload(id);
      return null;
    }
    return record;
  } catch {
    return null;
  }
}
