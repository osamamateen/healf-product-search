/**
 * Minimal RFC 4180 CSV parser.
 *
 * Written by hand (no external dependency) because the catalogue CSV contains
 * quoted cells with embedded newlines and JSON blobs with escaped double
 * quotes (`""`). A naive line/comma split would corrupt those rows.
 *
 * Returns the raw rows as `string[][]`. Mapping to a typed model is done
 * elsewhere so this utility stays generic.
 */
export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  // Strip a leading UTF-8 BOM if present.
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        // An escaped quote is represented as two double quotes ("").
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    switch (char) {
      case '"':
        inQuotes = true;
        break;
      case ",":
        row.push(field);
        field = "";
        break;
      case "\r":
        // Ignore; the paired \n (or a lone \r) ends the record below.
        break;
      case "\n":
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        break;
      default:
        field += char;
    }
  }

  // Flush the final field/row if the file does not end with a newline.
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}
