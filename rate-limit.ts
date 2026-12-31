import crypto from "crypto";
import { db } from "@/db";
import { rateLimits, apiUsageLogs } from "@/db/schema";
import { and, eq, gt, sql } from "drizzle-orm";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: Date;
}

const WINDOW_MS = 60 * 60 * 1000; // 1 hour rolling window

export function getClientHash(request: Request): string {
  const forwarded =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local-anonymous";
  const salt = process.env.RATE_LIMIT_SALT || "epic-ai-studio-free-tier-v1";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${forwarded}`)
    .digest("hex")
    .slice(0, 24);
}

export async function checkRateLimit(
  request: Request,
  bucket: string,
  maxPerHour = 30
): Promise<RateLimitResult> {
  const clientKey = getClientHash(request);
  const now = new Date();
  const windowCutoff = new Date(now.getTime() - WINDOW_MS);

  try {
    // Opportunistic cleanup of stale rows for this bucket
    await db
      .delete(rateLimits)
      .where(
        and(
          eq(rateLimits.bucket, bucket),
          sql`${rateLimits.windowStart} < ${windowCutoff}`
        )
      );

    const existing = await db
      .select()
      .from(rateLimits)
      .where(
        and(
          eq(rateLimits.clientKey, clientKey),
          eq(rateLimits.bucket, bucket),
          gt(rateLimits.windowStart, windowCutoff)
        )
      )
      .limit(1);

    if (existing.length === 0) {
      await db.insert(rateLimits).values({
        clientKey,
        bucket,
        count: 1,
        windowStart: now,
      });
      return {
        allowed: true,
        remaining: maxPerHour - 1,
        limit: maxPerHour,
        resetAt: new Date(now.getTime() + WINDOW_MS),
      };
    }

    const record = existing[0];
    if (record.count >= maxPerHour) {
      return {
        allowed: false,
        remaining: 0,
        limit: maxPerHour,
        resetAt: new Date(record.windowStart.getTime() + WINDOW_MS),
      };
    }

    const nextCount = record.count + 1;
    await db
      .update(rateLimits)
      .set({ count: nextCount })
      .where(eq(rateLimits.id, record.id));

    return {
      allowed: true,
      remaining: Math.max(0, maxPerHour - nextCount),
      limit: maxPerHour,
      resetAt: new Date(record.windowStart.getTime() + WINDOW_MS),
    };
  } catch {
    // Graceful degradation if DB temporarily busy
    return {
      allowed: true,
      remaining: maxPerHour - 1,
      limit: maxPerHour,
      resetAt: new Date(now.getTime() + WINDOW_MS),
    };
  }
}

export async function logApiUsage(
  service: string,
  provider: string,
  status: "connected" | "api_setup_required" | "rate_limited" | "error"
) {
  try {
    await db.insert(apiUsageLogs).values({
      service,
      provider,
      status,
    });
  } catch {
    // Non-blocking telemetry
  }
}
