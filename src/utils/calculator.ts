export type CalcOperator = '+' | '-' | '×' | '÷';
export type ScientificOp = 'sq' | 'cube' | 'sqrt' | 'sin' | 'cos' | 'tan' | 'ln' | 'log10' | 'inv';

export interface CalculatorHistoryItem {
  id: string;
  expression: string;
  result: string;
}

export interface CalculatorState {
  display: string;
  accumulator: number | null;
  pendingOperator: CalcOperator | null;
  waitingForOperand: boolean;
  lastExpression: string;
  error: boolean;
  history: CalculatorHistoryItem[];
}

export function createCalculatorState(): CalculatorState {
  return {
    display: '0',
    accumulator: null,
    pendingOperator: null,
    waitingForOperand: false,
    lastExpression: '',
    error: false,
    history: [],
  };
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return 'Error';
  }
  const rounded = parseFloat(value.toPrecision(12));
  const str = String(rounded);
  if (str.length > 12) {
    return rounded.toExponential(6);
  }
  return str;
}

function compute(left: number, right: number, op: CalcOperator): number | null {
  switch (op) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '×':
      return left * right;
    case '÷':
      if (right === 0) return null;
      return left / right;
  }
}

export function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.error) {
    return {
      ...createCalculatorState(),
      history: state.history,
      display: digit,
    };
  }
  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit,
      waitingForOperand: false,
    };
  }
  if (state.display === '0') {
    return {
      ...state,
      display: digit,
    };
  }
  if (state.display.replace('-', '').replace('.', '').length >= 10) {
    return state;
  }
  return {
    ...state,
    display: state.display + digit,
  };
}

export function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.error) {
    return {
      ...createCalculatorState(),
      history: state.history,
      display: '0.',
    };
  }
  if (state.waitingForOperand) {
    return {
      ...state,
      display: '0.',
      waitingForOperand: false,
    };
  }
  if (state.display.includes('.')) {
    return state;
  }
  return {
    ...state,
    display: state.display + '.',
  };
}

export function inputConstant(state: CalculatorState, value: number): CalculatorState {
  return {
    ...state,
    display: formatNumber(value),
    waitingForOperand: false,
    error: false,
  };
}

export function chooseOperator(
  state: CalculatorState,
  nextOperator: CalcOperator
): CalculatorState {
  if (state.error) {
    return state;
  }
  const currentValue = parseFloat(state.display);

  if (state.accumulator === null) {
    return {
      ...state,
      accumulator: currentValue,
      pendingOperator: nextOperator,
      waitingForOperand: true,
      lastExpression: `${formatNumber(currentValue)} ${nextOperator}`,
    };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      pendingOperator: nextOperator,
      lastExpression: `${formatNumber(state.accumulator)} ${nextOperator}`,
    };
  }

  const op = state.pendingOperator ?? nextOperator;
  const result = compute(state.accumulator, currentValue, op);
  if (result === null) {
    return {
      ...createCalculatorState(),
      history: state.history,
      display: 'Error',
      error: true,
      lastExpression: `${formatNumber(state.accumulator)} ${op} ${formatNumber(currentValue)}`,
    };
  }

  return {
    ...state,
    display: formatNumber(result),
    accumulator: result,
    pendingOperator: nextOperator,
    waitingForOperand: true,
    lastExpression: `${formatNumber(result)} ${nextOperator}`,
    error: false,
  };
}

export function evaluateEquals(state: CalculatorState): CalculatorState {
  if (state.error || state.pendingOperator === null || state.accumulator === null) {
    return state;
  }
  const currentValue = parseFloat(state.display);
  const result = compute(state.accumulator, currentValue, state.pendingOperator);
  const expr = `${formatNumber(state.accumulator)} ${state.pendingOperator} ${formatNumber(currentValue)}`;

  if (result === null) {
    return {
      ...createCalculatorState(),
      history: state.history,
      display: 'Error',
      error: true,
      lastExpression: `${expr} =`,
    };
  }

  const formatted = formatNumber(result);
  return {
    display: formatted,
    accumulator: null,
    pendingOperator: null,
    waitingForOperand: true,
    lastExpression: `${expr} =`,
    error: false,
    history: [
      { id: `h-${Date.now()}-${state.history.length}`, expression: expr, result: formatted },
      ...state.history.slice(0, 14),
    ],
  };
}

