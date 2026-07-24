import { z } from "zod";

export const animeInputSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  coverImage: z.string().url().nullable(),
  genres: z.array(z.string()),
  averageScore: z.number().int().min(0).max(100).nullable(),
  episodes: z.number().int().positive().nullable(),
  seasonYear: z.number().int().min(1900).max(2200).nullable(),
  format: z.string().nullable(),
});

export const ratingInputSchema = z.object({
  userId: z.string().min(1),
  score: z.number().int().min(1).max(10),
  anime: animeInputSchema,
});

export const watchlistInputSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["PLANNING", "WATCHING", "COMPLETED", "DROPPED"]),
  anime: animeInputSchema,
});
