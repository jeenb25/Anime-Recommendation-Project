import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { ratingInputSchema, watchlistInputSchema } from "../schemas.js";
import { upsertAnime } from "../services/anime-store.js";

export const libraryRouter = Router();

libraryRouter.post("/ratings", async (request, response, next) => {
  try {
    const input = ratingInputSchema.parse(request.body);
    await upsertAnime(input.anime);

    const rating = await prisma.rating.upsert({
      where: {
        userId_animeId: {
          userId: input.userId,
          animeId: input.anime.id,
        },
      },
      update: { score: input.score },
      create: {
        userId: input.userId,
        animeId: input.anime.id,
        score: input.score,
      },
      include: { anime: true },
    });

    response.status(201).json({ rating });
  } catch (error) {
    next(error);
  }
});

libraryRouter.post("/watchlist", async (request, response, next) => {
  try {
    const input = watchlistInputSchema.parse(request.body);
    await upsertAnime(input.anime);

    const item = await prisma.watchlistItem.upsert({
      where: {
        userId_animeId: {
          userId: input.userId,
          animeId: input.anime.id,
        },
      },
      update: { status: input.status },
      create: {
        userId: input.userId,
        animeId: input.anime.id,
        status: input.status,
      },
      include: { anime: true },
    });

    response.status(201).json({ item });
  } catch (error) {
    next(error);
  }
});
