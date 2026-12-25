import type { AppId } from '../types/os';

export type AutomationStepStatus = 'pending' | 'active' | 'done' | 'cancelled';

export interface AutomationStep {
  id: string;
  label: string;
  status: AutomationStepStatus;
}

export interface AutomationState {
  active: boolean;
  runId: number;
  appId: AppId | null;
  steps: AutomationStep[];
  currentStepIndex: number;
  finished: boolean;
  cancelled: boolean;
}

export type CalculatorKey =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '.'
  | '+'
  | '-'
  | '×'
  | '÷'
  | '='
  | 'AC';

export type SiriAutomationTask =
  | {
      kind: 'safari_type';
      runId: number;
      text: string;
      mode: 'search' | 'url';
      targetUrl?: string;
    }
  | {
      kind: 'notes_write';
      runId: number;
      title: string;
      content: string;
    }
  | {
      kind: 'textedit_write';
      runId: number;
      fileId: string;
      content: string;
    }
  | {
      kind: 'terminal_run';
      runId: number;
      command: string;
    }
  | {
      kind: 'calculator_eval';
      runId: number;
      expression: string;
      keys: CalculatorKey[];
    };

export const IDLE_AUTOMATION_STATE: AutomationState = {
  active: false,
  runId: 0,
  appId: null,
  steps: [],
  currentStepIndex: -1,
  finished: false,
  cancelled: false,
};

/**
 * Converts a natural-language arithmetic expression (e.g. "25 times 4", "12 + 3.5",
 * "100 / 4") into a sequence of Calculator button presses ending with "=".
 */
export function normalizeExpressionToCalcKeys(raw: string): CalculatorKey[] {
  const cleaned = raw
    .toLowerCase()
    .replace(/\?+$/, '')
    .replace(/\b(?:times|multiplied\s+by|multiply\s+by)\b|[*x×]/gi, ' × ')
    .replace(/\b(?:divided\s+by|divide\s+by|over)\b|[/÷]/gi, ' ÷ ')
    .replace(/\b(?:plus|add)\b/gi, ' + ')
    .replace(/\b(?:minus|subtract)\b|[−–—]/gi, ' - ')
    .replace(/[^0-9.+\-×÷\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];

  const keys: CalculatorKey[] = [];
  for (const ch of cleaned) {
    if (ch === ' ') continue;
    if (
      (ch >= '0' && ch <= '9') ||
      ch === '.' ||
      ch === '+' ||
      ch === '-' ||
      ch === '×' ||
      ch === '÷'
    ) {
      keys.push(ch as CalculatorKey);
    }
  }

  // Must contain at least one digit and one operator, or multiple digits
  const hasDigit = keys.some((k) => k >= '0' && k <= '9');
  if (!hasDigit) return [];

  // Drop trailing operator before pressing "="
  while (
    keys.length > 0 &&
    (keys[keys.length - 1] === '+' ||
      keys[keys.length - 1] === '-' ||
      keys[keys.length - 1] === '×' ||
      keys[keys.length - 1] === '÷')
  ) {
    keys.pop();
  }

  if (keys.length === 0) return [];
  if (keys[keys.length - 1] !== '=') {
    keys.push('=');
  }
  return keys;
}

/**
 * Lightweight shared cancellation-aware timer registry for Siri multi-step OS automations.
 * Guarantees zero dangling timers when a sequence is cancelled or superseded.
 */
class SiriAutomationBus {
  private currentRunId = 0;
  private timers = new Set<number>();
  private cancelListeners = new Set<(runId: number) => void>();

  nextRunId(): number {
    this.cancel();
    this.currentRunId += 1;
    return this.currentRunId;
  }

  getActiveRunId(): number {
    return this.currentRunId;
  }

  isCancelled(runId: number): boolean {
    return runId !== this.currentRunId;
  }

  schedule(runId: number, delayMs: number, fn: () => void): number | null {
    if (this.isCancelled(runId) || typeof window === 'undefined') return null;
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      if (!this.isCancelled(runId)) {
        fn();
      }
    }, delayMs);
    this.timers.add(id);
    return id;
  }

  cancel(): void {
    const cancelledId = this.currentRunId;
    this.currentRunId += 1;
    this.timers.forEach((id) => {
      if (typeof window !== 'undefined') {
        window.clearTimeout(id);
      }
    });
    this.timers.clear();
    this.cancelListeners.forEach((listener) => listener(cancelledId));
  }

  onCancel(listener: (runId: number) => void): () => void {
    this.cancelListeners.add(listener);
    return () => {
      this.cancelListeners.delete(listener);
    };
  }
}

export const siriAutomationBus = new SiriAutomationBus();

export function buildAutomationSteps(labels: string[]): AutomationStep[] {
  return labels.map((label, idx) => ({
    id: `step-${idx}`,
    label,
    status: idx === 0 ? 'active' : 'pending',
  }));
}

export function advanceAutomationSteps(
  steps: AutomationStep[],
  activeIndex: number
): AutomationStep[] {
  return steps.map((step, idx) => ({
    ...step,
    status: idx < activeIndex ? 'done' : idx === activeIndex ? 'active' : 'pending',
  }));
}

export function completeAllAutomationSteps(steps: AutomationStep[]): AutomationStep[] {
  return steps.map((step) => ({ ...step, status: 'done' }));
}

export function cancelAutomationSteps(steps: AutomationStep[]): AutomationStep[] {
  return steps.map((step) => ({
    ...step,
    status: step.status === 'done' ? 'done' : 'cancelled',
  }));
}

/**
 * Generates clean built-in Apple / Safari Search mock data for zero-broken-iframe browsing.
 */
export function isAppleQueryOrUrl(raw: string): boolean {
  const lower = raw.trim().toLowerCase();
  if (!lower) return false;
  if (lower === 'apple' || lower === 'apple.com' || lower === 'www.apple.com') return true;
  if (lower.startsWith('https://apple.com') || lower.startsWith('https://www.apple.com')) {
    return true;
  }
  if (lower.startsWith('http://apple.com') || lower.startsWith('http://www.apple.com')) {
    return true;
  }
  return false;
}

export function buildSearchResultUrl(query: string): string {
  return `safari://search/${encodeURIComponent(query.trim())}`;
}
