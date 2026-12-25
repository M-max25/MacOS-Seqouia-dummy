export interface SheetCell {
  raw: string;
  fill?: string;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface SheetTab {
  id: string;
  name: string;
  rows: number;
  cols: number;
  cells: Record<string, SheetCell>; // key e.g. "A1"
  headerRowBold: boolean;
}

export interface BarDatum {
  label: string;
  value: number;
}

export function colIndexToLetter(index: number): string {
  let n = index;
  let result = '';
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

export function letterToColIndex(letters: string): number {
  let idx = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    const code = upper.charCodeAt(i);
    if (code < 65 || code > 90) return -1;
    idx = idx * 26 + (code - 64);
  }
  return idx - 1;
}

export function cellKey(col: number, row: number): string {
  return `${colIndexToLetter(col)}${row + 1}`;
}

export function parseCellKey(key: string): { col: number; row: number } | null {
  const match = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(key.trim());
  if (!match) return null;
  const col = letterToColIndex(match[1]);
  const row = parseInt(match[2], 10) - 1;
  if (col < 0 || row < 0) return null;
  return { col, row };
}

export function expandRange(startRef: string, endRef: string): string[] {
  const a = parseCellKey(startRef);
  const b = parseCellKey(endRef);
  if (!a || !b) return [];
  const minCol = Math.min(a.col, b.col);
  const maxCol = Math.max(a.col, b.col);
  const minRow = Math.min(a.row, b.row);
  const maxRow = Math.max(a.row, b.row);
  const keys: string[] = [];
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      keys.push(cellKey(c, r));
    }
  }
  return keys;
}

function parseNumericValue(val: string): number | null {
  const cleaned = val.trim().replace(/[$,%\s,]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function tokenizeArithmetic(expr: string): string[] | null {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if ('+-*/()'.includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }
    if (/[\d.]/.test(ch)) {
      let numStr = '';
      while (i < expr.length && /[\d.]/.test(expr[i])) {
        numStr += expr[i++];
      }
      tokens.push(numStr);
      continue;
    }
    return null;
  }
  return tokens;
}

function evalArithmeticTokens(tokens: string[]): number | null {
  let pos = 0;

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;
    while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
      const op = tokens[pos++];
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left === null) return null;
    while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
      const op = tokens[pos++];
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/') {
        if (right === 0) return NaN;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  };

  const parseFactor = (): number | null => {
    if (pos >= tokens.length) return null;
    const tok = tokens[pos];
    if (tok === '-') {
      pos++;
      const v = parseFactor();
      return v === null ? null : -v;
    }
    if (tok === '+') {
      pos++;
      return parseFactor();
    }
    if (tok === '(') {
      pos++;
      const v = parseExpression();
      if (v === null || tokens[pos] !== ')') return null;
      pos++;
      return v;
    }
    const num = Number(tok);
    if (!Number.isFinite(num)) return null;
    pos++;
    return num;
  };

  const result = parseExpression();
  if (result === null || pos !== tokens.length) return null;
  return result;
}

function extractArgValues(
  argStr: string,
  cells: Record<string, SheetCell>,
  visited: Set<string>
): number[] {
  const parts = argStr.split(',').map((p) => p.trim()).filter(Boolean);
  const nums: number[] = [];

  for (const part of parts) {
    if (part.includes(':')) {
      const [s, e] = part.split(':');
      const keys = expandRange(s, e);
      for (const k of keys) {
        const evaluated = evaluateCell(k, cells, new Set(visited));
        const n = parseNumericValue(evaluated);
        if (n !== null) nums.push(n);
      }
    } else if (parseCellKey(part)) {
      const evaluated = evaluateCell(part.toUpperCase(), cells, new Set(visited));
      const n = parseNumericValue(evaluated);
      if (n !== null) nums.push(n);
    } else {
      const n = parseNumericValue(part);
      if (n !== null) nums.push(n);
    }
  }
  return nums;
}

