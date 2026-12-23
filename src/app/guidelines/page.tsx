import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GuidelinesContent from "@/components/GuidelinesContent";
import SkipLink from "@/components/SkipLink";

export const metadata: Metadata = {
  title: "Guidelines | LEADForEarth",
  description:
    "How Lasallian schools in East Asia join LEADForEarth: what to do, who does it, ideas for your action, and the rules every campus follows.",
};

export default function GuidelinesPage() {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="pt-[68px] focus:outline-none">
        <GuidelinesContent />
      </main>
      <Footer />
    </>
  );
}
