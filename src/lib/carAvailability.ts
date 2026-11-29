import { Car, CarVariant } from "@/types";

/**
 * During a rolling deployment, older API responses do not include this field.
 * Only an explicit `false` makes a variant unavailable.
 */
export function isVariantAvailable(variant: CarVariant): boolean {
    return variant.isAvailable !== false;
}

export function getAvailableVariants(variants?: readonly CarVariant[] | null): CarVariant[] {
    return (variants ?? []).filter(isVariantAvailable);
}

/**
 * Prefer variant-level availability once the new API contract is present.
 * Until then, retain the legacy model-level availability status.
 */
export function isCarAvailable(car: Pick<Car, "isAvailable" | "variants">): boolean {
    const variants = car.variants ?? [];

    if (variants.length === 0) {
        return false;
    }

    const hasVariantAvailability = variants.some(
        (variant) => typeof variant.isAvailable === "boolean"
    );

    if (hasVariantAvailability) {
        return variants.some(isVariantAvailable);
    }

    return car.isAvailable?.trim().toLowerCase() === "disponible";
}
