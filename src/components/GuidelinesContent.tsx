import Link from "next/link";
import ActionIdeas from "@/components/ActionIdeas";
import Contact from "@/components/Contact";
import GuidelinesTOC from "@/components/GuidelinesTOC";
import { Landscape, Sky } from "@/components/HeroPlaces";
import TrailArt from "@/components/TrailArt";

// Plain-language version of public/LEADForEarth-Guidelines.pdf (version 1.0).
// Keep the two in step: every requirement here comes from that document.

const PDF = "/LEADForEarth-Guidelines.pdf";

const SECTIONS = [
  { id: "introduction", title: "Why we do this" },
  { id: "requirements", title: "What your school must do" },
  { id: "process", title: "From plan to report" },
  { id: "roles", title: "Who does what" },
  { id: "ideas", title: "Ideas for your action" },
  { id: "compliance", title: "Rules to follow" },
  { id: "record-keeping", title: "Keeping it going" },
  { id: "contact", title: "Contact us" },
] as const;

const OBJECTIVES = [
  {
    title: "Share one hashtag",
    body: "Every environmental post from every school carries #LEADforEarth, so all of our work can be found in one place.",
  },
  {
    title: "Record every action",
    body: "Each school sends in the same standard report, so no local effort is forgotten.",
  },
  {
    title: "Show our total impact",
    body: "We add up the results from every campus and publish them in a yearly summary.",
  },
];

const linkCls = "font-semibold underline underline-offset-4 hover:no-underline text-[color:var(--brand)]";

const REQUIREMENTS = [
  {
    title: "Email the committee",
    body: (
      <>
        Write to{" "}
        <a href="mailto:LeadForEarth@gmail.com" className={`${linkCls} break-words`}>
          LeadForEarth@gmail.com
        </a>
        . Include your school&apos;s name, location, and the best way to reach you.
      </>
    ),
  },
  {
    title: "Choose an action that fits",
    body: "It can be something your school already does or something new. It should be meaningful, and realistic for your campus.",
  },
  {
    title: "Post it, then report it",
    body: (
      <>
        Share the activity on social media with <strong className="font-semibold">#LEADforEarth</strong>, then{" "}
        <Link href="/report" className={linkCls}>
          submit your report
        </Link>{" "}
        on this website.
      </>
    ),
  },
];

const PROCESS = [
  { title: "Plan", who: "School community", body: "Contact LEADForEarth and choose your action.", color: "#2f7a3a" },
  {
    title: "Act",
    who: "School community",
    body: "Carry out the action, such as a tree planting or a circular economy drive.",
    color: "#0b6fa4",
  },
  {
    title: "Post",
    who: "Media team",
    body: "Publish photos and stories on your school's official pages with #LEADforEarth.",
    color: "#a34a12",
  },
  {
    title: "Report",
    who: "Task Force Lead",
    body: "Submit a report on who took part, what came out of it, and your reflections.",
    color: "#6a3a8a",
  },
];

const ROLES = [
  {
    title: "Task Force Lead",
    steps: "Report",
    body: "Your school's one point of contact. This person coordinates the action, talks with the committee, and submits the final report.",
    who: "Often a faculty moderator, student council officer, or environmental club head.",
  },
  {
    title: "School community",
    steps: "Plan and Act",
    body: "The students, faculty, and staff who plan the action and carry it out.",
    who: "A club, a class, a department, or the whole student body.",
  },
  {
    title: "Media team",
    steps: "Post",
    body: "The people who take photos and videos, write captions, and publish on the school's official pages.",
    who: "Your communications office, or a student media team your school assigns.",
  },
];

const RULES = [
  {
    title: "Report real numbers",
    body: "Use actual measurements or credible estimates, especially for carbon dioxide. The district's impact report depends on them.",
  },
  {
    title: "Use the hashtag only for this work",
    body: "Add #LEADforEarth only to posts about sustainability, climate advocacy, or your campaign activities.",
  },
  {
    title: "Get consent before you post",
    body: "Everyone shown in your photos and videos must have given the consent your school requires.",
  },
  {
    title: "Stay true to Lasallian values",
    body: "Let the Spirit of Faith and the Preferential Option for the Poor guide your action, especially where climate change affects vulnerable communities.",
  },
];

