import { describe, expect, it } from "vitest";
import { LEAD_SCHOOLS } from "@/data/schools";
import { impactRows } from "@/lib/impactRows";
import { INITIAL, forSending, parseDraft, pickDraft, problemsIn, readForm, reducer, summarize, type Draft, type Report } from "@/components/report/formState";

const set = (form: Report, path: string, value: unknown) => reducer(form, { type: "SET", path, value });
const setAll = (form: Report, answers: Record<string, unknown>) => Object.entries(answers).reduce((f, [k, v]) => set(f, k, v), form);
const draft = (over: Partial<Draft>): Draft => ({ form: INITIAL, step: 0, visited: [], savedAt: 1, owner: null, ...over });

describe("worked-out answers", () => {
  it("adds up participants until the person types their own total", () => {
    let f = set(set(INITIAL, "participation.students", "120"), "participation.faculty", "8");
    expect(f.participation.total).toBe("128");
    f = set(f, "participation.total", "150");
    f = set(f, "participation.staffAdmin", "4");
    expect(f.participation.total).toBe("150");
  });

  it("works out savings, but not when use went up", () => {
    let f = setAll(INITIAL, { "impact.energy.comparedWith": "lastYear", "impact.energy.baselineKwh": "500", "impact.energy.postKwh": "420.5" });
    expect(f.impact.energy.kwhReduced).toBe("79.5");
    f = set(f, "impact.energy.postKwh", "600");
    expect(f.impact.energy.kwhReduced).toBe("");
    const waste = set(INITIAL, "impact.waste.comparedWith", "monthBefore");
    f = setAll(waste, { "impact.waste.baselineKg": "300", "impact.waste.postKg": "200" });
    expect(f.impact.waste.reductionPct).toBe("33.3");
    expect(setAll(waste, { "impact.waste.baselineKg": "0", "impact.waste.postKg": "0" }).impact.waste.reductionPct).toBe("");
  });
});

describe("currency", () => {
  const schoolIn = (country: string) => LEAD_SCHOOLS.find((x) => x.country === country)!.name;
  it("follows the school, even while its name is being retyped", () => {
    let f = set(INITIAL, "overview.schoolName", schoolIn("Philippines"));
    expect(f.currency).toBe("PHP");
    f = set(f, "overview.schoolName", "La");
    f = set(f, "overview.schoolName", schoolIn("Japan"));
    expect(f.currency).toBe("JPY");
  });
  it("keeps a currency the person chose", () => {
    let f = set(INITIAL, "overview.schoolName", schoolIn("Philippines"));
    f = set(f, "currency", "SGD");
    expect(set(f, "overview.schoolName", schoolIn("Japan")).currency).toBe("SGD");
  });
});

describe("required answers", () => {
  it("asks for who, what, when and how many", () => {
    expect(problemsIn(INITIAL).map((p) => p.path)).toEqual([
      "overview.schoolName",
      "submitter.name",
      "submitter.role",
      "overview.projectTitle",
      "overview.initiativeTypes",
      "overview.dateImplemented",
      "participation.total",
    ]);
  });

  it("rejects a school that is not on the list and a description that is too long", () => {
    let f = set(INITIAL, "overview.schoolName", "Hogwarts");
    f = set(f, "overview.description", "word ".repeat(251));
    const paths = problemsIn(f).map((p) => p.path);
    expect(paths.filter((p) => p === "overview.schoolName")).toHaveLength(1);
    expect(paths).toContain("overview.description");
    expect(problemsIn(set(f, "overview.schoolName", LEAD_SCHOOLS[0].name)).map((p) => p.path)).not.toContain("overview.schoolName");
  });
});

