"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { DEBOUNCE_MS } from "@/lib/constants";

type FilterValues = {
  vendor: string;
  minPrice: string;
  maxPrice: string;
  available: string;
};

type Props = {
  values: FilterValues;
  onChange: (updates: Partial<FilterValues>) => void;
};

export default function Filters({ values, onChange }: Props) {
  // Local state for text inputs so typing feels instant.
  // Changes are debounced before being pushed to the URL.
  const [vendor, setVendor] = useState(values.vendor);
  const [minPrice, setMinPrice] = useState(values.minPrice);
  const [maxPrice, setMaxPrice] = useState(values.maxPrice);

  const debouncedVendor = useDebounce(vendor, DEBOUNCE_MS);
  const debouncedMin = useDebounce(minPrice, DEBOUNCE_MS);
  const debouncedMax = useDebounce(maxPrice, DEBOUNCE_MS);

  useEffect(() => { onChange({ vendor: debouncedVendor }); }, [debouncedVendor]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onChange({ minPrice: debouncedMin }); }, [debouncedMin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onChange({ maxPrice: debouncedMax }); }, [debouncedMax]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasActiveFilters =
    !!(vendor || minPrice || maxPrice || values.available);

  function clearAll() {
    setVendor("");
    setMinPrice("");
    setMaxPrice("");
    onChange({ vendor: "", minPrice: "", maxPrice: "", available: "" });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-gray-500 hover:text-gray-900 underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide mb-1.5">
          Brand
        </label>
        <input
          type="text"
          value={vendor}
          onChange={(e) => setVendor(e.target.value)}
          placeholder="e.g. Thorne"
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide mb-1.5">
          Price (£)
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            min={0}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
          <span className="text-gray-300 shrink-0">–</span>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            min={0}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide mb-1.5">
          Availability
        </label>
        <select
          value={values.available}
          onChange={(e) => onChange({ available: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
        >
          <option value="">All products</option>
          <option value="true">In stock</option>
          <option value="false">Out of stock</option>
        </select>
      </div>
    </div>
  );
}
