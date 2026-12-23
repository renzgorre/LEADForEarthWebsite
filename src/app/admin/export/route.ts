import { NextRequest, NextResponse } from "next/server";
import { EXAMPLE_EMAIL } from "@/data/example";
import { getAdmin } from "@/lib/admin";
import { readFilters, whereFor } from "@/lib/adminReports";
import { prisma } from "@/lib/prisma";
import { CSV_FIELDS, reportsCsv } from "@/lib/reportCsv";

export async function GET(req: NextRequest) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const filters = readFilters(Object.fromEntries(req.nextUrl.searchParams));
  const reports = await prisma.report.findMany({
    where: { AND: [whereFor(filters), { submitterEmail: { not: EXAMPLE_EMAIL } }] },
    select: { ...CSV_FIELDS, reflection: { select: { continuing: true } } },
    orderBy: { createdAt: "desc" },
  });
  return new NextResponse(reportsCsv(reports), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leadforearth-reports-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
