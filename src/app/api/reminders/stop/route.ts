import { NextRequest, NextResponse } from "next/server";
import { stopReminders, validStop } from "@/lib/reminders";

// Used by the button on /reminders/stop and by the unsubscribe button that mail
// apps show. Only POST changes anything: mail scanners open every link.
export async function POST(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  const key = req.nextUrl.searchParams.get("key");
  if (!validStop(email, key)) return NextResponse.json({ error: "This link isn't valid." }, { status: 403 });
  await stopReminders(email);

  const form = await req.formData().catch(() => null);
  if (form?.get("from") === "page") return NextResponse.redirect(new URL("/reminders/stop?done=1", req.nextUrl), 303);
  return NextResponse.json({ success: true });
}
