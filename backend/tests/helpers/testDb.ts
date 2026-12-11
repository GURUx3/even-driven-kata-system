import { execSync } from 'node:child_process';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const backendRoot = path.resolve(__dirname, '../..');
const migratedDatabases = new Set<string>();

/**
 * Provides a PrismaClient connected to a real disk-backed SQLite test database.
 */
export function createTestPrismaClient(databaseName = 'test.db'): PrismaClient {
  const testDbPath = path.join(backendRoot, 'prisma', databaseName);
  const testDbUrl = `file:${testDbPath.replace(/\\/g, '/')}`;

  if (!migratedDatabases.has(testDbPath)) {
    execSync('npx prisma migrate deploy', {
      cwd: backendRoot,
      env: { ...process.env, DATABASE_URL: testDbUrl },
      stdio: 'pipe',
    });
    migratedDatabases.add(testDbPath);
  }

  return new PrismaClient({
    datasources: {
      db: { url: testDbUrl },
    },
  });
}

export async function resetTestDatabase(prisma: PrismaClient): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}
