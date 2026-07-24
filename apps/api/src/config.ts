import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  ANILIST_GRAPHQL_URL: z
    .string()
    .url()
    .default("https://graphql.anilist.co"),
});

export const env = envSchema.parse(process.env);