export function formatComputedNumber(num: number): string {
  if (!Number.isFinite(num)) return '#DIV/0!';
  if (Math.abs(num) >= 1e12) return num.toExponential(2);
  const rounded = Math.round(num * 10000) / 10000;
  return Number.isInteger(rounded) ? String(rounded) : String(Number(rounded.toFixed(2)));
}

export function evaluateFormula(
  rawFormula: string,
  cells: Record<string, SheetCell>,
  visited: Set<string> = new Set()
): string {
  const trimmed = rawFormula.trim();
  if (!trimmed.startsWith('=')) return rawFormula;

  const body = trimmed.slice(1).trim();
  if (!body) return '';

  // Replace aggregate functions like SUM(A1:A5), AVERAGE(...), MIN(...), MAX(...)
  const withFunctions = body.replace(
    /\b(SUM|AVERAGE|AVG|MIN|MAX)\s*\(([^()]*)\)/gi,
    (_match, fnName: string, args: string) => {
      const vals = extractArgValues(args, cells, visited);
      const fn = fnName.toUpperCase();
      if (fn === 'SUM') {
        return String(vals.reduce((acc, v) => acc + v, 0));
      }
      if (fn === 'AVERAGE' || fn === 'AVG') {
        if (vals.length === 0) return '0';
        return String(vals.reduce((acc, v) => acc + v, 0) / vals.length);
      }
      if (fn === 'MIN') {
        return vals.length === 0 ? '0' : String(Math.min(...vals));
      }
      if (fn === 'MAX') {
        return vals.length === 0 ? '0' : String(Math.max(...vals));
      }
      return '0';
    }
  );

  // Replace individual cell references like A1, B3
  let circularOrError = false;
  const resolved = withFunctions.replace(/\$?[A-Za-z]+\$?\d+/g, (ref) => {
    const parsed = parseCellKey(ref);
    if (!parsed) return ref;
    const key = cellKey(parsed.col, parsed.row);
    if (visited.has(key)) {
      circularOrError = true;
      return '0';
    }
    const evaluated = evaluateCell(key, cells, new Set(visited));
    if (evaluated.startsWith('#')) {
      circularOrError = true;
      return '0';
    }
    const num = parseNumericValue(evaluated);
    return num === null ? '0' : String(num);
  });

  if (circularOrError) return '#REF!';

  const tokens = tokenizeArithmetic(resolved);
  if (!tokens) return '#ERR!';

  const result = evalArithmeticTokens(tokens);
  if (result === null) return '#ERR!';
  if (Number.isNaN(result) || !Number.isFinite(result)) return '#DIV/0!';
  return formatComputedNumber(result);
}

export function evaluateCell(
  key: string,
  cells: Record<string, SheetCell>,
  visited: Set<string> = new Set()
): string {
  const upperKey = key.toUpperCase();
  const cell = cells[upperKey];
  if (!cell) return '';
  if (!cell.raw.trim().startsWith('=')) return cell.raw;
  if (visited.has(upperKey)) return '#CYCLE!';
  visited.add(upperKey);
  return evaluateFormula(cell.raw, cells, visited);
}

/**
 * Extracts bar chart data from the first label column (A) and first numeric data column (B),
 * skipping header row 0 and formula total rows whose label starts with "Total" or "Average".
 */
export function extractChartData(sheet: SheetTab): BarDatum[] {
  const data: BarDatum[] = [];
  for (let r = 1; r < sheet.rows; r++) {
    const labelRaw = evaluateCell(cellKey(0, r), sheet.cells).trim();
    if (!labelRaw) continue;
    const lower = labelRaw.toLowerCase();
    if (
      lower.startsWith('total') ||
      lower.startsWith('average') ||
      lower.startsWith('avg') ||
      lower.startsWith('max') ||
      lower.startsWith('min')
    ) {
      continue;
    }
    const valueRaw = evaluateCell(cellKey(1, r), sheet.cells);
    const num = parseNumericValue(valueRaw);
    if (num !== null && num >= 0) {
      data.push({ label: labelRaw, value: num });
    }
  }
  return data;
}
