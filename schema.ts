import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const rateLimits = pgTable("rate_limits", {
  id: serial("id").primaryKey(),
  clientKey: text("client_key").notNull(),
  bucket: text("bucket").notNull(),
  count: integer("count").notNull().default(1),
  windowStart: timestamp("window_start").notNull().defaultNow(),
});

export const tempUploads = pgTable("temp_uploads", {
  id: text("id").primaryKey(),
  originalName: text("original_name").notNull(),
  storedFilename: text("stored_filename").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  category: text("category").notNull(), // audio | image | video
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const apiUsageLogs = pgTable("api_usage_logs", {
  id: serial("id").primaryKey(),
  service: text("service").notNull(),
  provider: text("provider").notNull(),
  status: text("status").notNull(), // connected | api_setup_required | rate_limited | error
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const studioPresets = pgTable("studio_presets", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(), // music-video | text-video | photo | audio | timeline
  style: text("style").notNull(),
  aspectRatio: text("aspect_ratio").notNull().default("16:9"),
  description: text("description").notNull(),
  thumbnailUrl: text("thumbnail_url").notNull(),
  configJson: jsonb("config_json").notNull(),
  isFeatured: boolean("is_featured").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
