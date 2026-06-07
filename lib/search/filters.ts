import type { Product } from "../products/types";
import type { FilterParams } from "./types";

export function applyFilters(products: Product[], filters: FilterParams): Product[] {
  const { vendor, minPrice, maxPrice, available } = filters;

  return products.filter((p) => {
    if (vendor !== undefined && !p.vendor.toLowerCase().includes(vendor.toLowerCase())) return false;
    if (minPrice !== undefined && p.price < minPrice) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    if (available !== undefined && p.available !== available) return false;
    return true;
  });
}
