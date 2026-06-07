/**
 * Strongly typed product model used across the app.
 *
 * This is the normalized shape — fields are already parsed/cleaned at load
 * time, so consumers never deal with raw CSV strings.
 */
export type Product = {
  id: string;
  title: string;
  description: string;
  vendor: string;
  price: number;
  available: boolean;
  /** Lowercase concatenation of searchable fields, computed once at load time. */
  searchText: string;
};
