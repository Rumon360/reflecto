import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { waitUntil } from "@vercel/functions";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import {
  existingAccountEmail,
  resetPasswordEmail,
  verificationEmail,
} from "@/lib/email/templates";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  RESET_PASSWORD_EXPIRES_IN,
  VERIFY_EMAIL_EXPIRES_IN,
} from "@/lib/auth-constants";
import { upstashRateLimitStorage } from "./rate-limit-storage";

const appUrl = (path: string) =>
  new URL(path, process.env.BETTER_AUTH_URL).toString();

const trustedOrigins = process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export const auth = betterAuth({
  appName: "Reflecto",
  database: prismaAdapter(prisma, { provider: "mongodb" }),
  trustedOrigins,

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    resetPasswordTokenExpiresIn: RESET_PASSWORD_EXPIRES_IN,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, url }) =>
      sendEmail({ to: user.email, ...resetPasswordEmail(url) }),
    onExistingUserSignUp: ({ user }) =>
      sendEmail({
        to: user.email,
        ...existingAccountEmail(appUrl("/login"), appUrl("/forgot-password")),
      }),
    onPasswordReset: async ({ user }) => {
      if (!user.emailVerified) {
        await prisma.user.update({
          where: { id: user.id },
          data: { emailVerified: true },
        });
      }
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: VERIFY_EMAIL_EXPIRES_IN,
    sendVerificationEmail: ({ user, url }) =>
      sendEmail({ to: user.email, ...verificationEmail(user.name, url) }),
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days, same as before
    updateAge: 60 * 60 * 24,
    freshAge: 60 * 60,
    cookieCache: { enabled: true, maxAge: 60 * 5, strategy: "jwe" },
  },

  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    window: 10,
    max: 100,
    customStorage: upstashRateLimitStorage,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
      "/request-password-reset": { window: 60 * 5, max: 3 },
      "/send-verification-email": { window: 60 * 5, max: 3 },
    },
  },

  advanced: {
    cookiePrefix: "reflecto",
    // Mongo ids are ObjectIds (@db.ObjectId + @default(auto())); let Prisma
    // generate them instead of better-auth's 32-char random strings.
    database: { generateId: false },
    backgroundTasks: { handler: (promise) => waitUntil(promise) },
    ipAddress: {
      ipAddressHeaders: ["x-real-ip", "x-forwarded-for"],
    },
  },

  plugins: [nextCookies()], // keep last
});

export type Session = typeof auth.$Infer.Session;
