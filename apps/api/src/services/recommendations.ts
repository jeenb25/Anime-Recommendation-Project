import type { Anime, Rating } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type {
  AnimeSummary,
  Recommendation,
  TasteGenre,
} from "../types/anime.js";
import { getTrendingAnime } from "./anilist.js";

type RatingWithAnime = Rating & { anime: Anime };

export function buildTasteProfile(
  ratings: RatingWithAnime[],
): TasteGenre[] {
  const weights = new Map<string, number>();

  for (const rating of ratings) {
    const preferenceWeight = Math.max(rating.score - 5, 0);

    if (preferenceWeight === 0) {
      continue;
    }

    for (const genre of rating.anime.genres) {
      weights.set(genre, (weights.get(genre) ?? 0) + preferenceWeight);
    }
  }

  const totalWeight = [...weights.values()].reduce(
    (sum, weight) => sum + weight,
    0,
  );

  return [...weights.entries()]
    .map(([genre, weight]) => ({
      genre,
      weight,
      percentage:
        totalWeight === 0 ? 0 : Math.round((weight / totalWeight) * 100),
    }))
    .sort((left, right) => right.weight - left.weight);
}

function candidateScore(
  anime: AnimeSummary,
  profile: TasteGenre[],
): { score: number; reason: string } {
  const profileByGenre = new Map(
    profile.map((item) => [item.genre, item.percentage / 100]),
  );

  const matchingGenres = anime.genres
    .map((genre) => ({ genre, affinity: profileByGenre.get(genre) ?? 0 }))
    .filter((item) => item.affinity > 0)
    .sort((left, right) => right.affinity - left.affinity);

  const rawAffinity = matchingGenres.reduce(
    (sum, item) => sum + item.affinity,
    0,
  );
  const normalizedAffinity = Math.min(rawAffinity * 2, 1);
  const quality = (anime.averageScore ?? 65) / 100;
  const score = normalizedAffinity * 0.7 + quality * 0.3;

  if (matchingGenres.length === 0) {
    return {
      score,
      reason: "A highly rated trending title that can broaden your profile.",
    };
  }

  const strongestMatches = matchingGenres
    .slice(0, 2)
    .map((item) => item.genre)
    .join(" and ");

  return {
    score,
    reason: `Recommended because it matches your strongest genres: ${strongestMatches}.`,
  };
}

function stableDailyIndex(userId: string, max: number): number {
  const day = new Date().toISOString().slice(0, 10);
  const input = `${userId}:${day}`;
  let hash = 0;

  for (const character of input) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return max === 0 ? 0 : hash % max;
}

export async function getRecommendationsForUser(userId: string) {
  const ratings = await prisma.rating.findMany({
    where: { userId },
    include: { anime: true },
    orderBy: { updatedAt: "desc" },
  });

  const profile = buildTasteProfile(ratings);
  const ratedAnimeIds = new Set(ratings.map((rating) => rating.animeId));
  const candidates = await getTrendingAnime(50);

  const recommendations: Recommendation[] = candidates
    .filter((anime) => !ratedAnimeIds.has(anime.id))
    .map((anime) => {
      const result = candidateScore(anime, profile);

      return {
        ...anime,
        recommendationScore: Math.round(result.score * 100),
        reason: result.reason,
      };
    })
    .sort(
      (left, right) =>
        right.recommendationScore - left.recommendationScore,
    )
    .slice(0, 12);

  const dailyPool = recommendations.slice(0, 5);
  const today =
    dailyPool[stableDailyIndex(userId, dailyPool.length)] ?? null;

  return {
    profile,
    ratingsCount: ratings.length,
    today,
    recommendations,
  };
}
