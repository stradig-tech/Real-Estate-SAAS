/**
 * Prisma seed script for PostgreSQL + PostGIS deployments.
 * Uses the canonical initial seed data from src/lib/seed-data.ts.
 */
import { createInitialDatabase } from "../src/lib/seed-data";

async function main() {
  const seed = createInitialDatabase();
  console.log("Prepared Homelengo SaaS seed payload:");
  console.log(`- Users: ${seed.users.length}`);
  console.log(`- Organizations: ${seed.organizations.length}`);
  console.log(`- Subscription Plans: ${seed.plans.length}`);
  console.log(`- Cities: ${seed.cities.length}`);
  console.log(`- Properties: ${seed.properties.length}`);
  console.log(`- Blog Posts: ${seed.blogPosts.length}`);
  console.log(`- Site Revisions: ${seed.revisions.length}`);
  console.log(
    "To hydrate PostgreSQL, configure DATABASE_URL and run `npx prisma migrate dev` followed by wiring PrismaClient inserts here."
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
