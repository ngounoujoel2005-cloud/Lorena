import type { NextFunction, Request, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import { auth } from './auth';
import type { UserRole } from '../generated/prisma/client';
import { isDatabaseConfigured } from '../lib/prisma';

const limiters = new Map<string, RateLimiterMemory>();
export function rateLimit(name: string, points: number, duration: number) {
  const limiter = limiters.get(name) ?? new RateLimiterMemory({ points, duration, keyPrefix: `lorena:${name}` });
  limiters.set(name, limiter);
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await limiter.consume(req.ip || req.socket.remoteAddress || 'unknown');
      next();
    } catch {
      res.status(429).json({ error: 'Trop de requêtes. Réessayez dans quelques instants.' });
    }
  };
}

export async function currentSession(req: Request) {
  return auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
}

export function requireDatabase(req: Request, res: Response, next: NextFunction) {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: 'La base PostgreSQL lorena_bd doit être configurée avant cet accès.' });
    return;
  }
  next();
}

export function requireRoles(...roles: UserRole[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await currentSession(req);
      const user = session?.user as (typeof session.user & { role?: UserRole; status?: string }) | undefined;
      if (!user || user.status === 'SUSPENDED') {
        res.status(401).json({ error: 'Connexion requise.' });
        return;
      }
      if (!user.role || !roles.includes(user.role)) {
        res.status(403).json({ error: 'Accès refusé pour ce rôle.' });
        return;
      }
      res.locals.session = session;
      next();
    } catch {
      res.status(503).json({ error: 'Service d’authentification indisponible.' });
    }
  };
}

export function preventSelfAdminChanges(actorId: string, targetId: string) {
  if (actorId === targetId) throw new Error('Le compte administrateur connecté ne peut pas être modifié, désactivé ou supprimé.');
}
