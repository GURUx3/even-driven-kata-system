import { PrismaClient } from '@prisma/client';

/**
 * Shared Prisma client instance connected to the configured persistent database.
 */
export const prisma = new PrismaClient();
