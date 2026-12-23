// Outbound mail.
//
// Fail-soft by design: a report submission must never fail because SMTP is
// down or unconfigured. Every function here returns a boolean and logs rather
// than throwing, so callers can carry on regardless.
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
  html: string;
  headers?: Record<string, string>;
}): Promise<boolean> {
  if (!mailConfigured()) {
    // Local dev usually has no SMTP credentials; say so once, plainly.
    console.warn("[mail] SMTP_USER/SMTP_PASS not set; skipping send to", opts.to);
    return false;
  }
  try {
    await transporter.sendMail({
      from: `"LEADForEarth" <${process.env.SMTP_USER}>`,
      replyTo: process.env.SMTP_USER,
      ...opts,
    });
    return true;
  } catch (err) {
    console.error("[mail] send failed:", err);
    return false;
  }
}

const BRAND = "#1b5e20";

/**
 * Confirmation sent when a report is filed. Carries the reflection link, which
 * is the only copy of the edit token the submitter ever receives, so this mail
 * is what makes "add your reflection later" possible at all.
 */
export async function sendReportConfirmation(opts: {
  to: string;
  submitterName: string;
  schoolName: string;
  projectTitle: string;
  reflectUrl: string;
  reportUrl: string;
}): Promise<boolean> {
  const { to, submitterName, schoolName, projectTitle, reflectUrl, reportUrl } = opts;
  const greeting = submitterName.trim() ? `Hi ${submitterName.trim()},` : "Hi,";

  const text = [
    greeting,
    "",
    `We've received your #LEADforEarth report for "${projectTitle}" from ${schoolName}.`,
    "",
    "One optional step left: the reflection. It covers climate literacy, participant feedback,",
    "the Lasallian reflection, and lessons learned. It's the part the committee reads most",
    "closely, and you can fill it in whenever you have time.",
    "",
    `Add your reflection: ${reflectUrl}`,
    "",
    "Keep this link. It's the only way back into your reflection, and it doesn't expire.",
    "",
    `Once the committee approves your report, it will be public here: ${reportUrl}`,
    "",
    "Thank you for taking part.",
    "The LEADForEarth Committee",
  ].join("\n");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#2d2d2d;line-height:1.6">
      <p>${escapeHtml(greeting)}</p>
      <p>
        We've received your #LEADforEarth report for
        <strong>${escapeHtml(projectTitle)}</strong> from ${escapeHtml(schoolName)}.
      </p>
      <p>
        One optional step left: the <strong>reflection</strong>. It covers climate literacy,
        participant feedback, the Lasallian reflection, and lessons learned. It's the part the
        committee reads most closely, and you can fill it in whenever you have time.
      </p>
      <p style="margin:28px 0">
        <a href="${reflectUrl}"
           style="background:${BRAND};color:#fff;text-decoration:none;padding:13px 26px;border-radius:999px;font-weight:bold;display:inline-block">
          Add your reflection
        </a>
      </p>
      <p style="font-size:13px;color:#666">
        Keep this email. That link is the only way back into your reflection, and it doesn't expire.
      </p>
      <hr style="border:none;border-top:1px solid #e5e5e5;margin:24px 0" />
      <p style="font-size:13px">
        Once the committee approves your report, it will be public
        <a href="${reportUrl}" style="color:${BRAND}">on this page</a>.
      </p>
      <p style="font-size:13px;color:#666">
        Thank you for taking part.<br />The LEADForEarth Committee
      </p>
    </div>
  `;

  return sendMail({
    to,
    subject: `Your #LEADforEarth report: ${projectTitle}`,
    text,
    html,
  });
}

const greet = (name: string) => (name.trim() ? `Hi ${name.trim()},` : "Hi,");
const page = (inner: string) =>
  `<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#2d2d2d;line-height:1.6">${inner}</div>`;
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

/** Sent when the committee asks a school to change something in its report. */
export async function sendChangesRequested(opts: {
  to: string;
  submitterName: string;
  projectTitle: string;
  note: string;
}): Promise<boolean> {
  const { to, submitterName, projectTitle, note } = opts;
  const how = "Reply to this email with your corrections and we'll update the report for you. There's no need to submit it again.";
  return sendMail({
    to,
    subject: oneLine(`Changes needed: ${projectTitle}`),
    text: [
      greet(submitterName), "",
      `Thank you for your #LEADforEarth report, "${projectTitle}". Before we can publish it, we need a few changes:`, "",
      note, "", how, "", "The LEADForEarth Committee",
    ].join("\n"),
    html: page(`
      <p>${escapeHtml(greet(submitterName))}</p>
      <p>Thank you for your #LEADforEarth report, <strong>${escapeHtml(projectTitle)}</strong>. Before we can publish it, we need a few changes:</p>
      <p style="white-space:pre-wrap;background:#f3f7f3;border-radius:12px;padding:16px 20px">${escapeHtml(note)}</p>
      <p>${how}</p>
      <p>The LEADForEarth Committee</p>`),
  });
}

/** One monthly email covering everything a person might still want to send in. */
export async function sendReminder(opts: {
  to: string;
  name: string;
  schools: string[];
  reflections: { title: string; url: string }[];
  reportUrl: string;
  stopUrl: string;
  oneClickUrl: string;
}): Promise<boolean> {
  const { to, name, schools, reflections, reportUrl, stopUrl, oneClickUrl } = opts;
  const text = [greet(name), ""];
  const html = [`<p>${escapeHtml(greet(name))}</p>`];
  if (schools.length) {
    const list = schools.join(" or ");
    text.push(`We haven't had a #LEADforEarth report from ${list} yet this month. If your school did something for the environment, we'd love to hear about it.`, "", `Submit a report: ${reportUrl}`, "");
    html.push(
      `<p>We haven't had a #LEADforEarth report from ${escapeHtml(list)} yet this month. If your school did something for the environment, we'd love to hear about it.</p>`,
      `<p style="margin:24px 0"><a href="${reportUrl}" style="background:${BRAND};color:#fff;text-decoration:none;padding:13px 26px;border-radius:999px;font-weight:bold;display:inline-block">Submit a report</a></p>`,
    );
  }
  if (reflections.length) {
    text.push("You can still add a reflection to:", ...reflections.map((r) => `- ${r.title}: ${r.url}`), "");
    html.push(
      "<p>You can still add a reflection to:</p>",
      `<ul>${reflections.map((r) => `<li><a href="${r.url}" style="color:${BRAND}">${escapeHtml(r.title)}</a></li>`).join("")}</ul>`,
    );
  }
  text.push("Thank you,", "The LEADForEarth Committee", "", `Stop these reminders: ${stopUrl}`);
  html.push(
    "<p>Thank you,<br />The LEADForEarth Committee</p>",
    `<p style="font-size:13px;color:#666"><a href="${stopUrl}" style="color:#666">Stop these reminders</a></p>`,
  );
  return sendMail({
    to,
    subject: schools.length ? "Your #LEADforEarth report for this month" : "Add your #LEADforEarth reflection",
    text: text.join("\n"),
    html: page(html.join("")),
    headers: { "List-Unsubscribe": `<${oneClickUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  });
}
