"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import DistrictGlobe from "./DistrictGlobe";
import { ReportArt } from "./StepArt";
import type { GlobeData } from "@/lib/districtGlobeData";

const COUNTRY_FLAG_CODE: Record<string, string> = {
  "Hong Kong": "hk",
  Japan: "jp",
  Malaysia: "my",
  Myanmar: "mm",
  Philippines: "ph",
  Singapore: "sg",
  Thailand: "th",
};

const REPORTS_SHOWN = 3;

type ReportItem = {
  id: string;
  title: string;
  createdAt: string;
  participants: number | null;
  projectLead: string | null;
  submitterName: string | null;
};

type Institution = {
  name: string;
  slug: string;
  country: string | null;
  reports: number;
  participants: number;
  lastReportAt: string | null;
  items: ReportItem[];
};

type SortKey = "reports" | "recent" | "participants" | "name";

type Props = {
  globeData: GlobeData;
  institutions: Institution[];
  schoolsByCountry: Record<string, Institution[]>;
};

const heading = { color: "var(--text-heading)" };
const muted = { color: "var(--text-muted)" };
const card = { backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" };
const fieldCls =
  "w-full h-12 px-4 rounded-xl text-[16px] border bg-[color:var(--surface-elevated)] border-[color:var(--border-input)] text-[color:var(--text-primary)] focus:outline-none focus:border-[color:var(--brand-mid)] focus:ring-2 focus:ring-[color:var(--brand-mid)]/25";
const linkCls = "font-semibold underline underline-offset-4 hover:no-underline text-[color:var(--brand)]";

const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

// One fixed time zone, so the server and every browser print the same day.
const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "Asia/Manila",
});

