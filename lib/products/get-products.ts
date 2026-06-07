import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseCsv } from "./parse-csv";
import type { Product } from "./types";
import { ACTIVE_STATUS } from "../constants";

const CSV_PATH = path.join(process.cwd(), "products.csv");

/**
 * Columns we read out of the raw Shopify/Airbyte export. The file has many
 * more, but Phase 1 only needs these six source fields.
 */
const COLUMNS = {
  id: "ID",
  title: "TITLE",
  description: "DESCRIPTION",
  vendor: "VENDOR",
  status: "STATUS",
  totalInventory: "TOTAL_INVENTORY",
  priceRange: "PRICE_RANGE_V2",
} as const;

/**
 * Cache the parsed catalogue on `globalThis` so the (large) CSV is read and
 * normalized exactly once per process — and survives Next.js dev hot-reloads,
 * which can otherwise re-evaluate this module and drop a plain module-level
 * variable.
 */
const globalCache = globalThis as typeof globalThis & {
  __productsCache?: Promise<Product[]>;
};

/**
 * Returns the normalized product catalogue. The CSV is parsed on the first
 * call only; every later call resolves the same cached promise.
 */
export function getProducts(): Promise<Product[]> {
  globalCache.__productsCache ??= loadProducts();
  return globalCache.__productsCache;
}

async function loadProducts(): Promise<Product[]> {
  const csv = await readFile(CSV_PATH, "utf8");
  const rows = parseCsv(csv);
  if (rows.length === 0) return [];

  const [header, ...dataRows] = rows;
  const index = buildHeaderIndex(header);

  const products: Product[] = [];
  for (const row of dataRows) {
    const product = toProduct(row, index);
    if (product) products.push(product);
  }
  return products;
}

type ColumnIndex = Record<keyof typeof COLUMNS, number>;

/** Resolve each needed column to its position, so we don't rely on order. */
function buildHeaderIndex(header: string[]): ColumnIndex {
  const positionByName = new Map<string, number>();
  header.forEach((name, i) => {
    // Header has a couple of duplicated names; keep the first occurrence.
    if (!positionByName.has(name)) positionByName.set(name, i);
  });

  const index = {} as ColumnIndex;
  for (const key of Object.keys(COLUMNS) as (keyof typeof COLUMNS)[]) {
    const columnName = COLUMNS[key];
    const position = positionByName.get(columnName);
    if (position === undefined) {
      throw new Error(`products.csv is missing expected column "${columnName}"`);
    }
    index[key] = position;
  }
  return index;
}

/** Map and normalize a single raw row into a Product (or null if invalid). */
function toProduct(row: string[], index: ColumnIndex): Product | null {
  const id = (row[index.id] ?? "").trim();
  if (!id) return null; // skip blank/malformed trailing rows

  const status = (row[index.status] ?? "").trim().toUpperCase();
  const totalInventory = parseNumber(row[index.totalInventory]);

  const title = (row[index.title] ?? "").trim();
  const description = (row[index.description] ?? "").trim();
  const vendor = (row[index.vendor] ?? "").trim();

  return {
    id,
    title,
    description,
    vendor,
    price: parsePrice(row[index.priceRange]),
    available: status === ACTIVE_STATUS && totalInventory > 0,
    searchText: `${title} ${description} ${vendor}`.toLowerCase(),
  };
}

/** Parse a numeric cell, returning 0 for empty/invalid values. */
function parseNumber(value: string | undefined): number {
  const parsed = Number((value ?? "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * The price lives inside a JSON blob, e.g.
 * `{"min_variant_price":{"amount":18.55,"currency_code":"GBP"}, ...}`.
 * We use the minimum variant price as the product's headline price.
 */
function parsePrice(value: string | undefined): number {
  const raw = (value ?? "").trim();
  if (!raw) return 0;
  try {
    const json = JSON.parse(raw) as {
      min_variant_price?: { amount?: number | string };
    };
    return parseNumber(String(json.min_variant_price?.amount ?? ""));
  } catch {
    return 0;
  }
}
