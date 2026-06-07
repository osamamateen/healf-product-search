import type { Product } from "../products/types";
import type { PaginatedResult } from "./types";

export function paginate(items: Product[], page: number, pageSize: number): PaginatedResult {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize) || 1;
  // Clamp to valid page range so callers don't need to guard against out-of-bounds.
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * pageSize;

  return {
    data: items.slice(start, start + pageSize),
    total,
    totalPages,
    page: safePage,
  };
}
