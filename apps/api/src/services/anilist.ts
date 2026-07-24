import { env } from "../config.js";
import { TtlCache } from "../lib/cache.js";
import type { AnimeSummary } from "../types/anime.js";

const cache = new TtlCache(5 * 60 * 1000);

const mediaFields = `
  id
  title {
    english
    romaji
  }
  coverImage {
    extraLarge
    large
  }
  genres
  averageScore
  episodes
  seasonYear
  format
`;

type AniListMedia = {
  id: number;
  title: {
    english: string | null;
    romaji: string | null;
  };
  coverImage: {
    extraLarge: string | null;
    large: string | null;
  } | null;
  genres: string[] | null;
  averageScore: number | null;
  episodes: number | null;
  seasonYear: number | null;
  format: string | null;
};

type AniListResponse = {
  data?: {
    Page?: {
      media?: AniListMedia[];
    };
  };
  errors?: Array<{ message: string }>;
};

function normalizeAnime(media: AniListMedia): AnimeSummary {
  return {
    id: media.id,
    title: media.title.english ?? media.title.romaji ?? "Untitled anime",
    coverImage:
      media.coverImage?.extraLarge ?? media.coverImage?.large ?? null,
    genres: media.genres ?? [],
    averageScore: media.averageScore,
    episodes: media.episodes,
    seasonYear: media.seasonYear,
    format: media.format,
  };
}

async function requestAniList(
  query: string,
  variables: Record<string, unknown>,
): Promise<AnimeSummary[]> {
  const response = await fetch(env.ANILIST_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`AniList request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as AniListResponse;

  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join(", "));
  }

  return (payload.data?.Page?.media ?? []).map(normalizeAnime);
}

export async function searchAnime(
  search: string,
  perPage = 12,
): Promise<AnimeSummary[]> {
  const cacheKey = `search:${search.toLowerCase()}:${perPage}`;
  const cached = cache.get<AnimeSummary[]>(cacheKey);

  if (cached) {
    return cached;
  }

  const query = `
    query SearchAnime($search: String!, $perPage: Int!) {
      Page(page: 1, perPage: $perPage) {
        media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
          ${mediaFields}
        }
      }
    }
  `;

  const results = await requestAniList(query, { search, perPage });
  cache.set(cacheKey, results);
  return results;
}

export async function getTrendingAnime(perPage = 40): Promise<AnimeSummary[]> {
  const cacheKey = `trending:${perPage}`;
  const cached = cache.get<AnimeSummary[]>(cacheKey);

  if (cached) {
    return cached;
  }

  const query = `
    query TrendingAnime($perPage: Int!) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
          ${mediaFields}
        }
      }
    }
  `;

  const results = await requestAniList(query, { perPage });
  cache.set(cacheKey, results);
  return results;
}
