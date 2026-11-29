import { Car, CarVariant } from "@/types";
import { getAvailableVariants } from "@/lib/carAvailability";

export const formatNumber = (value: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(value) || 0);
export const formatPrice = (value: number) => `${formatNumber(value)} DZD`;
export const variantTotal = (variant: CarVariant) => Number(variant.price) + Number(variant.taxe_price);
export const startingPrice = (car: Car): number | null => {
  const prices = getAvailableVariants(car.variants).filter(variant => Number(variant.price) > 0).map(variantTotal);
  return prices.length ? Math.min(...prices) : null;
};
export const conditionLabel = (condition: string) => ({ new: "Neuf (0 km)", new_under_3_years: "Neuf (-3 ans)", used_under_3_years: "Occasion (-3 ans)", neuf: "Neuf", occasion: "Occasion" }[condition] || condition);
