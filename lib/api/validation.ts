import { z } from "zod";

const MAX_PAGE_SIZE = 100;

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
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(MAX_PAGE_SIZE).default(20),
});

export type ValidatedSearchParams = z.infer<typeof searchParamsSchema>;
