import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
export const isDatabaseConfigured = Boolean(connectionString && !connectionString.includes('CHANGE_ME') && !connectionString.includes('lorena:lorena@127.0.0.1'));

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

const pool = globalForPrisma.pgPool ?? new Pool({
  // Keep the public storefront bootable before local DB setup; API routes return
  // 503 while this development-only placeholder is in use.
  connectionString: connectionString || 'postgresql://lorena:lorena@127.0.0.1:5432/lorena_bd',
  max: 10,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
});

const adapter = new PrismaPg(pool);
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
  globalForPrisma.pgPool = pool;
}
