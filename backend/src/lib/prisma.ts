import { PrismaClient } from "@prisma/client";
import { env } from "./env";

declare global {
  // eslint-disable-next-line no-var
  var __prisma__: ReturnType<typeof createPrismaClient> | undefined;
}

/**
 * better-auth exposes `user.balance` as an additional field and returns it via
 * `structuredClone`, which throws on Prisma's `Decimal` instances (they carry
 * methods/prototypes, not just data). Converting Decimal -> number at the
 * client level keeps every other Decimal field (bet amounts, transactions,
 * etc.) untouched while making the user row structured-clone-safe.
 */
function createPrismaClient() {
  return new PrismaClient({
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  }).$extends({
    result: {
      user: {
        balance: {
          needs: { balance: true },
          compute(user) {
            return user.balance.toNumber();
          },
        },
      },
    },
  });
}

export const prisma = global.__prisma__ ?? createPrismaClient();

if (env.NODE_ENV !== "production") {
  global.__prisma__ = prisma;
}

/** Type of the interactive-transaction client `prisma.$transaction(tx => ...)` hands you. */
export type PrismaTransactionClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
