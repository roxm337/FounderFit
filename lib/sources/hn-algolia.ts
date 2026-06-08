import { normalizeText, normalizeUrl } from "@/lib/normalize";

const HN_ALGOLIA_URL = "https://hn.algolia.com/api/v1/search_by_date";
const HN_QUERIES = [
  "Ask HN startup idea",
  "SaaS idea",
  "manual workflow",
  "looking for a tool",
  "pain point",
] as const;

type HnHit = {
  objectID: string;
  title?: string | null;
  story_title?: string | null;
  url?: string | null;
  story_url?: string | null;
  story_text?: string | null;
  comment_text?: string | null;
  author?: string | null;
  created_at?: string | null;
  points?: number | null;
  num_comments?: number | null;
};

type HnResponse = {
  hits?: HnHit[];
};

export type ImportedCandidate = {
  externalId: string;
  sourceUrl: string;
  title: string;
  rawText: string;
  summary?: string;
  author?: string;
  publishedAt?: Date;
  metadata: Record<string, string | number | boolean | null>;
};

function sourceUrlForHit(hit: HnHit): string {
  return `https://news.ycombinator.com/item?id=${hit.objectID}`;
}

export function mapHnHit(hit: HnHit): ImportedCandidate | null {
  const title = normalizeText(hit.title ?? hit.story_title ?? "");
  const rawText = normalizeText(hit.story_text ?? hit.comment_text ?? title);

  if (!hit.objectID || !title || !rawText) {
    return null;
  }

  const externalUrl = hit.url ?? hit.story_url;

  return {
    externalId: hit.objectID,
    sourceUrl: normalizeUrl(externalUrl || sourceUrlForHit(hit)),
    title,
    rawText,
    ...(rawText === title ? {} : { summary: rawText.slice(0, 320) }),
    ...(hit.author ? { author: hit.author } : {}),
    ...(hit.created_at ? { publishedAt: new Date(hit.created_at) } : {}),
    metadata: {
      hackerNewsUrl: sourceUrlForHit(hit),
      points: hit.points ?? 0,
      comments: hit.num_comments ?? 0,
    },
  };
}

export async function fetchHnCandidates(
  limit: number,
  fetcher: typeof fetch = fetch,
): Promise<ImportedCandidate[]> {
  const perQuery = Math.max(5, Math.ceil(limit / HN_QUERIES.length));
  const results = await Promise.all(
    HN_QUERIES.map(async (query) => {
      const url = new URL(HN_ALGOLIA_URL);
      url.searchParams.set("query", query);
      url.searchParams.set("tags", "story");
      url.searchParams.set("hitsPerPage", String(perQuery));

      const response = await fetcher(url, {
        signal: AbortSignal.timeout(10_000),
        headers: {
          Accept: "application/json",
          "User-Agent": "FounderFitIdeas/1.0",
        },
      });

      if (!response.ok) {
        throw new Error(`Hacker News returned HTTP ${response.status}.`);
      }

      const payload = (await response.json()) as HnResponse;
      return (payload.hits ?? [])
        .map(mapHnHit)
        .filter((item): item is ImportedCandidate => item !== null);
    }),
  );

  const unique = new Map<string, ImportedCandidate>();
  for (const candidate of results.flat()) {
    unique.set(candidate.externalId, candidate);
  }

  return [...unique.values()].slice(0, limit);
}
