import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cloudinaryConfig, destroyAsset } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { isUploadOwner } from "@/lib/uploadOwner";
import { UPLOAD_FOLDER } from "@/lib/uploads";

// Called when a submitter removes a file from the form before submitting, so
// abandoned uploads don't accumulate against the storage quota.
//
// A file can only be deleted by the account that uploaded it, and only until a
// report uses it. After that, removing it is up to the committee.
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { publicId, resourceType } = (await req.json()) as {
    publicId?: unknown;
    resourceType?: unknown;
  };

  if (typeof publicId !== "string" || !publicId.startsWith(`${UPLOAD_FOLDER}/`)) {
    return NextResponse.json({ error: "Invalid file reference." }, { status: 400 });
  }
  const type = resourceType === "raw" ? "raw" : "image";

  try {
    if (!isUploadOwner(publicId, type, session.user.email, cloudinaryConfig().apiSecret)) {
      return NextResponse.json({ error: "You can't delete that file." }, { status: 403 });
    }
    const inUse = await prisma.report.count({
      where: { documentationFiles: { array_contains: [{ publicId }] } },
    });
    if (inUse > 0) {
      return NextResponse.json({ error: "That file is part of a submitted report." }, { status: 409 });
    }

    const ok = await destroyAsset(publicId, type);
    return NextResponse.json({ success: ok });
  } catch (err) {
    console.error("Cloudinary delete failed:", err);
    // The file is dropped from the form either way; a leftover asset is not
    // worth blocking the submitter over.
    return NextResponse.json({ success: false });
  }
}
