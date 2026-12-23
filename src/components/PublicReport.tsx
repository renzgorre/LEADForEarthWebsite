import Image from "next/image";
import Link from "next/link";
import type { Reflection, Report } from "@prisma/client";
import { Landscape, Sky } from "@/components/HeroPlaces";
import HeroScene from "@/components/HeroScenes";
import { IMPACT, INITIATIVE_TYPES, SOCIAL_PLATFORMS, comparisonLabels, type InitiativeKey, type Option } from "@/components/report/formState";
import { TYPE_STYLE } from "@/components/report/typeStyle";
import { formatMoney } from "@/data/currencies";
import { SDG_GOALS } from "@/data/sdgs";
import type { SceneName } from "@/data/wheelActions";
import { BASIS_LABELS, CONTINUING_LABELS, continuingIn, impactRows, monthLabels, otherBasisIn, waterUnit } from "@/lib/impactRows";
import { extOf, filesFrom, formatBytes, isImageFile, thumbUrl, viewUrl, type UploadedFile } from "@/lib/uploads";
import s from "./PublicReport.module.css";

const FLAG: Record<string, string> = {
  Japan: "jp",
  "Hong Kong": "hk",
  Malaysia: "my",
  Myanmar: "mm",
  Philippines: "ph",
  Singapore: "sg",
  Thailand: "th",
};

// The home page scene shown above a report on each kind of activity.
const SCENE: Record<InitiativeKey, SceneName> = {
  energy: "save",
  water: "save",
  biodiversity: "plant",
  waste: "clean",
  cleanup: "clean",
  circular: "reuse",
  education: "empower",
  other: "share",
};

// The figure each activity leads with: the first one the report has.
const LEAD: Record<Exclude<InitiativeKey, "other">, [field: string, words: string][]> = {
  energy: [["kwhReduced", "kWh of energy saved"]],
  water: [["litersSaved", "liters of water saved"]],
  biodiversity: [["plantsPlanted", "trees and plants planted"], ["speciesPlanted", "native plants or species"]],
  waste: [["recycledDiverted", "kg of waste recycled or diverted"], ["totalCollected", "kg of waste collected"]],
  cleanup: [["wasteCollected", "kg of waste collected"]],
  circular: [["itemsRedistributed", "items sold or passed on"], ["itemsCollected", "donated items collected"]],
  education: [["attendees", "people attended"]],
};

