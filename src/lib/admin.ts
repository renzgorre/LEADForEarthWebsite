import "server-only";

import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type Admin = { email: string; name: string | null };

type AdminCheck =
  | { state: "anonymous" }
  | { state: "forbidden" }
  | { state: "admin"; admin: Admin };

// Being signed in proves nothing here: report submitters use the same Google
// sign-in. Only a row in admin_users grants access. Cached per request so the
// layout and page share one lookup.
const checkAdmin = cache(async (): Promise<AdminCheck> => {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email) return { state: "anonymous" };

  const row = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (!row) return { state: "forbidden" };
  return { state: "admin", admin: { email, name: session?.user?.name ?? null } };
});

// For server actions, which report failures as a value. Every exported action
// is a public endpoint, so each one must call this itself.
export async function getAdmin(): Promise<Admin | null> {
  const result = await checkAdmin();
  return result.state === "admin" ? result.admin : null;
}

// For pages. Every admin page must call this before loading data: a layout
// check alone does not stop a page from being requested on its own.
export async function requireAdmin(): Promise<Admin> {
  const result = await checkAdmin();
  if (result.state === "anonymous") redirect("/admin/login");
  if (result.state === "forbidden") notFound();
  return result.admin;
}
