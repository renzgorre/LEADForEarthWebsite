// Contact form limits, shared by the form and the API.
export const CONTACT_LIMITS = {
  firstName: 100,
  lastName: 100,
  email: 254,
  subject: 200,
  message: 5000,
} as const;

type Field = keyof typeof CONTACT_LIMITS;
export type ContactInput = Record<Field, string>;

const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

export function parseContact(body: unknown): { data: ContactInput } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Invalid request." };
  const input = body as Record<string, unknown>;
  const data = {} as ContactInput;

  for (const field of Object.keys(CONTACT_LIMITS) as Field[]) {
    const raw = input[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) return { error: "All fields are required." };
    if (value.length > CONTACT_LIMITS[field]) {
      return { error: `Please keep the ${field === "message" ? "message" : "details"} shorter.` };
    }
    data[field] = value;
  }

  if (!EMAIL_RE.test(data.email)) return { error: "Please enter a valid email address." };
  data.email = data.email.toLowerCase();
  // The subject is reused as an email subject, so it must stay on one line.
  data.subject = data.subject.replace(/\s+/g, " ");
  return { data };
}
