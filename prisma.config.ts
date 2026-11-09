import * as path from "path";
import * as dotenv from "dotenv";
import { definePrismaConfig } from "prisma/config";
import { defineConfig as ormConfig, prisma7Schema } from "@prisma/orm-postgres/config";

// Force dotenv to load your variables from the specific api folder path
dotenv.config({ path: path.resolve(process.cwd(), "api/.env.example") });

export default definePrismaConfig({
  orm: ormConfig({
    // Directs Prisma 8 to your schema path
    contract: prisma7Schema("./api/prisma/schema.prisma"),
    db: {
      // Connects directly to your Supabase instance using your custom loaded variables
      connection: process.env.DIRECT_URL || process.env.DATABASE_URL!,
    },
  }),
  skills: {
    agents: ["claude", "cursor", "agents", "devin"],
  },
});
