import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // DATABASE_URL points at Neon (cloud) or the Docker Postgres; see .env.example.
    url: process.env.DATABASE_URL ?? "",
  },
});
