import { Router } from "express";
import { searchAnime } from "../services/anilist.js";

export const animeRouter = Router();

animeRouter.get("/search", async (request, response, next) => {
  try {
    const query = String(request.query.q ?? "").trim();

    if (query.length < 2) {
      response.status(400).json({
        error: "Search query must contain at least two characters.",
      });
      return;
    }

    const results = await searchAnime(query);
    response.json({ results });
  } catch (error) {
    next(error);
  }
});
