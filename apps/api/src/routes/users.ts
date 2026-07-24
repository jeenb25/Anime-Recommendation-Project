import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { getRecommendationsForUser } from "../services/recommendations.js";

export const usersRouter = Router();

usersRouter.get(
  "/:userId/recommendations",
  async (request, response, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: request.params.userId },
        select: { id: true, displayName: true },
      });

      if (!user) {
        response.status(404).json({ error: "User not found." });
        return;
      }

      const recommendations = await getRecommendationsForUser(user.id);
      response.json({ user, ...recommendations });
    } catch (error) {
      next(error);
    }
  },
);
