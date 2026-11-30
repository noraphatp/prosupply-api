export type Tier = "bronze" | "silver" | "gold";

type PricingStrategy = (totalCents: number) => number;

export const tierStrategies: Record<Tier, PricingStrategy> = {
  bronze: (total) => total,
  silver: (total) => Math.round((total * 97) / 100),
  gold: (total) => Math.round((total * 95) / 100),
};