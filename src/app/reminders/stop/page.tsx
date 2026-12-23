import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SkipLink from "@/components/SkipLink";
import { stopQuery, validStop } from "@/lib/reminders";

export const metadata: Metadata = {
  title: "Stop reminders | LEADForEarth",
  robots: { index: false, follow: false },
};

export default async function StopRemindersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { email, key, done } = await searchParams;
  const valid = validStop(email, key);
  const [title, text] = done
    ? ["Reminders are off", "You won't get any more reminder emails. You'll still hear from us about reports you submit."]
    : valid
      ? ["Stop reminder emails?", `We'll stop sending monthly reminders to ${email}.`]
      : ["This link isn't valid", "Open the link in your reminder email again, or reply to that email and we'll turn them off."];

  return (
    <>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="pt-[68px] focus:outline-none" style={{ backgroundColor: "var(--surface-page)" }}>
        <div className="max-w-xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>{title}</h1>
          <p className="mt-4 text-lg leading-relaxed [overflow-wrap:anywhere]" style={{ color: "var(--text-body)" }}>{text}</p>
          {valid && !done ? (
            <form method="post" action={`/api/reminders/stop?${stopQuery(email)}`} className="mt-8">
              <input type="hidden" name="from" value="page" />
              <button type="submit" className="px-8 py-3.5 rounded-full text-[17px] font-semibold cursor-pointer text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]">
                Stop reminders
              </button>
            </form>
          ) : (
            <Link href="/" className="mt-8 inline-block text-[17px] font-semibold underline underline-offset-4 hover:no-underline text-[color:var(--brand)]">Go to the home page</Link>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