const heading = { color: "var(--text-heading)" };
const body = { color: "var(--text-body)" };
const muted = { color: "var(--text-muted)" };
const h2Cls = "text-3xl sm:text-4xl font-bold tracking-tight";
const cardStyle = { backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" };
const linkCls = "font-semibold underline underline-offset-4 hover:no-underline text-[color:var(--brand)] [overflow-wrap:anywhere]";

// ---- Helpers ---------------------------------------------------------------

// The date has no time, so it must not shift with the server's time zone.
const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(d);

type Bucket = Record<string, unknown>;
function bucket(impact: unknown, key: string): Bucket {
  const v = impact && typeof impact === "object" ? (impact as Bucket)[key] : null;
  return v && typeof v === "object" ? (v as Bucket) : {};
}

// Stored answers are text; older ones may carry words, such as "24 classrooms".
function num(v: unknown): number | null {
  const digits = String(v ?? "").replace(/[^\d.-]/g, "");
  const n = Number(digits);
  return digits && Number.isFinite(n) ? n : null;
}
const pretty = (v: string) => (/^\d+(\.\d+)?$/.test(v) ? Number(v).toLocaleString("en-US") : v);

const names = (keys: string[], options: readonly Option[]) =>
  keys.map((k) => options.find((o) => o.key === k)?.label ?? k).join(", ");
const ticked = (v: unknown) =>
  v && typeof v === "object" ? Object.entries(v).filter(([, on]) => on === true).map(([k]) => k) : [];

type CountryOutline = {
  d: string;
  bbox: [[number, number], [number, number]];
  schoolPoint?: { x: number; y: number } | null;
};
type FullReport = Omit<Report, "reviewNote"> & { reflection: Reflection | null };

// ---- Page ------------------------------------------------------------------

export default function PublicReport({ report, country, countryOutline, top, schoolHref, certificateHref }: {
  report: FullReport;
  country: string | null;
  countryOutline?: CountryOutline | null;
  // Shown first in the banner: the way back, or the note on the example.
  top?: React.ReactNode;
  schoolHref?: string;
  certificateHref?: string;
}) {
  const files = filesFrom(report.documentationFiles);
  const photos = files.filter((f) => isImageFile(f.name));
  const documents = files.filter((f) => !isImageFile(f.name));

  return (
    <article>
      <Banner report={report} country={country} top={top} schoolHref={schoolHref} certificateHref={certificateHref} />
      <Story report={report} country={country} outline={countryOutline ?? null} />
      <Results report={report} />
      <People report={report} />
      {photos.length > 0 && <Photos photos={photos} />}
      <HowItWent report={report} />
      <Sharing report={report} documents={documents} />
      {report.reflection && <ReflectionPart reflection={report.reflection} />}
      <section className="py-16 sm:py-20" style={{ backgroundColor: "var(--surface-page)" }}>
        <div className="max-w-6xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className={h2Cls} style={heading}>Did your school do something too?</h2>
            <p className="mt-2 text-[17px] leading-relaxed" style={body}>Tell us about it. It takes about ten minutes.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 shrink-0">
            <Link href="/report" className="inline-flex items-center justify-center px-8 py-3.5 rounded-full text-[17px] font-semibold transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]">
              Submit a report
            </Link>
            <Link href="/community" className={`${linkCls} py-2 text-[16px]`}>See all schools</Link>
          </div>
        </div>
      </section>
    </article>
  );
}

function Part({ title, tinted, children }: { title: string; tinted?: boolean; children: React.ReactNode }) {
  return (
    <section className="py-14 sm:py-20" style={{ backgroundColor: tinted ? "var(--surface-accent)" : "var(--surface-page)" }}>
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <h2 className={`${h2Cls} mb-8`} style={heading}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

// ---- Banner: the scene that goes with the activity, dark in both themes -----

function Banner({ report, country, top, schoolHref, certificateHref }: { report: FullReport; country: string | null; top?: React.ReactNode; schoolHref?: string; certificateHref?: string }) {
  const scene = SCENE[report.initiativeTypes[0] as InitiativeKey] ?? "plant";
  const flag = country ? FLAG[country] : undefined;
  return (
    <header className="relative overflow-hidden text-white bg-[#0a1e18]">
      <div aria-hidden="true" className="absolute inset-0">
        <Sky name={scene} />
        <div className="hidden lg:block"><Landscape name={scene} /></div>
        <div className="hidden lg:block absolute bottom-0 inset-x-0 max-w-6xl mx-auto px-8">
          <div className="ml-auto w-[52%]"><HeroScene name={scene} /></div>
        </div>
      </div>

      <div className="relative max-w-6xl mx-auto px-6 lg:px-8 pt-8 lg:min-h-[600px]">
        {top}
        <div className="mt-10 lg:mt-14 max-w-3xl">
          <p className="flex items-center gap-3 text-[17px] sm:text-lg font-semibold">
            {flag && <Image src={`https://flagcdn.com/w40/${flag}.png`} alt="" width={26} height={18} className="rounded-[3px] shrink-0" />}
            <span>
              {schoolHref ? <Link href={schoolHref} className="underline underline-offset-4 hover:no-underline">{report.schoolName}</Link> : report.schoolName}
              {country && <span className="font-normal text-white/85">, {country}</span>}
            </span>
          </p>
          <h1 className="mt-4 text-[40px] sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-balance [overflow-wrap:anywhere]">
            {report.projectTitle}
          </h1>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {report.initiativeTypes.map((key) => {
              const type = TYPE_STYLE[key as InitiativeKey] ?? TYPE_STYLE.other;
              return (
                <li key={key} className="inline-flex items-center gap-2 pl-2.5 pr-4 py-1.5 rounded-full text-[16px] font-semibold border border-white/25" style={{ backgroundColor: type.color }}>
                  {type.icon}
                  {key === "other" && report.initiativeOther ? report.initiativeOther : names([key], INITIATIVE_TYPES)}
                </li>
              );
            })}
          </ul>
          {certificateHref && (
            <a href={certificateHref} download className="mt-6 inline-block py-1 text-[16px] font-semibold underline underline-offset-4 hover:no-underline">
              Download certificate
            </a>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="lg:hidden relative mt-6">
        <Landscape name={scene} />
        <div className="relative"><HeroScene name={scene} /></div>
      </div>
    </header>
  );
}

// ---- Story -----------------------------------------------------------------

function Story({ report, country, outline }: { report: FullReport; country: string | null; outline: CountryOutline | null }) {
  const goals = SDG_GOALS.filter((g) => report.sdgGoals.includes(g.key));
  const facts = [
    ["When", report.dateImplemented && formatDate(report.dateImplemented)],
    ["How long", report.projectDuration],
    ["Led by", report.projectLead],
    ["Who it was for", report.targetParticipants],
    // A reflection filed later has the newer answer.
    ["Will it continue?", CONTINUING_LABELS[report.reflection?.continuing ?? ""] ?? continuingIn(report.impact)],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <section className="py-14 sm:py-20" style={{ backgroundColor: "var(--surface-page)" }}>
      <div className="max-w-6xl mx-auto px-6 lg:px-8 grid lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-16 items-start">
        <div>
          <h2 className={h2Cls} style={heading}>What happened</h2>
          <p className="mt-5 text-[18px] sm:text-xl leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]" style={body}>
            {report.description || "The school didn't add a description."}
          </p>
          {goals.length > 0 && (
            <>
              <h3 className="mt-10 text-xl font-bold tracking-tight" style={heading}>Global goals it supports</h3>
              <ul className="mt-4 flex flex-wrap gap-3">
                {goals.map((g) => (
                  <li key={g.key} className="relative w-[84px] h-[84px] sm:w-24 sm:h-24 rounded-xl overflow-hidden" style={{ backgroundColor: g.color }}>
                    <Image src={`/sdg/sdg-${String(g.num).padStart(2, "0")}.png`} alt={`Goal ${g.num}: ${g.title}`} fill sizes="96px" className="object-cover" />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="rounded-3xl overflow-hidden" style={cardStyle}>
          {outline && <SchoolMap outline={outline} label={outline.schoolPoint ? `Map of ${country} with ${report.schoolName} marked` : `Map of ${country}`} />}
          {facts.length > 0 && (
            <dl className="p-6 sm:p-7 space-y-4">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[15px]" style={muted}>{label}</dt>
                  <dd className="text-[17px] font-semibold leading-snug [overflow-wrap:anywhere]" style={{ color: "var(--text-primary)" }}>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

const STAR = "M0-10 2.2-3.1 9.5-3.1 3.6 1.2 5.9 8.1 0 3.8-5.9 8.1-3.6 1.2-9.5-3.1-2.2-3.1Z";

function SchoolMap({ outline, label }: { outline: CountryOutline; label: string }) {
  const [[x0, y0], [x1, y1]] = outline.bbox;
  const point = outline.schoolPoint;
  // Sprawling countries are framed around the school instead of shown whole.
  const WINDOW = 110;
  const near = point && Math.max(x1 - x0, y1 - y0) > WINDOW;
  const size = near ? WINDOW : Math.max(x1 - x0, y1 - y0) * 1.25;
  const cx = point ? point.x : (x0 + x1) / 2;
  const cy = point ? point.y : (y0 + y1) / 2;
  return (
    <svg
      viewBox={`${cx - size / 2} ${cy - size / 4} ${size} ${size / 2}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="block w-full h-52 bg-[#12405a]"
    >
      <path d={outline.d} fill="#3f9b52" stroke="#a8d5b0" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {point && (
        <g transform={`translate(${point.x} ${point.y}) scale(${size / 260})`}>
          <circle r="17" fill="#0a1e18" opacity="0.55" />
          <path d={STAR} fill="#f2c14e" />
        </g>
      )}
    </svg>
  );
}

// ---- Results ---------------------------------------------------------------

function Results({ report }: { report: FullReport }) {
  const types = INITIATIVE_TYPES.filter((t) => t.key !== "other" && report.initiativeTypes.includes(t.key));
  const raw = (report.impact as Bucket | null)?.otherImpact;
  const other = typeof raw === "string" ? raw.trim() : "";
  if (!types.length && !other) return null;
  const single = types.length + (other ? 1 : 0) === 1;
  return (
    <Part title="What changed" tinted>
      <div className={`grid gap-6 items-start ${single ? "" : "lg:grid-cols-2"}`}>
        {types.map((t) => (
          <ResultCard key={t.key} type={t.key as Exclude<InitiativeKey, "other">} data={bucket(report.impact, t.key)} currency={report.currency} wide={single} />
        ))}
        {other && (
          <TypeCard type="other" title={report.initiativeOther || "Other results"}>
            <p className="text-[17px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]" style={body}>{other}</p>
            {otherBasisIn(report.impact) && <p className="mt-3 text-[15px]" style={muted}>{otherBasisIn(report.impact)}</p>}
          </TypeCard>
        )}
      </div>
    </Part>
  );
}

function TypeCard({ type, title, children }: { type: InitiativeKey; title: string; children: React.ReactNode }) {
  const { color, icon } = TYPE_STYLE[type];
  return (
    <section className="rounded-3xl overflow-hidden" style={cardStyle}>
      <h3 className="flex items-center gap-3 px-6 sm:px-8 py-4 text-[19px] font-bold text-white" style={{ backgroundColor: color }}>
        {icon}
        {title}
      </h3>
      <div className="p-6 sm:p-8">{children}</div>
    </section>
  );
}

function ResultCard({ type, data, currency, wide }: { type: Exclude<InitiativeKey, "other">; data: Bucket; currency: string | null; wide: boolean }) {
  const { choices, comparison: c, main, fields } = IMPACT[type];
  const title = names([type], INITIATIVE_TYPES);
  const lead = LEAD[type].map(([field, words]) => ({ field, words, value: num(data[field]) })).find((l) => l.value);
  const before = c ? num(data[c.before]) : null;
  const after = c ? num(data[c.after]) : null;
  const compared = c && before !== null && after !== null;
  const months = c ? comparisonLabels(c, String(data.comparedWith ?? "")) : ["", ""];

  const labels: Record<string, string> = {
    // No longer asked; older reports have it.
    ...(type === "biodiversity" && { speciesPlanted: "Native plants or species" }),
    ...(c && { [c.before]: months[0], [c.after]: months[1] }),
    ...Object.fromEntries([...main, ...fields].map((f) => [f.key, f.label])),
  };
  const money = new Set(fields.filter((f) => f.kind === "money").map((f) => f.key));
  const skip = new Set(["basis", lead?.field, ...(compared ? [c.before, c.after] : [])]);
  const rows = impactRows(data, labels)
    .filter((r) => !skip.has(r.key))
    .map((r) => ({ ...r, value: money.has(r.key) ? formatMoney(r.value, currency) : pretty(r.value) }));
  const kinds = choices ? names(ticked(data[choices.key]), choices.options) : "";
  if (kinds) rows.unshift({ key: "kinds", label: type === "cleanup" ? "Where" : "Kind of activity", value: [kinds, data.areaOther].filter(Boolean).join(": ") });
  const basis = BASIS_LABELS[String(data.basis ?? "")];

  return (
    <TypeCard type={type} title={title}>
      <div className={wide ? "grid lg:grid-cols-2 gap-x-14 gap-y-7 items-start" : "space-y-7"}>
        {(lead || compared || basis) && (
          <div>
            {lead && (
              <p className="leading-tight">
                <span className="block text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums" style={heading}>{lead.value!.toLocaleString("en-US")}</span>
                <span className="mt-1 block text-xl font-semibold" style={heading}>{lead.words}</span>
              </p>
            )}
            {basis && <p className={`text-[15px] ${lead ? "mt-1.5" : ""}`} style={muted}>{basis}</p>}
            {compared && (
              <Compared before={before} after={after} unit={c.unit ?? waterUnit(data)} labels={monthLabels(data) ?? { before: "Month before", after: "Month after" }} color={TYPE_STYLE[type].color} />
            )}
          </div>
        )}
        {rows.length > 0 ? (
          <dl className="text-[16px] leading-snug">
            {rows.map((r) => (
              <div key={r.key} className="py-3 flex justify-between gap-6 border-b last:border-b-0" style={{ borderColor: "var(--border-default)" }}>
                <dt style={muted}>{r.label}</dt>
                <dd className="shrink-0 max-w-[60%] font-semibold text-right break-words" style={{ color: "var(--text-primary)" }}>{r.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          !lead && !compared && <p className="text-[16px]" style={muted}>No figures were added.</p>
        )}
      </div>
    </TypeCard>
  );
}

function Compared({ before, after, unit, labels, color }: { before: number; after: number; unit: string; labels: { before: string; after: string }; color: string }) {
  const max = Math.max(before, after, 1);
  const change = before > 0 ? Math.round(((after - before) / before) * 100) : null;
  const bars = [
    { label: labels.before, value: before, fill: "var(--text-subtle)" },
    { label: labels.after, value: after, fill: color },
  ];
  return (
    <div className="not-first:mt-6 space-y-3">
      {bars.map((b) => (
        <div key={b.label}>
          <p className="flex justify-between gap-4 text-[16px]">
            <span style={body}>{b.label}</span>
            <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{b.value.toLocaleString("en-US")} {unit}</span>
          </p>
          <div className="mt-1.5 h-5 rounded-md overflow-hidden" style={{ backgroundColor: "var(--border-subtle)" }}>
            <div className={`h-full rounded-md ${s.bar}`} style={{ width: `${(b.value / max) * 100}%`, backgroundColor: b.fill }} />
          </div>
        </div>
      ))}
      {!!change && (
        <p className="text-[16px] font-semibold" style={heading}>
          {Math.abs(change)}% {change < 0 ? "less" : "more"} than {labels.before === "Same month last year" ? "the same month last year" : "the month before"}
        </p>
      )}
    </div>
  );
}

// ---- People ----------------------------------------------------------------

const FIGURES = 40;

function People({ report }: { report: FullReport }) {
  const known = [
    { label: "Students", value: report.students ?? 0, color: "#3f9b52" },
    { label: "Faculty", value: report.faculty ?? 0, color: "#2b86c5" },
    { label: "Staff and administration", value: report.staffAdmin ?? 0, color: "#cf8a1d" },
  ];
  const sum = known.reduce((n, g) => n + g.value, 0);
  const total = report.totalParticipants ?? sum;
  if (total <= 0) return null;
  // The total may include others, such as parents and partners.
  const groups = [...known, { label: sum ? "Others" : "Participants", value: Math.max(0, total - sum), color: "#8a7bb5" }].filter((g) => g.value > 0);
  const each = Math.max(1, Math.max(total, sum) / FIGURES);
  return (
    <Part title="Who took part">
      <div className="grid lg:grid-cols-[auto_1fr] gap-x-16 gap-y-8 items-center">
        <p className="leading-tight">
          <span className="block text-7xl sm:text-8xl font-extrabold tracking-tight tabular-nums" style={heading}>{total.toLocaleString("en-US")}</span>
          <span className="mt-1 block text-xl font-semibold" style={heading}>{total === 1 ? "person" : "people"}</span>
        </p>
        <div>
          <div aria-hidden="true" className={`flex flex-wrap gap-x-1.5 gap-y-2.5 ${s.figures}`}>
            {groups.flatMap((g) =>
              Array.from({ length: Math.max(1, Math.round(g.value / each)) }, (_, i) => (
                <svg key={`${g.label}-${i}`} viewBox="0 0 20 44" className="w-[17px] sm:w-5 h-auto" fill={g.color}>
                  <circle cx="10" cy="6" r="5.5" />
                  <path d="M3 16a4 4 0 0 1 4-3h6a4 4 0 0 1 4 3l2 13h-4l-1 14H6L5 29H1Z" />
                </svg>
              )),
            )}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            {groups.map((g) => (
              <li key={g.label} className="flex items-center gap-2.5 text-[17px]" style={body}>
                <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: g.color }} />
                <span><strong className="font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{g.value.toLocaleString("en-US")}</strong> {g.label.toLowerCase()}</span>
              </li>
            ))}
          </ul>
          {each >= 1.5 && <p className="mt-3 text-[15px]" style={muted}>Each figure stands for about {Math.round(each).toLocaleString("en-US")} people.</p>}
        </div>
      </div>
    </Part>
  );
}

// ---- Photos ----------------------------------------------------------------

function Photos({ photos }: { photos: UploadedFile[] }) {
  return (
    <Part title="Photos">
      <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {photos.map((f, i) => {
          // The first photo leads when there are enough to surround it.
          const big = i === 0 && photos.length >= 5;
          return (
            <li key={f.publicId} className={big ? "col-span-2 row-span-2" : ""}>
              <a href={viewUrl(f)} target="_blank" rel="noopener noreferrer" className="group relative block aspect-square h-full w-full rounded-2xl overflow-hidden bg-[color:var(--brand-pale)]">
                <Image
                  src={thumbUrl(f.url, big ? 1000 : 500)}
                  alt={`Photo ${i + 1} of ${photos.length}, opens full size`}
                  fill
                  sizes={big ? "(min-width: 768px) 560px, 95vw" : "(min-width: 768px) 280px, 48vw"}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </Part>
  );
}

// ---- How it went -----------------------------------------------------------

function HowItWent({ report }: { report: FullReport }) {
  const items = (Array.isArray(report.effectiveness) ? (report.effectiveness as { criteria?: string; rating?: string; remarks?: string }[]) : [])
    .filter((i) => i && (i.rating || i.remarks))
    .map((i) => ({ title: i.criteria || "Rating", rating: Math.round(num(i.rating) ?? 0), note: i.remarks }));
  if (!items.length) return null;
  return (
    <Part title="How it went" tinted>
      <p className="-mt-5 mb-8 text-[17px]" style={body}>The school&apos;s own rating, out of 5.</p>
      <ul className={`grid gap-x-14 gap-y-8 ${items.length > 1 ? "md:grid-cols-2" : "max-w-2xl"}`}>
        {items.map((i) => (
          <li key={i.title}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-[18px] font-bold" style={heading}>{i.title}</h3>
              {i.rating >= 1 && i.rating <= 5 && <span className="text-[18px] font-bold tabular-nums whitespace-nowrap" style={heading}><span className="sr-only">Rated </span>{i.rating}<span className="sr-only"> out of 5</span></span>}
            </div>
            {i.rating >= 1 && i.rating <= 5 && (
              <div aria-hidden="true" className="mt-2 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="h-2.5 flex-1 rounded-full" style={{ backgroundColor: n <= i.rating ? "var(--brand-mid)" : "var(--border-strong)" }} />
                ))}
              </div>
            )}
            {i.note && <p className="mt-3 text-[17px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]" style={body}>{i.note}</p>}
          </li>
        ))}
      </ul>
    </Part>
  );
}

// ---- Sharing and files -----------------------------------------------------

// One link per line, as the form asks. Anything that isn't a web address stays text.
function Links({ text }: { text: string }) {
  return (
    <ul className="space-y-2.5 text-[16px] leading-snug">
      {text.split(/\s*\n\s*/).filter(Boolean).map((line, i) => (
        <li key={i}>
          {/^https?:\/\/\S+$/i.test(line) ? (
            <a href={line} target="_blank" rel="noopener noreferrer nofollow ugc" className={linkCls}>
              {line.replace(/^https?:\/\/(www\.)?/i, "")}
            </a>
          ) : (
            <span className="[overflow-wrap:anywhere]" style={body}>{line}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Sharing({ report, documents }: { report: FullReport; documents: UploadedFile[] }) {
  const reach = ([
    ["views", report.reachViews],
    // No longer asked; shown for the older reports that have them.
    ["reactions", report.reachReactions],
    ["comments", report.reachComments],
    ["shares", report.reachShares],
  ] as const).filter((r) => r[1]);
  const platforms = names(report.digitalPlatforms.filter((p) => p !== "other" || !report.digitalPlatformOther), SOCIAL_PLATFORMS);
  const where = [platforms, report.digitalPlatformOther].filter(Boolean).join(", ");
  const posted = where || reach.length || report.postLinks || report.hashtagEffectiveness;
  const filed = documents.length || report.documentationLinks;
  if (!posted && !filed) return null;
  return (
    <Part title={posted ? "How they shared it" : "Documents"}>
      <div className={`grid gap-6 items-start ${posted && filed ? "lg:grid-cols-[1.4fr_1fr]" : ""}`}>
        {posted ? (
          <div className="rounded-3xl p-6 sm:p-8" style={cardStyle}>
            {where && (
              <p className="text-xl font-bold leading-snug" style={heading}>
                Posted on {where}
                {report.hashtagUsed === "Yes" && <span className="notranslate"> with #LEADforEarth</span>}
              </p>
            )}
            {reach.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-x-9 gap-y-3">
                {reach.map(([label, value]) => (
                  <li key={label} className="text-[16px]" style={body}>
                    <span className="block text-3xl font-extrabold tracking-tight tabular-nums" style={heading}>{value!.toLocaleString("en-US")}</span>
                    {label}
                  </li>
                ))}
              </ul>
            )}
            {report.hashtagEffectiveness && <p className="mt-5 text-[17px] leading-relaxed whitespace-pre-line" style={body}>{report.hashtagEffectiveness}</p>}
            {report.postLinks && (
              <>
                <h3 className="mt-6 mb-2 text-[17px] font-bold" style={heading}>See the posts</h3>
                <Links text={report.postLinks} />
              </>
            )}
          </div>
        ) : null}
        {filed ? (
          <div className="rounded-3xl p-6 sm:p-8" style={cardStyle}>
            {posted && <h3 className="mb-4 text-xl font-bold" style={heading}>Documents and links</h3>}
            {documents.length > 0 && (
              <ul className="space-y-3 mb-5">
                {documents.map((f) => (
                  <li key={f.publicId} className="text-[16px] leading-snug">
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className={linkCls}>{f.name}</a>
                    <span className="block text-[15px]" style={muted}>{[extOf(f.name).toUpperCase(), formatBytes(f.bytes)].filter(Boolean).join(", ")}</span>
                  </li>
                ))}
              </ul>
            )}
            {report.documentationLinks && <Links text={report.documentationLinks} />}
          </div>
        ) : null}
      </div>
    </Part>
  );
}

// ---- Reflection: added later by the school ---------------------------------

function ReflectionPart({ reflection: r }: { reflection: Reflection }) {
  const faith = [["Spirit of faith", r.spiritOfFaith], ["Zeal for service", r.zealForService], ["Communion in mission", r.communionInMission]].filter((x) => x[1]);
  const lessons = [
    ["What went well", r.whatWentWell],
    ["What was hard", r.challenges],
    ["Advice for other schools", r.recommendations],
    ["Suggestions for the district", r.districtSuggestions],
    ["What's next", r.plannedActivity],
    ["Why it won't continue", r.notContinuingReason],
    ["What people learned about climate", r.climateDescription],
  ].filter((x) => x[1]);
  if (!faith.length && !lessons.length && !r.participantFeedback) return null;
  const textCls = "text-[17px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]";
  return (
    <>
      {(r.participantFeedback || faith.length > 0) && (
        <section className="py-16 sm:py-24 text-white bg-[#143f2a]">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <h2 className={h2Cls}>Looking back</h2>
            {r.participantFeedback && (
              <div className="mt-6 max-w-4xl">
                <h3 className="text-[17px] font-semibold text-[#a8d5b0]">What participants said</h3>
                <p className="mt-2 text-xl sm:text-[26px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{r.participantFeedback}</p>
              </div>
            )}
            {faith.length > 0 && (
              <div className={`mt-12 grid gap-x-10 gap-y-8 ${faith.length === 3 ? "md:grid-cols-3" : faith.length === 2 ? "md:grid-cols-2" : "max-w-3xl"}`}>
                {faith.map(([title, text]) => (
                  <div key={title} className="border-t-4 pt-5 border-[#f2c14e]">
                    <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                    <p className={`mt-2 ${textCls} text-white/90`}>{text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
      {lessons.length > 0 && (
        <Part title="What they learned" tinted>
          <div className="grid md:grid-cols-2 gap-x-14 gap-y-9">
            {lessons.map(([title, text]) => (
              <div key={title}>
                <h3 className="text-xl font-bold tracking-tight" style={heading}>{title}</h3>
                <p className={`mt-2 ${textCls}`} style={body}>{text}</p>
              </div>
            ))}
          </div>
        </Part>
      )}
    </>
  );
}
