import { describe, expect, it, vi } from "vitest";
import { summarizeRows, timeline } from "@/lib/progress";
import { toProgressRow, type ProgressReport } from "@/lib/progressRows";
import { embedFor, facebookEmbed, linksIn, postsFrom, siteOf } from "@/lib/posts";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

const report = (over: Partial<ProgressReport>): ProgressReport => ({
  id: "1", projectTitle: "T", schoolName: "De La Salle University", country: "Philippines", dateImplemented: new Date("2026-10-05"),
  initiativeTypes: [], sdgGoals: [], totalParticipants: 10, impact: {}, postLinks: null, reflection: null, ...over,
});
const results = (types: string[], impact: object) => toProgressRow(report({ initiativeTypes: types, impact: impact as never })).results;

describe("reading results", () => {
  it("converts units and keeps how the figure was obtained", () => {
    expect(results(["water"], { water: { basis: "measured", comparedWith: "lastYear", baselineWater: "12", postWater: "10", waterUnit: "m3", litersSaved: "" } }).water).toEqual({ value: 2000, basis: "measured" });
    expect(results(["biodiversity"], { biodiversity: { areaRehabilitated: "2 hectares" } }).restored).toEqual({ value: 20000, basis: "" });
  });
  it("counts a rise in use against the total", () => {
    const r = [["500", "400"], ["100", "250"]].map(([b, a]) => toProgressRow(report({ initiativeTypes: ["energy"], impact: { energy: { baselineKwh: b, postKwh: a } } })));
    expect(summarizeRows(r).totals[0]).toMatchObject({ key: "energy", value: -50, reports: 2 });
  });
  it("leaves out words, zeros, unticked activities, and unclear species counts", () => {
    expect(results(["energy", "biodiversity"], { energy: { kwhReduced: "about half", baselineKwh: "0" }, biodiversity: { speciesPlanted: "356486" }, waste: { totalCollected: "5" } })).toEqual({});
  });
  it("does not count the same waste twice", () => {
    expect(results(["waste", "cleanup"], { waste: { totalCollected: "1,200" }, cleanup: { wasteCollected: "900" } }).collected?.value).toBe(1200);
  });
});

describe("totals", () => {
  it("counts schools once and separates measured from estimated", () => {
    const row = (basis: string, plants: string) => toProgressRow(report({ initiativeTypes: ["biodiversity"], impact: { continuing: "Yes", biodiversity: { basis, plantsPlanted: plants } } }));
    const s = summarizeRows([row("measured", "300"), row("estimated", "50")]);
    expect([s.schools, s.reports, s.people, s.continuing]).toEqual([1, 2, 20, 2]);
    expect(s.totals).toEqual([{ key: "plants", value: 350, reports: 2, measured: 300, estimated: 50 }]);
  });
  it("keeps empty years and months in the timeline", () => {
    const rows = ["2023-03-01", "2025-01-01"].map((d) => toProgressRow(report({ dateImplemented: new Date(d) })));
    expect(timeline(rows, null).map((p) => p.count)).toEqual([1, 0, 1]);
    expect(timeline(rows, "2023")).toHaveLength(12);
  });
});

describe("posts", () => {
  const embed = (l: string) => embedFor(new URL(l));
  it("embeds posts from known sites only", () => {
    expect(embed("https://www.instagram.com/p/AbC-1/?igsh=x")).toBe("https://www.instagram.com/p/AbC-1/embed/");
    expect(embed("https://www.tiktok.com/@a/video/123")).toBe("https://www.tiktok.com/embed/v2/123");
    expect(embed("https://youtu.be/abcdefg")).toBe("https://www.youtube-nocookie.com/embed/abcdefg");
    expect(embed("https://x.com/a/status/99?s=1")).toContain("id=99");
    expect(embed("https://evil.com/instagram.com/p/x")).toBeNull();
    expect(siteOf(new URL("https://notfacebook.com/x"))).toBe("notfacebook.com");
  });
  it("keeps only what Facebook needs", () => {
    const src = facebookEmbed(new URL("https://www.facebook.com/page/posts/pfbid1?rdid=t&share_url=x"))!;
    expect(new URL(src).searchParams.get("href")).toBe("https://www.facebook.com/page/posts/pfbid1");
    expect(facebookEmbed(new URL("https://www.facebook.com/login/?next=x"))).toBeNull();
    expect(facebookEmbed(new URL("https://evil.com/page/posts/1"))).toBeNull();
  });
  it("reads links out of free text and takes turns between reports", async () => {
    expect(linksIn("see https://a.com/1, javascript:alert(1)\nhttps://a.com/1").map(String)).toEqual(["https://a.com/1"]);
    const posts = await postsFrom([{ id: "a", postLinks: "https://a.com/1 https://a.com/2" }, { id: "b", postLinks: "https://b.com/1" }]);
    expect(posts.map((p) => p.url)).toEqual(["https://a.com/1", "https://b.com/1", "https://a.com/2"]);
  });
});