describe("results", () => {
  const paths = (f: Report) => problemsIn(f).filter((p) => p.step === 3).map((p) => p.path);
  it("needs one main result, or a plain 'we didn't measure'", () => {
    let f = set(INITIAL, "overview.initiativeTypes.biodiversity", true);
    expect(paths(f)).toEqual(["impact.biodiversity.basis"]);
    expect(paths(set(f, "impact.biodiversity.basis", "none"))).toEqual([]);
    f = set(f, "impact.biodiversity.basis", "estimated");
    expect(paths(f)).toEqual(["impact.biodiversity.plantsPlanted"]);
    expect(paths(set(f, "impact.biodiversity.plantsPlanted", "300"))).toEqual([]);
    f = set(f, "impact.biodiversity.areaRehabilitated", "2");
    expect(paths(f)).toEqual(["impact.biodiversity.areaRehabilitatedUnit"]);
  });
  it("accepts two months even when use went up", () => {
    const f = setAll(INITIAL, { "overview.initiativeTypes.energy": true, "impact.energy.basis": "measured", "impact.energy.comparedWith": "lastYear", "impact.energy.baselineKwh": "100", "impact.energy.postKwh": "140" });
    expect(f.impact.energy.kwhReduced).toBe("");
    expect(paths(f)).toEqual([]);
  });
  it("converts water and area to one unit", () => {
    const f = setAll(INITIAL, {
      "overview.initiativeTypes.water": true, "impact.water.basis": "measured", "impact.water.comparedWith": "lastYear",
      "impact.water.baselineWater": "12.5", "impact.water.postWater": "10", "impact.water.waterUnit": "m3",
      "overview.initiativeTypes.cleanup": true, "impact.cleanup.basis": "none", "impact.cleanup.wasteCollected": "9",
      "impact.cleanup.areaCleaned": "1.5", "impact.cleanup.areaCleanedUnit": "ha",
    });
    const sent = forSending(f).impact;
    expect(sent.water.litersSaved).toBe("2500");
    expect(sent.cleanup.areaCleanedSqm).toBe("15000");
    expect(sent.cleanup.wasteCollected).toBe("");
    // The server reads what the form sends and must reach the same result.
    expect(forSending(readForm(JSON.parse(JSON.stringify(forSending(f)))))).toEqual(forSending(f));
  });
  it("ignores unknown or malformed data", () => {
    const f = readForm({ overview: "x", impact: { energy: { evil: 1, postKwh: { a: 1 } }, water: null }, effectiveness: [null], extra: 1 });
    expect(f).toEqual(INITIAL);
    expect(readForm(null)).toEqual(INITIAL);
  });
  it("opens the free-text answers of older drafts", () => {
    const { water, cleanup, energy } = readForm({ impact: { water: { baselineWater: "1,200 liters", postWater: "lots" }, cleanup: { areaCleaned: "2 ha" }, energy: { baselineKwh: "5" } } }).impact;
    expect([water.baselineWater, water.postWater, water.waterUnit]).toEqual(["1200", "", "L"]);
    expect([cleanup.areaCleaned, cleanup.areaCleanedUnit, energy.comparedWith]).toEqual(["2", "ha", "monthBefore"]);
  });
  it("keeps the old wording on old reports and the right months on new ones", () => {
    const labels = { baselineKwh: "Baseline (1 month before, kWh)", areaCleaned: "Area Cleaned (sqm / hectares)" };
    expect(impactRows({ baselineKwh: "5", areaCleaned: "2 ha" }, labels).map((r) => `${r.label}: ${r.value}`)).toEqual(["Baseline (1 month before, kWh): 5", "Area Cleaned (sqm / hectares): 2 ha"]);
    expect(impactRows({ basis: "estimated", comparedWith: "lastYear", baselineKwh: "5", areaCleaned: "2", areaCleanedUnit: "ha" }, labels).map((r) => `${r.label}: ${r.value}`)).toEqual(["Figures: Estimated", "Same month last year (kWh): 5", "Area Cleaned: 2 hectares"]);
  });
});

describe("what gets sent", () => {
  it("leaves out answers for an activity that was unticked", () => {
    let f = setAll(INITIAL, { "overview.initiativeTypes.energy": true, "impact.energy.basis": "measured", "impact.energy.comparedWith": "lastYear", "impact.energy.baselineKwh": "500" });
    expect(forSending(f).impact.energy.baselineKwh).toBe("500");
    f = set(f, "overview.initiativeTypes.energy", false);
    expect(forSending(f).impact.energy.baselineKwh).toBe("");
    expect(f.impact.energy.baselineKwh).toBe("500");
    expect(summarize(f)[3]).toEqual([]);
  });

  it("keeps the stored shape", () => {
    expect(Object.keys(forSending(INITIAL))).toEqual(Object.keys(INITIAL));
    expect(Object.keys(INITIAL.impact.cleanup).sort()).toEqual(
      ["areaCleaned", "areaCleanedUnit", "areaOther", "areas", "bagsFilled", "basis", "partnerOrgs", "volunteers", "wasteCollected"],
    );
  });
});

describe("drafts", () => {
  it("keeps newer work done before signing in", () => {
    const local = draft({ savedAt: 20 });
    const account = draft({ savedAt: 10, owner: "a@x" });
    expect(pickDraft(local, account, "a@x")).toBe(local);
    expect(pickDraft(draft({ savedAt: 5 }), account, "a@x")).toBe(account);
  });

  it("ignores a draft another account left on this device", () => {
    const theirs = draft({ savedAt: 99, owner: "b@x" });
    expect(pickDraft(theirs, null, "a@x")).toBeNull();
    expect(pickDraft(theirs, null, null)).toBeNull();
  });

  it("opens drafts saved by the previous version of the form", () => {
    const d = parseDraft({ form: { submitter: { name: "Ana", phone: "+63" }, overview: { projectTitle: "Old" }, documentationFiles: [] }, step: 5 });
    expect(d?.form.submitter).toEqual({ name: "Ana", role: "", email: "" });
    expect(d?.form.overview.projectTitle).toBe("Old");
    expect(d?.form.overview.sdgGoals.sdg1).toBe(false);
    expect(d?.savedAt).toBe(0);
    expect(parseDraft({ nope: 1 })).toBeNull();
  });
});
