import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.user.upsert({
    where: { id: "demo-user" },
    update: {},
    create: {
      id: "demo-user",
      email: "demo@anilens.local",
      displayName: "Demo Explorer",
    },
  });

  const anime = [
    {
      id: 16498,
      title: "Attack on Titan",
      coverImage: null,
      genres: ["Action", "Drama", "Fantasy", "Mystery"],
      averageScore: 84,
      episodes: 25,
      seasonYear: 2013,
      format: "TV",
      score: 9,
    },
    {
      id: 101922,
      title: "Demon Slayer: Kimetsu no Yaiba",
      coverImage: null,
      genres: ["Action", "Adventure", "Drama", "Fantasy", "Supernatural"],
      averageScore: 80,
      episodes: 26,
      seasonYear: 2019,
      format: "TV",
      score: 8,
    },
    {
      id: 127230,
      title: "Chainsaw Man",
      coverImage: null,
      genres: ["Action", "Drama", "Horror", "Supernatural"],
      averageScore: 82,
      episodes: 12,
      seasonYear: 2022,
      format: "TV",
      score: 8,
    },
  ];

  for (const item of anime) {
    const { score, ...animeData } = item;

    await prisma.anime.upsert({
      where: { id: item.id },
      update: animeData,
      create: animeData,
    });

    await prisma.rating.upsert({
      where: {
        userId_animeId: {
          userId: "demo-user",
          animeId: item.id,
        },
      },
      update: { score },
      create: {
        userId: "demo-user",
        animeId: item.id,
        score,
      },
    });
  }

  console.log("Seeded demo-user and starter ratings.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
