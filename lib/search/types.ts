import type { Product } from "../products/types";

export type FilterParams = {
  vendor?: string;
  minPrice?: number;
  maxPrice?: number;
  available?: boolean;
};

export type SearchParams = FilterParams & {
  query?: string;
  page?: number;
  pageSize?: number;
};

export type PaginatedResult = {
  data: Product[];
  total: number;
  totalPages: number;
  page: number;
};
