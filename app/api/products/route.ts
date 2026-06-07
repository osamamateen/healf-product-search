import { NextRequest, NextResponse } from "next/server";

import { getProducts } from "@/lib/products";
import { searchProducts } from "@/lib/search";
import { searchParamsSchema } from "@/lib/api/validation";
import type { Product } from "@/lib/products/types";
import type { ApiProduct, ProductsSuccessResponse, ErrorResponse } from "@/types/api";

export async function GET(request: NextRequest) {
  // 1. Parse raw query params (all values are strings at this point).
  const raw = Object.fromEntries(request.nextUrl.searchParams);

  // 2. Validate and coerce with zod.
  const parsed = searchParamsSchema.safeParse(raw);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => {
        const path = issue.path.length ? `${issue.path.join(".")}: ` : "";
        return `${path}${issue.message}`;
      })
      .join("; ");
    return NextResponse.json<ErrorResponse>({ error: message }, { status: 400 });
  }

  const { q: query, page, pageSize, vendor, minPrice, maxPrice, available } = parsed.data;

  // 3. Load products from the in-memory cache (CSV parsed once at startup).
  let products: Product[];
  try {
    products = await getProducts();
  } catch {
    return NextResponse.json<ErrorResponse>(
      { error: "Failed to load products" },
      { status: 500 },
    );
  }

  // 4. Execute search, filter, and pagination via the search service.
  const result = searchProducts(products, {
    query,
    vendor,
    minPrice,
    maxPrice,
    available,
    page,
    pageSize,
  });

  // 5. Strip the internal searchText field before sending to the client.
  const data: ApiProduct[] = result.data.map(
    ({ searchText: _s, ...product }) => product,
  );

  const body: ProductsSuccessResponse = {
    data,
    pagination: {
      page: result.page,
      pageSize,
      total: result.total,
      totalPages: result.totalPages,
    },
  };

  return NextResponse.json<ProductsSuccessResponse>(body);
}
