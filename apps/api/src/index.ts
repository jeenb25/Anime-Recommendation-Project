import cors from "cors";
import express, {
  type ErrorRequestHandler,
  type RequestHandler,
} from "express";
import { ZodError } from "zod";
import { env } from "./config.js";
import { prisma } from "./lib/prisma.js";
import { animeRouter } from "./routes/anime.js";
import { libraryRouter } from "./routes/library.js";
import { usersRouter } from "./routes/users.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", ((_request, response) => {
  response.json({ status: "ok" });
}) satisfies RequestHandler);

app.use("/api/anime", animeRouter);
app.use("/api/users", usersRouter);
app.use("/api", libraryRouter);

app.use(((_request, response) => {
  response.status(404).json({ error: "Route not found." });
}) satisfies RequestHandler);

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ZodError) {
    response.status(400).json({
      error: "Invalid request body.",
      details: error.issues,
    });
    return;
  }

  console.error(error);
  response.status(500).json({
    error: error instanceof Error ? error.message : "Unexpected server error.",
  });
};

app.use(errorHandler);

const server = app.listen(env.PORT, () => {
  console.log(`AniLens API listening on http://localhost:${env.PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}. Closing server.`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
