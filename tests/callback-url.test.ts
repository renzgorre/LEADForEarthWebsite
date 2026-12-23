import { expect, it } from "vitest";
import { safeAdminCallback } from "@/lib/callbackUrl";

it.each(["/admin", "/admin/inquiries", "/admin/abc?x=1"])("keeps %s", (url) => {
  expect(safeAdminCallback(url)).toBe(url);
});

it.each([
  "https://evil.example/admin",
  "//evil.example/admin",
  "/\\evil.example/admin",
  "/admin/../report",
  "/administrator",
  "/admin/login",
  "javascript:alert(1)",
  undefined,
  ["/admin/inquiries"],
])("falls back for %s", (url) => {
  expect(safeAdminCallback(url)).toBe("/admin");
});