const RECORDS = [
  {
    title: "Keep posting",
    body: "The #LEADforEarth feed is our public record. Every post adds to it.",
  },
  {
    title: "Hand over to the next team",
    body: "Students graduate. Write down what worked and train the people who take over from you.",
  },
  {
    title: "Save your files in one place",
    body: "Keep final reports and learning materials in one central school folder, so they are easy to find and review later.",
  },
];

const heading = { color: "var(--text-heading)" };
const body = { color: "var(--text-body)" };
const card = { backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" };

export default function GuidelinesContent() {
  return (
    <div style={{ backgroundColor: "var(--surface-page)" }}>
      {/* Dark in both themes, like the home page hero. */}
      <section className="relative overflow-hidden text-white">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <Sky name="plant" />
          <Landscape name="plant" />
        </div>
        <div className="relative max-w-6xl mx-auto px-6 lg:px-8 pt-14 lg:pt-16 pb-9 grid lg:grid-cols-[1.15fr_1fr] gap-10 items-end">
          <div className="lg:pb-24">
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-tight">Guidelines</h1>
            <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-lg text-white/90">
              How your school joins LEADForEarth, what to do at each step, and the rules every campus follows.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a
                href="#requirements"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-[16px] font-semibold transition-colors bg-[#a8d5b0] text-[#0a1e18] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                See what to do
              </a>
              <a
                href={PDF}
                download="LEADForEarth-Guidelines.pdf"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-[16px] font-semibold text-white border border-white/50 bg-[#0c2418]/60 transition-colors hover:bg-[#0c2418] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Download the official PDF
              </a>
            </div>
          </div>
          <div className="h-[250px] sm:h-[320px] lg:h-[370px]">
            <TrailArt />
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16 sm:py-20 grid lg:grid-cols-[230px_minmax(0,1fr)] gap-12 lg:gap-16 items-start">
        <aside className="hidden lg:block sticky top-24">
          <GuidelinesTOC sections={SECTIONS} />
        </aside>

        <div className="space-y-20">
          <Section id="introduction" title="Why we do this">
            <p>
              LEADForEarth brings together the environmental work of every school in the Lasallian East Asia District.
              Guided by our Lasallian Core Values, we act on climate change as one district, and we keep a record so that
              no school&apos;s effort is forgotten.
            </p>
            <p className="mt-6 font-semibold" style={heading}>
              We have three objectives:
            </p>
            <ul className="mt-4 grid sm:grid-cols-3 gap-6">
              {OBJECTIVES.map((o) => (
                <li key={o.title} className="border-l-4 pl-4" style={{ borderColor: "var(--brand-light)" }}>
                  <h3 className="text-[18px] font-bold leading-snug" style={heading}>{o.title}</h3>
                  <p className="mt-1.5 text-[16px] leading-relaxed">{o.body}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="requirements" title="What your school must do" intro="Every participating school does these three things.">
            <ol className="rounded-3xl overflow-hidden" style={card}>
              {REQUIREMENTS.map((r, i) => (
                <li
                  key={r.title}
                  className="flex gap-4 sm:gap-6 p-5 sm:p-7 border-t first:border-t-0"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <span
                    aria-hidden="true"
                    className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-lg font-bold"
                    style={{ backgroundColor: "var(--brand)", color: "var(--text-inverse)" }}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold tracking-tight" style={heading}>{r.title}</h3>
                    <p className="mt-1.5 text-[17px] leading-relaxed">{r.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="process" title="From plan to report" intro="Every activity follows the same four steps.">
            <ol className="grid sm:grid-cols-2 gap-4">
              {PROCESS.map((p, i) => (
                <li key={p.title} className="rounded-3xl p-6 text-white" style={{ backgroundColor: p.color }}>
                  <h3 className="text-2xl font-bold tracking-tight">
                    {i + 1}. {p.title}
                  </h3>
                  <p className="mt-2 text-[17px] leading-relaxed">{p.body}</p>
                  <p className="mt-4 pt-3 border-t border-white/30 text-[15px] font-semibold">Done by: {p.who}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="roles" title="Who does what" intro="Name someone at your school for each of these roles.">
            <ul className="space-y-4">
              {ROLES.map((r) => (
                <li key={r.title} className="rounded-3xl p-6 sm:p-7 grid md:grid-cols-[190px_minmax(0,1fr)] gap-x-8 gap-y-3" style={card}>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight" style={heading}>{r.title}</h3>
                    <p className="mt-1 text-[15px] font-semibold" style={{ color: "var(--brand)" }}>Step: {r.steps}</p>
                  </div>
                  <div className="text-[16px] leading-relaxed">
                    <p>{r.body}</p>
                    <p className="mt-2" style={{ color: "var(--text-muted)" }}>{r.who}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5">
              <strong className="font-semibold" style={heading}>Small team?</strong> One person can hold more than one
              role. What matters is that someone is responsible for every step.
            </p>
          </Section>

          <Section
            id="ideas"
            title="Ideas for your action"
            intro="These are suggestions, not requirements. Adapt one, combine a few, or design your own."
          >
            <ActionIdeas />
          </Section>

          <Section id="compliance" title="Rules to follow" intro="These keep our work honest and everyone safe.">
            <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
              {RULES.map((r) => (
                <li key={r.title} className="flex gap-4">
                  <svg viewBox="0 0 24 24" className="shrink-0 w-7 h-7 mt-0.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="12" fill="var(--brand)" />
                    <path d="M7 12.5l3.3 3.3L17 9" fill="none" stroke="var(--text-inverse)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div>
                    <h3 className="text-[19px] font-bold leading-snug tracking-tight" style={heading}>{r.title}</h3>
                    <p className="mt-1.5 text-[16px] leading-relaxed">{r.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="record-keeping" title="Keeping it going" intro="Good records turn a one-time event into a lasting habit.">
            <dl className="rounded-3xl p-6 sm:p-8 space-y-6" style={{ backgroundColor: "var(--surface-accent)" }}>
              {RECORDS.map((r) => (
                <div key={r.title}>
                  <dt className="text-[19px] font-bold tracking-tight" style={heading}>{r.title}</dt>
                  <dd className="mt-1 text-[16px] leading-relaxed">{r.body}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <div className="rounded-3xl p-7 sm:p-9 text-white flex flex-col sm:flex-row sm:items-center gap-6" style={{ backgroundColor: "#143f2a" }}>
            <div className="flex-1">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Finished your activity?</h2>
              <p className="mt-2 text-[17px] leading-relaxed text-white/90">Tell us how it went so it counts toward the district&apos;s total.</p>
            </div>
            <Link
              href="/report"
              className="shrink-0 inline-flex items-center justify-center px-7 py-3.5 rounded-full text-[16px] font-semibold transition-colors bg-[#a8d5b0] text-[#0a1e18] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Submit a report
            </Link>
          </div>
        </div>
      </div>

      <Contact />

      <div className="max-w-6xl mx-auto px-6 lg:px-8 pb-12 text-center text-[15px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
        <p>
          This page is a plain-language summary of the{" "}
          <a href={PDF} className={linkCls}>
            official guidelines
          </a>
          , version 1.0, effective August 2026.
        </p>
        <p>Approved by Renz Aron Q. Gorre, Lead Coordinator, LEADForEarth Committee.</p>
      </div>
    </div>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 text-[17px] leading-relaxed" style={body}>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.1]" style={heading}>{title}</h2>
      {intro && <p className="mt-3 text-lg">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
