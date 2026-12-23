import { unstable_cache } from "next/cache";

// Turns the links schools paste into posts that can be shown on a page.

export type Post = { reportId: string; url: string; site: string; embed: string | null };

const SITES: [RegExp, string][] = [
  [/(^|\.)(facebook\.com|fb\.watch|fb\.com)$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(x|twitter)\.com$/, "X"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
];

export function linksIn(text: string | null): URL[] {
  const found = (text ?? "").match(/https?:\/\/[^\s,<>"']+/gi) ?? [];
  return [...new Set(found)].flatMap((l) => (URL.canParse(l) ? [new URL(l)] : []));
}

export const siteOf = (url: URL) =>
  SITES.find(([host]) => host.test(url.hostname))?.[1] ?? url.hostname.replace(/^www\./, "");

// Facebook only embeds a post's own address, without the tracking extras.
export function facebookEmbed(url: URL): string | null {
  if (!/(^|\.)facebook\.com$/.test(url.hostname) || /^\/(share|login)\b/.test(url.pathname)) return null;
  const video = /^\/(reel|watch)\b|\/videos\//.test(url.pathname);
  if (!video && !/\/posts\/|^\/(permalink|story|photo)|\/photos\//.test(url.pathname)) return null;
  const post = new URL(url.pathname, "https://www.facebook.com");
  for (const k of ["story_fbid", "id", "fbid", "set", "v"]) if (url.searchParams.has(k)) post.searchParams.set(k, url.searchParams.get(k)!);
  const q = new URLSearchParams({ href: post.href, show_text: "true", width: "350", locale: "en_US" });
  return `https://www.facebook.com/plugins/${video ? "video" : "post"}.php?${q}`;
}

export function embedFor(url: URL): string | null {
  const id = (pattern: RegExp) => pattern.exec(url.pathname)?.[1];
  switch (siteOf(url)) {
    case "Facebook":
      return facebookEmbed(url);
    case "Instagram": {
      const m = /\/(p|reel|tv)\/([\w-]+)/.exec(url.pathname);
      return m && `https://www.instagram.com/${m[1]}/${m[2]}/embed/`;
    }
    case "TikTok": {
      const video = id(/\/(?:video|photo)\/(\d+)/);
      return video ? `https://www.tiktok.com/embed/v2/${video}` : null;
    }
    case "X": {
      const post = id(/\/status\/(\d+)/);
      return post ? `https://platform.twitter.com/embed/Tweet.html?id=${post}&dnt=true` : null;
    }
    case "YouTube": {
      const video = url.hostname === "youtu.be" ? id(/^\/([\w-]{6,})/) : (id(/\/(?:shorts|embed|live)\/([\w-]{6,})/) ?? url.searchParams.get("v"));
      return video && /^[\w-]+$/.test(video) ? `https://www.youtube-nocookie.com/embed/${video}` : null;
    }
    default:
      return null;
  }
}

// "Share" links hide the real address behind one redirect. Only Facebook is
// ever contacted, and only that first answer is read. Throwing keeps a failed
// attempt out of the cache, so it is tried again later.
const resolveShare = unstable_cache(
  async (href: string): Promise<string> => {
    const res = await fetch(href, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(6000) });
    const embed = facebookEmbed(new URL(res.headers.get("location") ?? "", href));
    if (!embed) throw new Error("not a post");
    return embed;
  },
  ["facebook-share"],
  { revalidate: 60 * 60 * 24 * 30 },
);

export async function postsFrom(reports: { id: string; postLinks: string | null }[], limit = 60): Promise<Post[]> {
  // One from each report in turn, so a school with many links doesn't crowd out the rest.
  const lists = reports.map((r) => linksIn(r.postLinks).map((url) => ({ reportId: r.id, url })));
  const mixed = Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => l[i] ?? [])).flat();
  const seen = new Set<string>();
  return Promise.all(
    mixed
      .filter(({ url }) => !seen.has(url.href) && seen.add(url.href))
      .slice(0, limit)
      .map(async ({ reportId, url }) => {
        const share = /(^|\.)facebook\.com$/.test(url.hostname) ? url.pathname.startsWith("/share") : url.hostname === "fb.watch";
        const embed = share
          ? await resolveShare(`https://${url.hostname}${url.pathname}`).catch(() => null)
          : embedFor(url);
        return { reportId, url: url.href, site: siteOf(url), embed };
      }),
  );
}
