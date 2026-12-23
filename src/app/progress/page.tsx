import type { Metadata } from "next";
import ProgressScreen from "@/components/ProgressScreen";
import { loadProgress } from "@/lib/progressData";

export const metadata: Metadata = {
  title: "Our Progress | LEADForEarth",
  description: "What Lasallian schools across East Asia have achieved together for #LEADforEarth, added up from their reports.",
};

export const revalidate = 300;

export default async function ProgressPage() {
  const { rows, posts } = await loadProgress();
  return <ProgressScreen rows={rows} posts={posts} />;
}
