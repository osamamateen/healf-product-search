"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useDebounce } from "@/hooks/useDebounce";
import { DEBOUNCE_MS, DEFAULT_PAGE_SIZE, API_PRODUCTS_PATH } from "@/lib/constants";
import SearchBar from "./SearchBar";
import Filters from "./Filters";
import ProductGrid from "./ProductGrid";
import Pagination from "./Pagination";
import LoadingState from "./LoadingState";
import ErrorState from "./ErrorState";
import EmptyState from "./EmptyState";
import type { ProductsSuccessResponse } from "@/types/api";

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read all params from the URL — URL is the source of truth.
  const urlQuery = searchParams.get("q") ?? "";
  const vendor = searchParams.get("vendor") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const available = searchParams.get("available") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));

  // Local state for the search input so typing feels instant.
  // The debounced value syncs to the URL after 300 ms.
  const [inputValue, setInputValue] = useState(urlQuery);
  const debouncedQuery = useDebounce(inputValue, DEBOUNCE_MS);

  // When the debounced query differs from the URL, push it.
  // Using urlQuery as a ref-like guard avoids re-pushing on every render.
  useEffect(() => {
    if (debouncedQuery === urlQuery) return;
    setParams({ q: debouncedQuery, page: "" });
  }, [debouncedQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch state
  const [result, setResult] = useState<ProductsSuccessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  // Build the API URL from current URL params.
  const apiUrl = useMemo(() => {
    const p = new URLSearchParams();
    if (urlQuery) p.set("q", urlQuery);
    if (vendor) p.set("vendor", vendor);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (available) p.set("available", available);
    p.set("page", String(page));
    p.set("pageSize", String(DEFAULT_PAGE_SIZE));
    return `${API_PRODUCTS_PATH}?${p}`;
  }, [urlQuery, vendor, minPrice, maxPrice, available, page]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(apiUrl, { signal: controller.signal })
      .then(async (res) => {
        const json: unknown = await res.json();
        if (!res.ok) {
          const msg =
            typeof json === "object" &&
            json !== null &&
            "error" in json &&
            typeof (json as { error: unknown }).error === "string"
              ? (json as { error: string }).error
              : "Request failed";
          throw new Error(msg);
        }
        setResult(json as ProductsSuccessResponse);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError("Failed to load products. Please try again.");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [apiUrl, retryKey]);

  // Update URL params, removing keys with empty values.
  function setParams(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.replace(`?${next}`, { scroll: false });
  }

  // Filter changes always reset to page 1.
  function handleFilterChange(updates: Partial<Record<string, string>>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    router.replace(`?${next}`, { scroll: false });
  }

  const hasActiveFilters = !!(urlQuery || vendor || minPrice || maxPrice || available);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-gray-900 shrink-0">
              Healf
            </h1>
            <div className="flex-1 max-w-2xl">
              <SearchBar value={inputValue} onChange={setInputValue} />
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex gap-8">
        {/* Sidebar */}
        <aside className="w-56 shrink-0 hidden md:block">
          <Filters
            values={{ vendor, minPrice, maxPrice, available }}
            onChange={handleFilterChange}
          />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Result count */}
          {!loading && !error && result && (
            <p className="text-sm text-gray-500 mb-4">
              {result.pagination.total === 0 ? (
                "No results"
              ) : (
                <>
                  <span className="font-semibold text-gray-900">
                    {result.pagination.total.toLocaleString()}
                  </span>{" "}
                  {result.pagination.total === 1 ? "product" : "products"}
                </>
              )}
            </p>
          )}

          {loading && <LoadingState />}

          {!loading && error && (
            <ErrorState
              message={error}
              onRetry={() => setRetryKey((k) => k + 1)}
            />
          )}

          {!loading && !error && result?.data.length === 0 && (
            <EmptyState hasFilters={hasActiveFilters} />
          )}

          {!loading && !error && result && result.data.length > 0 && (
            <>
              <ProductGrid products={result.data} />
              <div className="mt-6">
                <Pagination
                  page={result.pagination.page}
                  totalPages={result.pagination.totalPages}
                  onPageChange={(p) => setParams({ page: String(p) })}
                />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
