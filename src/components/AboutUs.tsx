import { BannerArt, CampArt, CommunionArt, FaithArt, HorizonArt, ServiceArt } from "@/components/AboutArt";

const purpose = [
  {
    term: "Our mission",
    text: "To empower Lasallian students across East Asia to take coordinated environmental action, united under one banner: #LEADforEarth.",
    art: <BannerArt />,
    color: "#1a5c2a",
  },
  {
    term: "Our vision",
    text: "A district where students are empowered to act, and where the Lasallian community stands united in ecological stewardship. A future where environmental action is seen, celebrated, and never forgotten.",
    art: <HorizonArt />,
    color: "#0f4a70",
  },
];

const values = [
  {
    title: "Spirit of Faith",
    description:
      "Every action we take is grounded in our relationship with the Creator who entrusted this Earth to our care.",
    art: <FaithArt />,
  },
  {
    title: "Zeal for Service",
    description: "We translate concern into concrete action, approaching our work with generosity and creativity.",
    art: <ServiceArt />,
  },
  {
    title: "Communion in Mission",
    description:
      "Different campuses, different actions, one shared mission across continents as one global body of young Lasallians.",
    art: <CommunionArt />,
  },
];

const heading = { color: "var(--text-heading)" };
const body = { color: "var(--text-body)" };

export default function AboutUs() {
  return (
    <section id="about" className="py-20 sm:py-24" style={{ backgroundColor: "var(--surface-page)" }}>
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 items-center gap-10 lg:gap-16">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.05]" style={heading}>
              A movement rooted in faith and action
            </h2>
            <div className="mt-6 space-y-5 text-[17px] leading-[1.7]" style={body}>
              <p>
                <strong className="font-semibold" style={heading}>LEADForEarth</strong> is the environmental initiative
                of the Lasallian East Asia District. It grew out of the first International LEAD EcoCamp, and moves our
                institutions from awareness to concrete, repeatable action.
              </p>
              <p>United not by strict uniformity, but by a shared and enduring mission to protect our planet.</p>
            </div>
          </div>
          <div className="h-[290px] sm:h-[380px] lg:h-[420px] rounded-3xl overflow-hidden">
            <CampArt />
          </div>
        </div>

        {/* Fixed colors, like the hero: white text on dark panels in both themes. */}
        <dl className="mt-14 grid md:grid-cols-2 gap-6">
          {purpose.map((p) => (
            <div key={p.term} className="rounded-3xl p-7 sm:p-8 text-white" style={{ backgroundColor: p.color }}>
              <dt className="text-2xl font-bold tracking-tight">
                <span className="block mb-6">{p.art}</span>
                {p.term}
              </dt>
              <dd className="mt-3 text-[17px] leading-relaxed text-white/90">{p.text}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-20 mb-10 text-3xl font-bold tracking-tight text-center" style={heading}>
          What guides us
        </h3>
        <ul className="grid md:grid-cols-3 gap-10 md:gap-8">
          {values.map((v) => (
            <li key={v.title} className="flex md:flex-col items-start md:items-center gap-5 md:text-center">
              <span className="shrink-0 [&>svg]:w-[72px] [&>svg]:h-[72px] md:[&>svg]:w-24 md:[&>svg]:h-24">{v.art}</span>
              <div>
                <h4 className="font-bold text-xl tracking-tight mb-2" style={heading}>{v.title}</h4>
                <p className="text-[16px] leading-relaxed md:max-w-[320px]" style={body}>{v.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
