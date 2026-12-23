import Image from "next/image";
import FrancisArt, { DAWN } from "@/components/FrancisArt";

const sdgs = [
  { number: 4,  title: "Quality Education" },
  { number: 11, title: "Sustainable Cities & Communities" },
  { number: 12, title: "Responsible Consumption & Production" },
  { number: 13, title: "Climate Action" },
  { number: 14, title: "Life Below Water" },
  { number: 15, title: "Life on Land" },
];

export default function Foundations() {
  return (
    <section id="foundations" className="py-20 sm:py-24" style={{ backgroundColor: "var(--surface-accent)" }}>
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.05]" style={{ color: "var(--text-heading)" }}>
            Faith. Science. Action.
          </h2>
          <p className="mt-4 text-lg leading-relaxed" style={{ color: "var(--text-body)" }}>
            Rooted in the Catholic Church&apos;s call to care for creation through{" "}
            <strong className="font-semibold">Laudato Si&apos;</strong>, and aligned with the United Nations&apos;{" "}
            <strong className="font-semibold">Sustainable Development Goals</strong>.
          </p>
        </div>

        {/* Fixed colors, like the hero: the same in both themes. */}
        <div className="mt-12 rounded-3xl overflow-hidden grid lg:grid-cols-[1.1fr_1fr] text-white" style={{ backgroundColor: DAWN }}>
          <div className="p-7 sm:p-10 lg:p-12 lg:pr-4 flex flex-col justify-center">
            <h3 className="text-lg font-semibold" style={{ color: "#f6c77d" }}>
              Laudato Si&apos;, 2015
            </h3>
            <blockquote className="mt-4">
              <p className="text-[26px] sm:text-[32px] font-bold leading-[1.25] tracking-tight">
                &ldquo;All of us can cooperate as instruments of God for the care of creation, each according to his or
                her own culture, experience, involvements and talents.&rdquo;
              </p>
              <footer className="mt-5 text-[16px] font-medium text-white/85">Pope Francis, §14</footer>
            </blockquote>
            <p className="mt-8 text-[16px] leading-relaxed text-white/85">
              <em>&ldquo;Praise be to you,&rdquo;</em> Pope Francis&apos;s encyclical on caring for our common home,
              calls every individual, community, and institution to take responsibility for the environment. For
              Lasallian schools, it is a spiritual mandate that directly informs our participation in LEADForEarth.
            </p>
          </div>
          <div className="order-first lg:order-none h-[300px] sm:h-[380px] lg:h-auto lg:min-h-[520px] relative">
            <div className="absolute inset-0">
              <FrancisArt />
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-3xl p-6 sm:p-8" style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h3 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>
              Goals we are aligned with
            </h3>
            <Image src="/sdg/sdg-un-emblem.png" alt="United Nations Sustainable Development Goals" width={400} height={63} className="w-[230px] h-auto" />
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {sdgs.map((sdg) => (
              <li key={sdg.number}>
                <Image
                  src={`/sdg/sdg-${String(sdg.number).padStart(2, "0")}.png`}
                  alt={`Goal ${sdg.number}: ${sdg.title}`}
                  width={200}
                  height={200}
                  sizes="(min-width: 1024px) 160px, (min-width: 640px) 30vw, 45vw"
                  className="w-full h-auto rounded-xl"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
