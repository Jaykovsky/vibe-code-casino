import { Prisma } from "@prisma/client";

/** Round to 2 decimals, banker-free (half-up), and clamp negative noise to 0. */
export function toMoney(value: number | Prisma.Decimal): Prisma.Decimal {
  const num = value instanceof Prisma.Decimal ? value.toNumber() : value;
  const rounded = Math.round(num * 100) / 100;
  return new Prisma.Decimal(rounded < 0 ? 0 : rounded);
}

export function decimalToNumber(value: Prisma.Decimal | number): number {
  return value instanceof Prisma.Decimal ? value.toNumber() : value;
}
