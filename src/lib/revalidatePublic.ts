import { revalidatePath } from "next/cache";

// Public pages are cached. Call this after anything that changes whether or how
// a report appears, so approvals show up and removals disappear straight away.
export function revalidatePublicReport(id: string): void {
  revalidatePath("/community");
  revalidatePath("/progress");
  revalidatePath(`/reports/${id}`);
  revalidatePath("/schools/[slug]", "page");
  revalidatePath("/sitemap.xml");
}
