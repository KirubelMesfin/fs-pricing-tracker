import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

function getDatabaseUrl() {
  const configured = process.env.DATABASE_URL;
  if (!configured || configured === 'file:./dev.db' || configured === 'file:./prisma/dev.db') {
    return `file:${path.join(process.cwd(), 'prisma', 'dev.db')}`;
  }

  return configured;
}

process.env.DATABASE_URL = getDatabaseUrl();

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
