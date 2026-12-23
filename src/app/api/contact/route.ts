import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseContact } from "@/lib/contact";
import { createRateLimiter } from "@/lib/rateLimit";

const HOUR = 60 * 60 * 1000;
const MAX_PER_EMAIL = 5;

// Generous per address: a whole campus can share one public IP.
const allowIp = createRateLimiter(20, HOUR);

const tooMany = () =>
  NextResponse.json(
    { error: "Too many messages in a short time. Please try again later or email us directly." },
    { status: 429 }
  );

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden field people never see. Pretend success so bots learn nothing.
  if ((body as { website?: unknown } | null)?.website) {
    return NextResponse.json({ success: true });
  }

  const parsed = parseContact(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowIp(ip)) return tooMany();

  try {
    // Counted in the database, so this limit holds across server instances.
    const recent = await prisma.inquiry.count({
      where: { email: parsed.data.email, createdAt: { gte: new Date(Date.now() - HOUR) } },
    });
    if (recent >= MAX_PER_EMAIL) return tooMany();

    await prisma.inquiry.create({ data: parsed.data });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to save inquiry:", err);
    return NextResponse.json({ error: "Failed to save inquiry." }, { status: 500 });
  }
}
