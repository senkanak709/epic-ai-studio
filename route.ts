import {
  saveTemporaryUpload,
  deleteTemporaryUpload,
  cleanupExpiredUploads,
} from "@/lib/server/temp-storage";
import { checkRateLimit } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rate = await checkRateLimit(request, "file-upload", 60);
  if (!rate.allowed) {
    return Response.json(
      {
        ok: false,
        error: "Hourly upload limit reached. Please wait before uploading more temporary files.",
      },
      { status: 429 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const categoryParam = String(formData.get("category") || "any");

    if (!(file instanceof File)) {
      return Response.json(
        { ok: false, error: "No file provided in multipart form field 'file'." },
        { status: 400 }
      );
    }

    const allowedCategories: Array<"audio" | "image" | "video"> | undefined =
      categoryParam === "audio" ||
      categoryParam === "image" ||
      categoryParam === "video"
        ? [categoryParam]
        : undefined;

    const saved = await saveTemporaryUpload(file, allowedCategories);

    return Response.json({
      ok: true,
      upload: {
        id: saved.id,
        originalName: saved.originalName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        category: saved.category,
        expiresAt: saved.expiresAt,
      },
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to store temporary upload.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json(
      { ok: false, error: "Missing upload id parameter." },
      { status: 400 }
    );
  }

  const deleted = await deleteTemporaryUpload(id);
  await cleanupExpiredUploads();

  return Response.json({
    ok: deleted,
    message: deleted
      ? "Temporary file deleted immediately."
      : "Temporary file not found or already expired.",
  });
}
