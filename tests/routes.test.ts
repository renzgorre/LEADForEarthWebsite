import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, prisma, destroyAsset } = vi.hoisted(() => ({
  auth: vi.fn(),
  destroyAsset: vi.fn(),
  prisma: {
    inquiry: { count: vi.fn(), create: vi.fn() },
    report: { count: vi.fn(), findUnique: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
    reflection: { upsert: vi.fn() },
    $transaction: vi.fn(),
  },
}));
vi.mock("@/lib/auth", () => ({ auth }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/cloudinary", async (original) => ({
  ...(await original<typeof import("@/lib/cloudinary")>()),
  cloudinaryConfig: () => ({ cloudName: "c", apiKey: "k", apiSecret: "s" }),
  destroyAsset,
}));

import { POST as contact } from "@/app/api/contact/route";
import { POST as reflect } from "@/app/api/report/[id]/reflect/route";
import { POST as sign } from "@/app/api/upload/sign/route";
import { POST as remove } from "@/app/api/upload/delete/route";

const post = (body: unknown, ip = "1.1.1.1", url = "http://localhost/x") =>
  new NextRequest(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "x-forwarded-for": ip },
  });

beforeEach(() => vi.resetAllMocks());

describe("contact", () => {
  const valid = { firstName: "A", lastName: "B", email: "A@b.co", subject: "Hi\nthere", message: "Hello" };
  beforeEach(() => prisma.inquiry.count.mockResolvedValue(0));

  it("saves a valid message", async () => {
    expect((await contact(post(valid))).status).toBe(200);
    expect(prisma.inquiry.create).toHaveBeenCalledWith({
      data: { ...valid, email: "a@b.co", subject: "Hi there" },
    });
  });

  it.each([
    ["overlong message", { ...valid, message: "x".repeat(5001) }],
    ["bad email", { ...valid, email: "nope" }],
    ["non-string field", { ...valid, subject: { a: 1 } }],
    ["null body", null],
  ])("rejects %s", async (_label, body) => {
    expect((await contact(post(body))).status).toBe(400);
    expect(prisma.inquiry.create).not.toHaveBeenCalled();
  });

  it("silently drops honeypot hits", async () => {
    expect((await contact(post({ ...valid, website: "spam" }))).status).toBe(200);
    expect(prisma.inquiry.create).not.toHaveBeenCalled();
  });

  it("limits by email and by address", async () => {
    prisma.inquiry.count.mockResolvedValue(5);
    expect((await contact(post(valid, "2.2.2.2"))).status).toBe(429);

    prisma.inquiry.count.mockResolvedValue(0);
    const statuses: number[] = [];
    for (let i = 0; i < 21; i++) statuses.push((await contact(post(valid, "3.3.3.3"))).status);
    expect(statuses.slice(0, 20).every((s) => s === 200)).toBe(true);
    expect(statuses[20]).toBe(429);
  });
});

describe("upload ownership", () => {
  const as = (email: string) => auth.mockResolvedValue({ user: { email } });

  it.each([
    ["photo 1.jpg", "image"],
    ["report.pdf", "raw"],
  ])("only the uploader can delete %s, and only while unused", async (filename, resourceType) => {
    as("Owner@example.com");
    const signed = await (await sign(post({ filename, bytes: 10, schoolName: "X" }))).json();
    expect(signed.resourceType).toBe(resourceType);
    const body = { publicId: `${signed.folder}/${signed.publicId}`, resourceType };
    prisma.report.count.mockResolvedValue(0);
    destroyAsset.mockResolvedValue(true);

    as("other@example.com");
    expect((await remove(post(body))).status).toBe(403);
    expect(destroyAsset).not.toHaveBeenCalled();

    as("owner@example.com");
    expect(await (await remove(post(body))).json()).toEqual({ success: true });

    prisma.report.count.mockResolvedValue(1);
    expect((await remove(post(body))).status).toBe(409);
    expect(destroyAsset).toHaveBeenCalledTimes(1);
  });
});

describe("reflection", () => {
  const params = Promise.resolve({ id: "r1" });
  beforeEach(() => prisma.report.findUnique.mockResolvedValue({ id: "r1", editToken: "good" }));

  it("rejects a wrong token", async () => {
    const res = await reflect(post({}, "", "http://localhost/x?token=nope"), { params });
    expect(res.status).toBe(403);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("sends an approved report back for review", async () => {
    const res = await reflect(post({}, "", "http://localhost/x?token=good"), { params });
    expect(res.status).toBe(200);
    expect(prisma.report.updateMany).toHaveBeenCalledWith({
      where: { id: "r1", status: "approved" },
      data: { status: "pending" },
    });
  });
});