export default function CommunityView({ globeData, institutions, schoolsByCountry }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("reports");

  const toggle = (country: string) => setSelected((current) => (current === country ? null : country));

  const inCountry = useMemo(
    () => (selected ? (schoolsByCountry[selected] ?? []) : institutions),
    [selected, schoolsByCountry, institutions],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Match school name, country, report title, project lead (org/dept),
    // or the submitter's name.
    const filtered = q
      ? inCountry.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.country?.toLowerCase().includes(q) ||
            i.items.some(
              (r) =>
                r.title.toLowerCase().includes(q) ||
                r.projectLead?.toLowerCase().includes(q) ||
                r.submitterName?.toLowerCase().includes(q),
            ),
        )
      : inCountry;
    return [...filtered].sort((a, b) => {
      const byName = a.name.localeCompare(b.name);
      if (sortKey === "reports") return b.reports - a.reports || byName;
      if (sortKey === "recent") return (b.lastReportAt ?? "").localeCompare(a.lastReportAt ?? "") || byName;
      if (sortKey === "participants") return b.participants - a.participants || byName;
      return byName;
    });
  }, [inCountry, query, sortKey]);

  const totalReports = inCountry.reduce((sum, i) => sum + i.reports, 0);
  const totalParticipants = inCountry.reduce((sum, i) => sum + i.participants, 0);
  const place = selected === "Philippines" ? "the Philippines" : selected;

  return (
    <>
      <section className="relative overflow-hidden text-white bg-[#071f27]">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-12 lg:py-10 grid lg:grid-cols-[minmax(0,1fr)_560px] lg:grid-rows-[1fr_auto_auto_1fr] gap-x-10">
          <div className="relative z-10 pointer-events-none lg:row-start-2">
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-tight">Our community</h1>
            <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-md text-white/90">
              Lasallian schools in seven sectors across East Asia, working for one Earth. Choose a place to see what its
              schools have shared.
            </p>
          </div>

          <div className="h-[330px] sm:h-[480px] lg:h-[560px] my-6 lg:my-0 lg:col-start-2 lg:row-start-1 lg:row-span-4">
            <DistrictGlobe
              globeData={globeData}
              selected={selected}
              hovered={hovered}
              onHover={setHovered}
              onToggle={toggle}
            />
          </div>

          <div className="relative z-10 lg:row-start-3 lg:mt-7">
            <ul className="flex flex-wrap gap-2.5" aria-label="Choose a place">
              {Object.entries(COUNTRY_FLAG_CODE).map(([country, code]) => {
                const on = selected === country;
                return (
                  <li key={country}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(country)}
                      onMouseEnter={() => setHovered(country)}
                      onMouseLeave={() => setHovered(null)}
                      className={`inline-flex items-center gap-2.5 min-h-11 px-4 rounded-full border text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        on
                          ? "bg-[#f2c14e] border-[#f2c14e] text-[#231a02]"
                          : "bg-[#071f27]/75 border-white/40 text-white hover:bg-[#1d4d49]"
                      }`}
                    >
                      <Image
                        src={`https://flagcdn.com/w40/${code}.png`}
                        alt=""
                        width={22}
                        height={15}
                        className="rounded-[3px] object-cover w-[22px] h-[15px]"
                      />
                      {country}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-[16px] text-white/90" aria-live="polite">
              {place && (
                <>
                  {totalReports > 0
                    ? `${count(totalReports, "report")} from ${place}. `
                    : `No reports from ${place} yet. `}
                  <a href="#schools" className="font-semibold underline underline-offset-4 hover:no-underline">
                    {totalReports > 0 ? "Go to the list" : "Be the first"}
                  </a>
                </>
              )}
              {/* Keeps the line's height, so choosing a place moves nothing. */}
              {!place && <span aria-hidden="true">&nbsp;</span>}
            </p>
          </div>
        </div>
      </section>

      <section id="schools" className="scroll-mt-[68px] py-16 sm:py-20" style={{ backgroundColor: "var(--surface-page)" }}>
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          {inCountry.length === 0 ? (
            <Invitation place={place} onShowAll={institutions.length > 0 ? () => setSelected(null) : undefined} />
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <div>
                  <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]" style={heading}>
                    {place ? `Schools in ${place}` : "Schools taking part"}
                  </h2>
                  <p className="mt-3 text-lg leading-relaxed" style={{ color: "var(--text-body)" }}>
                    {count(inCountry.length, "school")}, {count(totalReports, "report")}
                    {totalParticipants > 0 && `, and ${count(totalParticipants, "person", "people")} who took part`}.
                    {selected && (
                      <>
                        {" "}
                        <button type="button" onClick={() => setSelected(null)} className={`${linkCls} cursor-pointer`}>
                          Show all places
                        </button>
                      </>
                    )}
                  </p>
                </div>
                <Link href="/reports/example" className={`${linkCls} text-[16px]`}>
                  See a sample report
                </Link>
              </div>

              <div className="mt-8 grid sm:grid-cols-[minmax(0,1fr)_240px] gap-3">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search schools or projects"
                  placeholder="Search schools or projects"
                  className={fieldCls}
                />
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  aria-label="Sort schools by"
                  className={`${fieldCls} cursor-pointer`}
                >
                  <option value="reports">Most reports</option>
                  <option value="recent">Newest report</option>
                  <option value="participants">Most participants</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </div>

              <p className="sr-only" aria-live="polite">
                {query.trim() ? `${count(visible.length, "school")} found` : ""}
              </p>

              {visible.length === 0 ? (
                <p className="mt-10 text-lg text-center" style={{ color: "var(--text-body)" }}>
                  Nothing matches “{query.trim()}”.{" "}
                  <button type="button" onClick={() => setQuery("")} className={`${linkCls} cursor-pointer`}>
                    Clear the search
                  </button>
                </p>
              ) : (
                <ul className="mt-6 space-y-4">
                  {visible.map((school) => (
                    <SchoolCard key={school.name} school={school} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

function SchoolCard({ school }: { school: Institution }) {
  const [showAll, setShowAll] = useState(false);
  const items = showAll ? school.items : school.items.slice(0, REPORTS_SHOWN);
  const flag = school.country ? COUNTRY_FLAG_CODE[school.country] : undefined;

  return (
    <li className="rounded-3xl p-6 sm:p-7 grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-10 gap-y-4" style={card}>
      <div className="min-w-0">
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug [overflow-wrap:anywhere]" style={heading}>
          {school.slug ? <Link href={`/schools/${school.slug}`} className="underline-offset-4 hover:underline">{school.name}</Link> : school.name}
        </h3>
        {school.country && (
          <p className="mt-2 flex items-center gap-2 text-[16px]" style={{ color: "var(--text-body)" }}>
            {flag && (
              <Image
                src={`https://flagcdn.com/w40/${flag}.png`}
                alt=""
                width={22}
                height={15}
                className="rounded-[3px] object-cover w-[22px] h-[15px]"
              />
            )}
            {school.country}
          </p>
        )}
        <p className="mt-1 text-[16px]" style={muted}>
          {count(school.reports, "report")}
          {school.participants > 0 && `, ${count(school.participants, "participant")}`}
        </p>
      </div>
      <div className="min-w-0">
        {/* Lines the first title up with the school name. */}
        <ul style={{ marginTop: -10 }}>
          {items.map((r) => (
            <li key={r.id} className="border-t first:border-t-0" style={{ borderColor: "var(--border-default)" }}>
              <Link href={`/reports/${r.id}`} className="group block py-3">
                <span className="block text-[17px] font-semibold leading-snug underline-offset-4 group-hover:underline text-[color:var(--brand)] [overflow-wrap:anywhere]">
                  {r.title}
                </span>
                <span className="block mt-0.5 text-[15px]" style={muted}>
                  {dateFormat.format(new Date(r.createdAt))}
                  {r.participants ? `, ${count(r.participants, "participant")}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {school.items.length > REPORTS_SHOWN && (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((v) => !v)}
            className={`${linkCls} mt-2 py-1 text-[16px] cursor-pointer`}
          >
            {showAll ? "Show fewer" : `Show all ${school.items.length} reports`}
          </button>
        )}
      </div>
    </li>
  );
}

function Invitation({ place, onShowAll }: { place: string | null; onShowAll?: () => void }) {
  return (
    <div className="rounded-3xl overflow-hidden grid md:grid-cols-2" style={card}>
      <div className="flex items-center bg-[#7a3d17]">
        <ReportArt />
      </div>
      <div className="p-7 sm:p-10 lg:p-12">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.1]" style={heading}>
          {place ? `Be the first school in ${place} to share` : "Be the first school to share"}
        </h2>
        <p className="mt-4 text-[17px] leading-relaxed" style={{ color: "var(--text-body)" }}>
          Submit a report on your environmental activity. Once the committee approves it, your school and its report
          appear on this page.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 text-[16px]">
          <Link
            href="/report"
            className="inline-flex items-center justify-center px-7 py-3.5 rounded-full font-semibold transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]"
          >
            Submit a report
          </Link>
          <Link href="/reports/example" className={linkCls}>
            See a sample report
          </Link>
          {onShowAll && (
            <button type="button" onClick={onShowAll} className={`${linkCls} cursor-pointer`}>
              Show all places
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
