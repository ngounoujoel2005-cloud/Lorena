import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { twoFactor } from 'better-auth/plugins';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { prisma } from '../lib/prisma';

const appUrl = process.env.APP_URL || 'http://localhost:3000';
const isProduction = process.env.NODE_ENV === 'production';
const secret = process.env.BETTER_AUTH_SECRET || (!isProduction ? randomBytes(32).toString('base64url') : '');
if (isProduction && secret.length < 32) {
  throw new Error('BETTER_AUTH_SECRET must be configured with at least 32 characters in production.');
}

async function deliverSecurityCode(payload: { type: string; to: string; code: string; userId?: string }) {
  const endpoint = process.env.SECURITY_MESSAGE_WEBHOOK_URL;
  const token = process.env.SECURITY_MESSAGE_WEBHOOK_TOKEN;
  if (!endpoint || !token) throw new Error('Security message delivery is not configured.');
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ ...payload, app: 'Lorena Market' }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Security message delivery failed.');
}

export const auth = betterAuth({
  appName: 'Lorena Market',
  baseURL: process.env.BETTER_AUTH_URL || appUrl,
  secret,
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  trustedOrigins: [appUrl, process.env.BETTER_AUTH_URL].filter((value): value is string => Boolean(value)),
  advanced: { useSecureCookies: isProduction },
  rateLimit: { enabled: true, window: 60, max: 8 },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    password: {
      hash: (password) => bcrypt.hash(password, 12),
      verify: ({ password, hash }) => bcrypt.compare(password, hash),
    },
    sendResetPassword: async ({ user, url }) => {
      const endpoint = process.env.SECURITY_MESSAGE_WEBHOOK_URL;
      const token = process.env.SECURITY_MESSAGE_WEBHOOK_TOKEN;
      if (!endpoint || !token) throw new Error('Password reset delivery is not configured.');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ app: 'Lorena Market', type: 'password-reset', to: user.email, name: user.name, url }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error('Password reset delivery failed.');
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const endpoint = process.env.SECURITY_MESSAGE_WEBHOOK_URL;
      const token = process.env.SECURITY_MESSAGE_WEBHOOK_TOKEN;
      if (!endpoint || !token) throw new Error('Email verification delivery is not configured.');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ app: 'Lorena Market', type: 'email-verification', to: user.email, name: user.name, url }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error('Email verification delivery failed.');
    },
  },
  socialProviders: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? {
    google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET },
  } : {},
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'CLIENT', input: false },
      status: { type: 'string', required: false, defaultValue: 'ACTIVE', input: false },
      phone: { type: 'string', required: false, input: false },
    },
  },
  plugins: [twoFactor({
    issuer: 'Lorena Market',
    otpOptions: {
      digits: 6,
      period: 180,
      allowedAttempts: 5,
      storeOTP: 'hashed',
      async sendOTP({ user, otp }) {
        const to = user.email;
        if (!to) throw new Error('No verified email or phone number is available for 2FA.');
        await deliverSecurityCode({ type: 'admin-two-factor', to, code: otp, userId: user.id });
      },
    },
  })],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-in/email') return;
      const email = typeof ctx.body?.email === 'string' ? ctx.body.email.trim().toLowerCase() : '';
      if (!email) return;
      const user = await prisma.user.findUnique({ where: { email }, select: { role: true, status: true, twoFactorEnabled: true } });
      if (user?.status === 'SUSPENDED') throw new APIError('FORBIDDEN', { message: 'Ce compte est suspendu.' });
      if (user?.role === 'ADMIN' && !user.twoFactorEnabled) {
        throw new APIError('FORBIDDEN', { message: 'La double authentification doit être activée pour ce compte administrateur.' });
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          await prisma.auditLog.create({ data: { userId: session.userId, action: 'LOGIN', targetType: 'Session', targetId: session.id, metadata: { signedInAt: session.createdAt.toISOString() } } }).catch(() => undefined);
        },
      },
      delete: {
        before: async (session) => {
          const endedAt = new Date();
          const startedAt = session.createdAt instanceof Date ? session.createdAt : new Date(session.createdAt);
          await prisma.auditLog.create({ data: { userId: session.userId, action: 'LOGOUT', targetType: 'Session', targetId: session.id, metadata: { signedInAt: startedAt.toISOString(), signedOutAt: endedAt.toISOString(), durationSeconds: Math.max(0, Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)) } } }).catch(() => undefined);
        },
      },
    },
  },
});
