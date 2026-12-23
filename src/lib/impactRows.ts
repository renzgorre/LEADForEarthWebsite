// How stored results are worded on the public report and in the admin area.
// Older reports have none of the units, basis or comparison month below, and
// keep the labels they were filed under.

const UNIT_LABELS: Record<string, string> = { sqm: "m²", ha: "hectares", L: "liters", m3: "m³" };
export const BASIS_LABELS: Record<string, string> = {
  measured: "Measured or counted",
  estimated: "Estimated",
  none: "Not measured",
};
export const CONTINUING_LABELS: Record<string, string> = { Yes: "Yes", NotYet: "Not decided yet", No: "No" };

const NEW_LABELS: Record<string, string> = {
  plantsPlanted: "Trees or plants planted",
  nativeSpecies: "Different native species",
};
const MONTHS: Record<string, "before" | "after"> = {
  baselineKwh: "before", baselineWater: "before", baselineKg: "before",
  postKwh: "after", postWater: "after", postKg: "after",
};

const text = (v: unknown) => (v === null || v === undefined || typeof v === "object" ? "" : String(v).trim());

export function monthLabels(data: Record<string, unknown>): { before: string; after: string } | null {
  if (data.comparedWith === "lastYear") return { before: "Same month last year", after: "This year" };
  if (data.comparedWith === "monthBefore") return { before: "Month before", after: "Month after" };
  return null;
}

export const waterUnit = (data: Record<string, unknown>) => UNIT_LABELS[text(data.waterUnit)] ?? "L / m³";

export function impactRows(data: Record<string, unknown>, labels: Record<string, string>): { key: string; label: string; value: string }[] {
  const months = monthLabels(data);
  const rows = Object.entries({ ...NEW_LABELS, ...labels }).map(([key, label]) => {
    let value = text(data[key]);
    const unit = UNIT_LABELS[text(data[key.endsWith("Water") ? "waterUnit" : `${key}Unit`])];
    if (value && unit) {
      value = `${value} ${unit}`;
      label = label.replace(/ \(sqm \/ hectares\)/, "");
    }
    if (months && MONTHS[key]) {
      const own = key.endsWith("Kwh") ? " (kWh)" : key.endsWith("Kg") ? " (kg)" : "";
      label = months[MONTHS[key]] + own;
    }
    return { key, label, value };
  });
  return [{ key: "basis", label: "Figures", value: BASIS_LABELS[text(data.basis)] ?? "" }, ...rows].filter((r) => r.value);
}

function fromImpact(impact: unknown, key: string, labels: Record<string, string>): string | null {
  if (!impact || typeof impact !== "object") return null;
  return labels[text((impact as Record<string, unknown>)[key])] ?? null;
}
export const continuingIn = (impact: unknown) => fromImpact(impact, "continuing", CONTINUING_LABELS);
export const otherBasisIn = (impact: unknown) => fromImpact(impact, "otherBasis", BASIS_LABELS);
