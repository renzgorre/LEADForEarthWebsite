import ProgressView from "@/components/ProgressView";
import { requireAdmin } from "@/lib/admin";
import { loadProgress } from "@/lib/progressData";

export const dynamic = "force-dynamic";

export default async function AdminProgressPage() {
  await requireAdmin();
  const { rows, posts, waiting } = await loadProgress({ everything: true });
  return (
    <div>
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>Progress</h1>
      <p className="mt-3 text-[17px] leading-relaxed max-w-2xl" style={{ color: "var(--text-body)" }}>
        All {rows.length} reports, including {waiting} not approved yet. The public Progress page only counts approved ones.
      </p>
      {rows.length > 0 && <ProgressView rows={rows} posts={posts} admin />}
    </div>
  );
}
