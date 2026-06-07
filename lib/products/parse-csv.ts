import { parse } from "csv-parse/sync";

export function parseCsv(input: string): string[][] {
  const text =
    input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  return parse(text, {
    bom: true,
    relax_quotes: true,
    relax_column_count: true,
    skip_empty_lines: false,
  }) as string[][];
}