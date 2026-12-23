import { LEAD_SCHOOLS } from "@/data/schools";
import { canonicalSchoolName, countryForSchool } from "@/lib/schoolCountry";
import { slugify } from "@/lib/uploads";

const plain = (name: string) => slugify(name, "", 100);

// Two listed schools can differ only by punctuation, such as St. Anthony's in
// Malaysia and St Anthony's in Singapore. Those get their country added.
const listed = LEAD_SCHOOLS.map((s) => plain(s.name));
const shared = new Set(listed.filter((slug, i) => listed.indexOf(slug) !== i));

// The address of a school's page. Renamed schools share one page. Empty when
// the name has no Latin letters or digits, in which case there is no page.
export function schoolSlug(name: string): string {
  const school = canonicalSchoolName(name.trim());
  const slug = plain(school);
  const country = shared.has(slug) && countryForSchool(school);
  return country ? `${slug}-${slugify(country)}` : slug;
}
