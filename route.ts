import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { checkRateLimit } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name.").max(100),
  email: z.string().email("Please enter a valid email address."),
  topic: z.string().min(2).max(80).default("General Support"),
  message: z.string().min(10, "Please enter at least 10 characters.").max(2000),
});

export async function POST(request: Request) {
  const rate = await checkRateLimit(request, "contact-form", 10);
  if (!rate.allowed) {
    return Response.json(
      {
        ok: false,
        error: "Too many contact submissions. Please try again later.",
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Please check your form entries.",
        },
        { status: 400 }
      );
    }

    const [inserted] = await db
      .insert(contactMessages)
      .values(parsed.data)
      .returning({ id: contactMessages.id, createdAt: contactMessages.createdAt });

    return Response.json({
      ok: true,
      id: inserted.id,
      message: "Message received! Our studio team will review your inquiry.",
      createdAt: inserted.createdAt,
    });
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Could not save your message right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
