const BOM = "\uFEFF";
const DELIMITERS = [",", ";", "\t"] as const;

/** Excel runs a cell starting with one of these as a formula. */
const FORMULA_START = /^\s*[=+\-@\t\r]/;

/** A leading apostrophe makes Excel read the cell as text. */
export function escapeFormula(value: string): string {
  return FORMULA_START.test(value) ? `'${value}` : value;
}

function toCsvCell(value: string | number): string {
  if (typeof value === "number") return String(value);
  const safe = escapeFormula(value);
  return /[",;\t\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** CSV text for Excel: a BOM so Vietnamese letters survive, and no cell that could run as code. */
export function buildCsv(rows: ReadonlyArray<ReadonlyArray<string | number>>): string {
  return BOM + rows.map((row) => `${row.map(toCsvCell).join(",")}\r\n`).join("");
}

/** Excel saves CSV with `;` when Windows uses Vietnamese number formats. */
function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r|\n/, 1)[0] ?? "";
  const counts = DELIMITERS.map((delimiter) => firstLine.split(delimiter).length);
  return DELIMITERS[counts.indexOf(Math.max(...counts))]!;
}

/** Reads quoted cells, doubled quotes and line breaks inside quotes. Blank rows are dropped. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let isQuoted = false;

  const endCell = () => {
    row.push(cell.trim());
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]!;
    if (isQuoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else isQuoted = false;
    } else if (char === '"' && cell.trim() === "") {
      cell = "";
      isQuoted = true;
    } else if (char === delimiter) endCell();
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      endRow();
    } else cell += char;
  }
  endRow();
  return rows;
}
