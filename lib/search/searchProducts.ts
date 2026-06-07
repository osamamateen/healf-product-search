import type { Product } from "../products/types";
import type { SearchParams, PaginatedResult } from "./types";
import { applyFilters } from "./filters";
import { paginate } from "./paginate";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from "../constants";

export function searchProducts(products: Product[], params: SearchParams): PaginatedResult {
  const {
    query,
    vendor,
    minPrice,
    maxPrice,
    available,
    page = DEFAULT_PAGE,
    pageSize = DEFAULT_PAGE_SIZE,
  } = params;

  // 1. Search: empty/blank query returns all products unchanged.
  const trimmed = query?.trim() ?? "";
  const matched = trimmed
    ? products.filter((p) => p.searchText.includes(trimmed.toLowerCase()))
    : products;

  // 2. Filter: each criterion is applied only when its param is defined.
  const filtered = applyFilters(matched, { vendor, minPrice, maxPrice, available });

  // 3. Paginate: happens after search + filter so totals are accurate.
  return paginate(filtered, page, pageSize);
}
