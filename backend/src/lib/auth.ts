import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins";
import { prisma } from "./prisma";
import { env } from "./env";

/**
 * Central auth instance backed by Prisma/Postgres.
 *
 * We use the `username` plugin because the casino logs players in by
 * username (not email) — matching the original product's UX. better-auth
 * still requires an internal email, so we synthesize one from the username
 * on sign-up (`<username>@players.local`) and never surface it in the UI.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [env.FRONTEND_URL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 12, // 12h, matches the original JWT lifetime
    updateAge: 60 * 60,
  },
  advanced: {
    useSecureCookies: env.NODE_ENV === "production",
    crossSubDomainCookies: { enabled: false },
  },
  user: {
    additionalFields: {
      balance: { type: "number", input: false, defaultValue: env.STARTING_BALANCE },
      lastRechargeAt: { type: "date", input: false, required: false },
      birthDate: { type: "date", input: true, required: false },
    },
  },
  plugins: [username({ minUsernameLength: 3, maxUsernameLength: 24 })],
});

export type Auth = typeof auth;
