import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, prisma } = vi.hoisted(() => ({
  auth: vi.fn(),
  prisma: {
    adminUser: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      upsert: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    report: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
    },
    inquiry: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), groupBy: vi.fn() },
  },
}));
vi.mock("@/lib/auth", () => ({ auth, signIn: vi.fn(), signOut: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
  notFound: () => {
    throw new Error("notFound");
  },
}));

import { addAdmin, removeAdmin } from "@/app/admin/admins/actions";
import { archiveInquiry, sendReply } from "@/app/admin/inquiries/actions";
import { deleteReport, updateReport, updateStatus } from "@/app/admin/[id]/actions";
import AdminHome from "@/app/admin/page";
import AdminsPage from "@/app/admin/admins/page";
import InquiriesPage from "@/app/admin/inquiries/page";
import InquiryPage from "@/app/admin/inquiries/[id]/page";
import ReportPage from "@/app/admin/[id]/page";
import EditPage from "@/app/admin/[id]/edit/page";

const edit = {
  schoolName: "De La Salle University – Manila",
  projectTitle: "Title",
  description: "",
  dateImplemented: "",
  projectDuration: "",
  targetParticipants: "",
  projectLead: "",
  students: "",
  faculty: "",
  staffAdmin: "",
  totalParticipants: "",
  submitterName: "",
  submitterRole: "",
};

function adminForm() {
  const form = new FormData();
  form.set("email", "New@Example.com");
  return form;
}

const actions = {
  addAdmin: () => addAdmin(adminForm()),
  removeAdmin: () => removeAdmin("x"),
  archiveInquiry: () => archiveInquiry("x"),
  sendReply: () => sendReply("x", "hello"),
  updateStatus: () => updateStatus("x", "approved"),
  deleteReport: () => deleteReport("x"),
  updateReport: () => updateReport("x", edit),
};
const params = Promise.resolve({ id: "x" });
const pages = {
  AdminHome: () => AdminHome({ searchParams: Promise.resolve({}) }),
  AdminsPage: () => AdminsPage(),
  InquiriesPage: () => InquiriesPage(),
  InquiryPage: () => InquiryPage({ params }),
  ReportPage: () => ReportPage({ params }),
  EditPage: () => EditPage({ params }),
};

// Every database call other than the allowlist lookup itself.
function otherCalls() {
  return Object.entries(prisma).flatMap(([model, methods]) =>
    Object.entries(methods)
      .filter(([method, fn]) => !(model === "adminUser" && method === "findUnique") && fn.mock.calls.length)
      .map(([method]) => `${model}.${method}`)
  );
}

beforeEach(() => vi.resetAllMocks());

describe.each([
  ["anonymous", null, "redirect /admin/login"],
  ["signed in but not an admin", { user: { email: "submitter@example.com" } }, "notFound"],
])("%s", (_label, session, pageError) => {
  beforeEach(() => {
    auth.mockResolvedValue(session);
    prisma.adminUser.findUnique.mockResolvedValue(null);
  });

  it.each(Object.entries(actions))("%s is refused", async (_name, run) => {
    expect(await run()).toEqual({ error: "Unauthorized" });
    expect(otherCalls()).toEqual([]);
  });

  it.each(Object.entries(pages))("%s loads nothing", async (_name, run) => {
    await expect(run()).rejects.toThrow(pageError);
    expect(otherCalls()).toEqual([]);
  });
});

describe("admin", () => {
  beforeEach(() => {
    auth.mockResolvedValue({ user: { email: "Boss@Example.com", name: "Boss" } });
    prisma.adminUser.findUnique.mockResolvedValue({ id: "1", email: "boss@example.com" });
  });

  it("can add an admin", async () => {
    expect(await addAdmin(adminForm())).toEqual({ ok: true });
    expect(prisma.adminUser.upsert.mock.calls[0][0].where).toEqual({ email: "new@example.com" });
  });

  it("can't remove themselves", async () => {
    expect((await removeAdmin("1")).error).toMatch(/your own/);
    expect(prisma.adminUser.delete).not.toHaveBeenCalled();
  });

  it("updates the sector only when the school changes", async () => {
    prisma.report.findUnique.mockResolvedValue({ schoolName: "Typo" });
    expect(await updateReport("x", edit)).toEqual({ ok: true });
    expect(prisma.report.update.mock.calls[0][0].data).toHaveProperty("country");

    prisma.report.findUnique.mockResolvedValue({ schoolName: edit.schoolName });
    await updateReport("x", edit);
    expect(prisma.report.update.mock.calls[1][0].data).not.toHaveProperty("country");
  });
});