export function applyScientificOp(
  state: CalculatorState,
  op: ScientificOp
): CalculatorState {
  if (state.error) return state;
  const val = parseFloat(state.display);
  let next: number | null = null;
  let label = '';

  switch (op) {
    case 'sq':
      next = val * val;
      label = `(${formatNumber(val)})²`;
      break;
    case 'cube':
      next = val * val * val;
      label = `(${formatNumber(val)})³`;
      break;
    case 'sqrt':
      next = val < 0 ? null : Math.sqrt(val);
      label = `√(${formatNumber(val)})`;
      break;
    case 'sin':
      next = Math.sin((val * Math.PI) / 180);
      label = `sin(${formatNumber(val)}°)`;
      break;
    case 'cos':
      next = Math.cos((val * Math.PI) / 180);
      label = `cos(${formatNumber(val)}°)`;
      break;
    case 'tan':
      next = Math.tan((val * Math.PI) / 180);
      label = `tan(${formatNumber(val)}°)`;
      break;
    case 'ln':
      next = val <= 0 ? null : Math.log(val);
      label = `ln(${formatNumber(val)})`;
      break;
    case 'log10':
      next = val <= 0 ? null : Math.log10(val);
      label = `log(${formatNumber(val)})`;
      break;
    case 'inv':
      next = val === 0 ? null : 1 / val;
      label = `1/(${formatNumber(val)})`;
      break;
  }

  if (next === null || !Number.isFinite(next)) {
    return {
      ...state,
      display: 'Error',
      error: true,
      lastExpression: label,
    };
  }

  const formatted = formatNumber(next);
  return {
    ...state,
    display: formatted,
    waitingForOperand: true,
    lastExpression: `${label} =`,
    error: false,
    history: [
      { id: `h-${Date.now()}-${state.history.length}`, expression: label, result: formatted },
      ...state.history.slice(0, 14),
    ],
  };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.error || state.display === '0') {
    return state;
  }
  const next = state.display.startsWith('-')
    ? state.display.slice(1)
    : '-' + state.display;
  return {
    ...state,
    display: next,
  };
}

export function applyPercent(state: CalculatorState): CalculatorState {
  if (state.error) {
    return state;
  }
  const val = parseFloat(state.display);
  return {
    ...state,
    display: formatNumber(val / 100),
  };
}

export function clearCalculator(preserveHistory = false, current?: CalculatorState): CalculatorState {
  const base = createCalculatorState();
  if (preserveHistory && current) {
    return { ...base, history: current.history };
  }
  return base;
}

export function backspaceDigit(state: CalculatorState): CalculatorState {
  if (state.error || state.waitingForOperand) {
    return state;
  }
  if (state.display.length <= 1 || (state.display.length === 2 && state.display.startsWith('-'))) {
    return { ...state, display: '0' };
  }
  return { ...state, display: state.display.slice(0, -1) };
}

/**
 * Safely evaluates simple Spotlight arithmetic expressions like "24 * 15" or "(10 + 5) / 3".
 * Uses a recursive-descent parser (no eval / Function constructor).
 */
export function evaluateSpotlightMath(raw: string): string | null {
  const cleaned = raw.trim().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!cleaned || !/^[0-9+\-*/().\s]+$/.test(cleaned)) {
    return null;
  }
  if (!/[+\-*/]/.test(cleaned)) {
    return null;
  }

  let idx = 0;
  const skipWs = () => {
    while (idx < cleaned.length && cleaned[idx] === ' ') idx++;
  };

  const parseExpr = (): number => {
    let left = parseTerm();
    while (true) {
      skipWs();
      const ch = cleaned[idx];
      if (ch === '+' || ch === '-') {
        idx++;
        const right = parseTerm();
        left = ch === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (true) {
      skipWs();
      const ch = cleaned[idx];
      if (ch === '*' || ch === '/') {
        idx++;
        const right = parseFactor();
        if (ch === '/' && right === 0) return NaN;
        left = ch === '*' ? left * right : left / right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseFactor = (): number => {
    skipWs();
    if (cleaned[idx] === '+') {
      idx++;
      return parseFactor();
    }
    if (cleaned[idx] === '-') {
      idx++;
      return -parseFactor();
    }
    if (cleaned[idx] === '(') {
      idx++;
      const val = parseExpr();
      skipWs();
      if (cleaned[idx] !== ')') return NaN;
      idx++;
      return val;
    }
    const start = idx;
    let dots = 0;
    while (idx < cleaned.length && ((cleaned[idx] >= '0' && cleaned[idx] <= '9') || cleaned[idx] === '.')) {
      if (cleaned[idx] === '.') dots++;
      idx++;
    }
    if (start === idx || dots > 1) return NaN;
    return parseFloat(cleaned.slice(start, idx));
  };

  const val = parseExpr();
  skipWs();
  if (idx !== cleaned.length || !Number.isFinite(val)) {
    return null;
  }
  return formatNumber(val);
}
