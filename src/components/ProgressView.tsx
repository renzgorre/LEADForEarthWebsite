"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { INITIATIVE_TYPES, type InitiativeKey } from "@/components/report/formState";
import { TYPE_STYLE } from "@/components/report/typeStyle";
import { SDG_GOALS } from "@/data/sdgs";
import type { Post } from "@/lib/posts";
import { MEASURES, summarizeRows, timeline, yearsIn, type ProgressRow, type Total } from "@/lib/progress";

const heading = { color: "var(--text-heading)" };
const body = { color: "var(--text-body)" };
const muted = { color: "var(--text-muted)" };
const cardStyle = { backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" };
const h2Cls = "text-3xl sm:text-4xl font-bold tracking-tight";
const h3Cls = "text-xl font-bold tracking-tight";
const linkCls = "font-semibold underline underline-offset-4 hover:no-underline text-[color:var(--brand)] cursor-pointer";
const fieldCls =
  "min-h-12 rounded-xl border px-4 text-[16px] cursor-pointer bg-[color:var(--surface)] text-[color:var(--text-primary)] border-[color:var(--border-strong)] focus:outline-none focus:border-[color:var(--brand-mid)] focus:ring-2 focus:ring-[color:var(--brand-mid)]/30";

const n = (v: number) => Math.round(v).toLocaleString("en-US");
const count = (v: number, one: string, many = `${one}s`) => `${n(v)} ${v === 1 ? one : many}`;
const POSTS_SHOWN = 6;

export default function ProgressView({ rows, posts, admin }: { rows: ProgressRow[]; posts: Post[]; admin?: boolean }) {
  const [year, setYear] = useState("");
  const [country, setCountry] = useState("");
  const years = useMemo(() => yearsIn(rows), [rows]);
  const countries = useMemo(() => [...new Set(rows.flatMap((r) => r.country ?? []))].sort(), [rows]);
  const shown = useMemo(
    () => rows.filter((r) => (!year || r.month?.startsWith(year)) && (!country || r.country === country)),
    [rows, year, country],
  );
  const sum = useMemo(() => summarizeRows(shown), [shown]);
  const byId = useMemo(() => new Map(shown.map((r) => [r.id, r])), [shown]);
  const reportHref = (id: string) => (admin ? `/admin/${id}` : `/reports/${id}`);

  return (
    <>
      <section className="py-12 sm:py-16" style={{ backgroundColor: "var(--surface-page)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3">
            <select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)} className={fieldCls}>
              <option value="">All years</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            {countries.length > 1 && (
              <select aria-label="Place" value={country} onChange={(e) => setCountry(e.target.value)} className={fieldCls}>
                <option value="">All places</option>
                {countries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            {(year || country) && (
              <button type="button" onClick={() => { setYear(""); setCountry(""); }} className={`${linkCls} px-2 text-[16px]`}>
                Show everything
              </button>
            )}
          </div>

          <div aria-live="polite">
            {shown.length === 0 ? (
              <p className="mt-10 text-xl" style={body}>No reports match. Try another year or place.</p>
            ) : (
              <div className="mt-10 grid md:grid-cols-[auto_1fr] gap-x-16 gap-y-6 items-end">
                <p className="leading-none">
                  <span className="block text-7xl sm:text-8xl lg:text-9xl font-extrabold tracking-tighter" style={heading}>{n(sum.people)}</span>
                  <span className="mt-3 block text-2xl font-bold" style={heading}>{sum.people === 1 ? "person took part" : "people took part"}</span>
                </p>
                <p className="text-lg sm:text-xl leading-relaxed max-w-xl md:pb-0.5" style={body}>
                  From {count(sum.reports, "report")} by {count(sum.schools, "school")}
                  {sum.countries.length > 1 && <> in {sum.countries.length} places</>}.
                  {sum.peopleReports < sum.reports && <> {count(sum.reports - sum.peopleReports, "report")} didn&apos;t say how many joined.</>}
                  {sum.continuing > 0 && <> {count(sum.continuing, "activity", "activities")} will continue.</>}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {shown.length > 0 && (
        <>
          <section className="py-14 sm:py-20" style={{ backgroundColor: "var(--surface-accent)" }}>
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className={h2Cls} style={heading}>What it added up to</h2>
              {sum.totals.length === 0 ? (
                <p className="mt-4 text-[17px]" style={body}>These reports don&apos;t have figures that can be added up yet.</p>
              ) : (
                <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {sum.totals.map((t) => <TotalCard key={t.key} total={t} />)}
                </ul>
              )}
              {sum.totals.length > 0 && (
                <p className="mt-6 text-[16px] leading-relaxed max-w-3xl" style={body}>
                  Schools report their own figures. We only add up plain numbers, so a result that was described in
                  words is not counted here.
                </p>
              )}
            </div>
          </section>

          <section className="py-14 sm:py-20" style={{ backgroundColor: "var(--surface-page)" }}>
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className={h2Cls} style={heading}>Who did what, and when</h2>
              <div className="mt-8 grid lg:grid-cols-2 gap-6 items-start">
                <TypeBars counts={sum.types} />
                <div className="grid gap-6">
                  <Timeline rows={shown} year={year} />
                  <Places countries={sum.countries} />
                </div>
              </div>
              {sum.goals.length > 0 && (
                <>
                  <h3 className={`mt-14 ${h3Cls}`} style={heading}>Global goals these reports support</h3>
                  <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-5">
                    {sum.goals.map((c) => {
                      const g = SDG_GOALS.find((x) => x.key === c.key);
                      return g && (
                        <li key={g.key} className="w-24">
                          <Image src={`/sdg/sdg-${String(g.num).padStart(2, "0")}.png`} alt={`Goal ${g.num}: ${g.title}`} width={96} height={96} className="rounded-xl" style={{ backgroundColor: g.color }} />
                          <p className="mt-1.5 text-[15px] text-center" style={body}>{count(c.count, "report")}</p>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </div>
          </section>

          <Posts key={`${year}-${country}`} posts={posts.filter((p) => byId.has(p.reportId))} byId={byId} reportHref={reportHref} />
        </>
      )}
    </>
  );
}

// ---- Totals ----------------------------------------------------------------

function TotalCard({ total: t }: { total: Total }) {
  const { words, type } = MEASURES.find((m) => m.key === t.key)!;
  const { color, icon } = TYPE_STYLE[type];
  // Net of schools whose use went up.
  const label = t.value < 0 ? words.replace("saved", "more used") : words;
  const parts = [t.measured && `${n(t.measured)} measured`, t.estimated && `${n(t.estimated)} estimated`].filter(Boolean);
  return (
    <li className="rounded-3xl p-6 sm:p-7" style={cardStyle}>
      <span className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: color }}>{icon}</span>
      <p className="mt-5 leading-tight">
        <span className="block text-[40px] sm:text-5xl font-extrabold tracking-tight" style={heading}>{n(Math.abs(t.value))}</span>
        <span className="mt-1.5 block text-[18px] font-semibold" style={heading}>{label}</span>
      </p>
      <p className="mt-2 text-[15px] leading-snug" style={muted}>
        From {count(t.reports, "report")}{parts.length > 0 && `: ${parts.join(", ")}`}
      </p>
    </li>
  );
}

// ---- Charts ----------------------------------------------------------------
// One quantity each (number of reports), so one color; every bar has its value.

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <span aria-hidden="true" className="block h-4 rounded-r-[4px] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.max(1, (value / max) * 100)}%`, backgroundColor: "var(--brand-mid)" }} />
  );
}

function TypeBars({ counts }: { counts: { key: string; count: number }[] }) {
  const max = Math.max(1, ...counts.map((c) => c.count));
  return (
    <div className="rounded-3xl p-6 sm:p-8" style={cardStyle}>
      <h3 className={h3Cls} style={heading}>Reports by kind of activity</h3>
      <p className="mt-1 text-[15px]" style={muted}>One report can cover several kinds.</p>
      <ul className="mt-6 space-y-5">
        {counts.map((c) => (
          <li key={c.key} className="grid grid-cols-[auto_1fr] gap-x-3.5 items-center">
            <span aria-hidden="true" className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: (TYPE_STYLE[c.key as InitiativeKey] ?? TYPE_STYLE.other).color }}>
              {(TYPE_STYLE[c.key as InitiativeKey] ?? TYPE_STYLE.other).icon}
            </span>
            <div>
              <p className="flex justify-between gap-3 text-[16px] leading-snug mb-1.5">
                <span style={body}>{INITIATIVE_TYPES.find((t) => t.key === c.key)?.label ?? c.key}</span>
                <strong className="font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{c.count}</strong>
              </p>
              <Bar value={c.count} max={max} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Timeline({ rows, year }: { rows: ProgressRow[]; year: string }) {
  const points = timeline(rows, year || null);
  const undated = rows.filter((r) => !r.month).length;
  if (!points.length) return null;
  const max = Math.max(...points.map((p) => p.count));
  // With many columns, name only some of them.
  const every = Math.ceil(points.length / 7);
  const name = (key: string) => (year ? `${MONTHS[Number(key.slice(5)) - 1]} ${year}` : key);
  return (
    <div className="rounded-3xl p-6 sm:p-8" style={cardStyle}>
      <h3 className={h3Cls} style={heading}>{year ? `Reports by month in ${year}` : "Reports by year"}</h3>
      <p className="mt-1 text-[15px]" style={muted}>
        When the activity took place.{undated > 0 && ` ${count(undated, "report has", "reports have")} no date.`}
      </p>
      <ol className="mt-6 flex items-end gap-[2px]">
        {points.map((p, i) => (
          <li key={p.key} className="flex-1 min-w-0 text-center">
            <span className="sr-only">{name(p.key)}: {count(p.count, "report")}</span>
            <span aria-hidden="true" className="flex flex-col justify-end items-center h-36 border-b" style={{ borderColor: "var(--border-strong)" }}>
              {p.count > 0 && (
                <>
                  <span className="mb-1 text-[15px] font-bold leading-none" style={{ color: "var(--text-primary)" }}>{p.count}</span>
                  <span className="w-full max-w-6 rounded-t-[4px]" style={{ height: `${(p.count / max) * 80}%`, backgroundColor: "var(--brand-mid)" }} />
                </>
              )}
            </span>
            <span aria-hidden="true" className="mt-2 flex justify-center h-5 text-[14px] whitespace-nowrap" style={muted}>
              {(points.length - 1 - i) % every === 0 && (year ? name(p.key).slice(0, 3) : p.key)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Places({ countries }: { countries: { key: string; count: number; schools: number; people: number }[] }) {
  const max = Math.max(1, ...countries.map((c) => c.count));
  return (
    <div className="rounded-3xl p-6 sm:p-8" style={cardStyle}>
      <h3 className={h3Cls} style={heading}>Reports by place</h3>
      <ul className="mt-5 space-y-5">
        {countries.map((c) => (
          <li key={c.key}>
            <p className="flex justify-between gap-3 text-[16px] leading-snug mb-1.5">
              <span style={body}>{c.key}</span>
              <strong className="font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{c.count}</strong>
            </p>
            <Bar value={c.count} max={max} />
            <p className="mt-1.5 text-[15px]" style={muted}>
              {count(c.schools, "school")}{c.people > 0 && `, ${count(c.people, "person", "people")}`}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- Posts -----------------------------------------------------------------

function Posts({ posts, byId, reportHref }: { posts: Post[]; byId: Map<string, ProgressRow>; reportHref: (id: string) => string }) {
  const [limit, setLimit] = useState(POSTS_SHOWN);
  const embeds = posts.filter((p) => p.embed);
  const links = posts.filter((p) => !p.embed);
  if (!posts.length) return null;
  return (
    <section className="py-14 sm:py-20" style={{ backgroundColor: "var(--surface-accent)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className={h2Cls} style={heading}>From the schools</h2>
        {embeds.length > 0 && (
          <>
            <p className="mt-3 text-[17px] leading-relaxed max-w-2xl" style={body}>
              What they posted about it. Posts load from Facebook, Instagram, and other sites, which may set their own cookies.
            </p>
            <ul className="mt-8 grid gap-4 justify-center xl:justify-start" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 350px), 350px))" }}>
              {embeds.slice(0, limit).map((p) => {
                const report = byId.get(p.reportId)!;
                return (
                  <li key={p.url} className="flex flex-col rounded-3xl overflow-hidden" style={cardStyle}>
                    {/* Posts are white in both themes, whatever their height. */}
                    <iframe
                      src={p.embed!}
                      title={`${p.site} post from ${report.school}`}
                      loading="lazy"
                      allow="encrypted-media; picture-in-picture; web-share; fullscreen"
                      referrerPolicy="strict-origin-when-cross-origin"
                      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
                      className="block w-full h-[600px] bg-white border-0"
                      style={{ colorScheme: "light" }}
                    />
                    <div className="p-5 text-[16px] leading-snug">
                      <p className="font-bold" style={heading}>{report.school}</p>
                      <p className="mt-1"><Link href={reportHref(p.reportId)} className={linkCls}>{report.title}</Link></p>
                      <p className="mt-1.5">
                        <a href={p.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="text-[15px] underline underline-offset-4 hover:no-underline" style={muted}>
                          Open on {p.site}
                        </a>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {embeds.length > limit && (
              <p className="mt-9 text-center">
                <button type="button" onClick={() => setLimit((l) => l + POSTS_SHOWN)} className="px-8 py-3.5 rounded-full text-[17px] font-semibold cursor-pointer transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]">
                  Show more posts
                </button>
              </p>
            )}
          </>
        )}
        {links.length > 0 && (
          <>
            <h3 className={`mt-14 ${h3Cls}`} style={heading}>More to read</h3>
            <ul className="mt-5 grid md:grid-cols-2 gap-x-12">
              {[...new Set(links.map((p) => p.reportId))].map((id) => {
                const own = links.filter((p) => p.reportId === id);
                const report = byId.get(id)!;
                return (
                  <li key={id} className="py-4 border-b text-[16px] leading-snug" style={{ borderColor: "var(--border-default)" }}>
                    <Link href={reportHref(id)} className={linkCls}>{report.title}</Link>
                    <span className="block mt-1 text-[15px]" style={muted}>{report.school}</span>
                    <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                      {own.map((p) => (
                        <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="text-[15px] underline underline-offset-4 hover:no-underline [overflow-wrap:anywhere]" style={body}>
                          {p.site}
                        </a>
                      ))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
