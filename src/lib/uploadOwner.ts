// Server-only: ties an upload to the account that made it.
//
// The public id ends in a keyed hash of the uploader's email. Public ids are
// visible in every published file URL, so knowing one must not be enough to
// delete the file. No database row is needed, and saved drafts keep working.
import { createHmac, timingSafeEqual } from "crypto";
import type { ResourceType } from "./uploads";

const TAG_LENGTH = 24;

function ownerTag(stem: string, email: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`upload-owner\n${email.toLowerCase()}\n${stem}`)
    .digest("hex")
    .slice(0, TAG_LENGTH);
}

// Raw assets carry their extension in the public id; images do not.
function splitExt(name: string, resourceType: ResourceType): [string, string] {
  const dot = resourceType === "raw" ? name.lastIndexOf(".") : -1;
  return dot === -1 ? [name, ""] : [name.slice(0, dot), name.slice(dot)];
}

export function addOwnerTag(
  name: string,
  resourceType: ResourceType,
  email: string,
  secret: string
): string {
  const [stem, ext] = splitExt(name, resourceType);
  return `${stem}-${ownerTag(stem, email, secret)}${ext}`;
}

export function isUploadOwner(
  publicId: string,
  resourceType: ResourceType,
  email: string,
  secret: string
): boolean {
  const name = publicId.slice(publicId.lastIndexOf("/") + 1);
  const [tagged] = splitExt(name, resourceType);
  const cut = tagged.length - TAG_LENGTH - 1;
  if (cut <= 0 || tagged[cut] !== "-") return false;
  const given = Buffer.from(tagged.slice(cut + 1));
  const expected = Buffer.from(ownerTag(tagged.slice(0, cut), email, secret));
  return given.length === expected.length && timingSafeEqual(given, expected);
}
