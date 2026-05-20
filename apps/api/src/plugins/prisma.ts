// The MVP keeps runtime storage in memory so it can be demoed without a local DB.
// Prisma schema is implemented in packages/db and this hook is the seam for
// switching the storage implementation to PostgreSQL.
export async function getPrismaClient() {
  const { PrismaClient } = await import("@prisma/client");
  return new PrismaClient();
}
