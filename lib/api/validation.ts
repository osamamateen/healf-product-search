import { z } from "zod";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants";

/**
 * Schema for GET /api/products query parameters.
 *
 * All values arrive as strings from URLSearchParams, so numeric fields use
 * z.coerce and the boolean field explicitly accepts only "true"/"false".
 */
export const searchParamsSchema = z.object({
  q: z.string().optional(),
  vendor: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  available: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().min(1).default(DEFAULT_PAGE),
  pageSize: z.coerce.number().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type ValidatedSearchParams = z.infer<typeof searchParamsSchema>;
