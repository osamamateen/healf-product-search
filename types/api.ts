import type { Product } from "@/lib/products/types";

/** Product shape returned to API consumers — searchText is an internal field. */
export type ApiProduct = Omit<Product, "searchText">;

export type ProductsSuccessResponse = {
  data: ApiProduct[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type ErrorResponse = {
  error: string;
};
