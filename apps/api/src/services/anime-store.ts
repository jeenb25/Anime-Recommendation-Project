import { prisma } from "../lib/prisma.js";
import type { AnimeSummary } from "../types/anime.js";

export async function upsertAnime(anime: AnimeSummary) {
  return prisma.anime.upsert({
    where: { id: anime.id },
    update: anime,
    create: anime,
  });
}
