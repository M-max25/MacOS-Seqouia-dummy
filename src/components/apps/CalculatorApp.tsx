import React, { useEffect, useRef, useState } from 'react';
import { History, Sparkles } from 'lucide-react';
import {
  applyPercent,
  applyScientificOp,
  backspaceDigit,
  chooseOperator,
  clearCalculator,
  createCalculatorState,
  evaluateEquals,
  inputConstant,
  inputDecimal,
  inputDigit,
  toggleSign,
  type CalcOperator,
  type ScientificOp,
} from '../../utils/calculator';
import {
  siriAutomationBus,
  type CalculatorKey,
  type SiriAutomationTask,
} from '../../utils/siriAutomation';

interface CalculatorAppProps {
  automationTask?: SiriAutomationTask | null;
  onAutomationStep?: (runId: number, stepIndex: number) => void;
  onAutomationDone?: (runId: number) => void;
}

export function CalculatorApp({
  automationTask,
  onAutomationStep,
  onAutomationDone,
}: CalculatorAppProps = {}) {
  const [calc, setCalc] = useState(createCalculatorState);
  const [scientific, setScientific] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [pressedKey, setPressedKey] = useState<CalculatorKey | null>(null);
  const handledRunIdRef = useRef<number>(0);

  // Visible Siri sequential button-press animation
  useEffect(() => {
    if (!automationTask || automationTask.kind !== 'calculator_eval') return;
    if (handledRunIdRef.current === automationTask.runId) return;
    handledRunIdRef.current = automationTask.runId;

    const { runId, keys } = automationTask;
    if (siriAutomationBus.isCancelled(runId) || keys.length === 0) return;

    const unsubCancel = siriAutomationBus.onCancel(() => {
      setPressedKey(null);
    });

    setShowHistory(false);
    setCalc((s) => clearCalculator(true, s));
    onAutomationStep?.(runId, 1);

    let idx = 0;
    const pressNext = () => {
      if (siriAutomationBus.isCancelled(runId)) {
        setPressedKey(null);
        return;
      }
      const key = keys[idx];
      setPressedKey(key);

      if (key >= '0' && key <= '9') {
        setCalc((s) => inputDigit(s, key));
      } else if (key === '.') {
        setCalc((s) => inputDecimal(s));
      } else if (key === '+' || key === '-' || key === '×' || key === '÷') {
        setCalc((s) => chooseOperator(s, key));
      } else if (key === '=') {
        onAutomationStep?.(runId, 2);
        setCalc((s) => evaluateEquals(s));
      } else if (key === 'AC') {
        setCalc((s) => clearCalculator(true, s));
      }

      idx += 1;
      if (idx < keys.length) {
        siriAutomationBus.schedule(runId, 145, pressNext);
      } else {
        siriAutomationBus.schedule(runId, 260, () => {
          setPressedKey(null);
          onAutomationDone?.(runId);
        });
      }
    };

    siriAutomationBus.schedule(runId, 120, pressNext);

    return () => {
      unsubCancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [automationTask?.runId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key >= '0' && e.key <= '9') {
      setCalc((s) => inputDigit(s, e.key));
    } else if (e.key === '.') {
      setCalc((s) => inputDecimal(s));
    } else if (e.key === '+') {
      setCalc((s) => chooseOperator(s, '+'));
    } else if (e.key === '-') {
      setCalc((s) => chooseOperator(s, '-'));
    } else if (e.key === '*') {
      setCalc((s) => chooseOperator(s, '×'));
    } else if (e.key === '/') {
      e.preventDefault();
      setCalc((s) => chooseOperator(s, '÷'));
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      setCalc((s) => evaluateEquals(s));
    } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
      setCalc((s) => clearCalculator(true, s));
    } else if (e.key === 'Backspace') {
      setCalc((s) => backspaceDigit(s));
    }
  };

  const opActive = (op: CalcOperator) =>
    calc.pendingOperator === op && calc.waitingForOperand;

  const flashClass = (key: CalculatorKey) =>
    pressedKey === key
      ? 'scale-95 ring-2 ring-white brightness-150 shadow-[0_0_16px_rgba(255,255,255,0.65)]'
      : '';

  const btnBase = `${
    scientific ? 'h-9 text-sm' : 'h-12 text-lg'
  } rounded-full font-medium flex items-center justify-center transition-all duration-100 active:scale-95 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60`;

  const utilBtn = `${btnBase} bg-[#A5A5A5] hover:bg-[#BDBDBD] text-black`;
  const numBtn = `${btnBase} bg-[#333333] hover:bg-[#4A4A4A] text-white`;
  const opBtn = (op: CalcOperator) =>
    `${btnBase} ${
      opActive(op)
        ? 'bg-white text-[#FF9F0A]'
        : 'bg-[#FF9F0A] hover:bg-[#FFB340] text-white'
    } ${flashClass(op)}`;

  const sciButtons: Array<{ label: string; op?: ScientificOp; constant?: number }> = [
    { label: 'x²', op: 'sq' },
    { label: 'x³', op: 'cube' },
    { label: '√x', op: 'sqrt' },
    { label: '1/x', op: 'inv' },
    { label: 'sin', op: 'sin' },
    { label: 'cos', op: 'cos' },
    { label: 'tan', op: 'tan' },
    { label: 'ln', op: 'ln' },
    { label: 'log₁₀', op: 'log10' },
    { label: 'π', constant: Math.PI },
    { label: 'e', constant: Math.E },
  ];

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="h-full w-full bg-[#1C1C1E] text-white p-3 flex flex-col justify-between focus:outline-none select-none overflow-hidden"
    >
      {/* Top Mode & History Bar */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <button
          type="button"
          onClick={() => setScientific((v) => !v)}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors ${
            scientific
              ? 'bg-[#FF9F0A] text-white'
              : 'bg-white/10 hover:bg-white/15 text-white/80'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          <span>{scientific ? 'Scientific' : 'Standard'}</span>
        </button>

        <button
          type="button"
          aria-label="Toggle calculation history"
          onClick={() => setShowHistory((v) => !v)}
          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors ${
            showHistory
              ? 'bg-white text-black'
              : 'bg-white/10 hover:bg-white/15 text-white/80'
          }`}
        >
          <History className="w-3 h-3" />
          <span>History</span>
        </button>
      </div>

      {showHistory ? (
        <div className="flex-1 my-2 rounded-xl bg-[#262629] p-2.5 overflow-y-auto mac-scroll">
          <div className="text-[11px] font-semibold text-white/50 mb-2">
            Recent Calculations
          </div>
          {calc.history.length === 0 ? (
            <div className="text-xs text-white/40 py-8 text-center">
              No calculations yet
            </div>
          ) : (
            <div className="space-y-1.5">
              {calc.history.map((item) => (
                <div
                  key={item.id}
                  className="p-2 rounded-lg bg-white/5 flex items-center justify-between text-xs tabular-nums"
                >
                  <span className="text-white/60 truncate mr-2">{item.expression}</span>
                  <span className="font-semibold text-[#FF9F0A]">{item.result}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Display */}
          <div className="flex flex-col items-end justify-end pt-1 pb-2 px-1">
            <div className="text-[11px] text-white/45 h-4 tabular-nums truncate max-w-full">
              {calc.lastExpression}
            </div>
            <div
              data-testid="calc-display"
              className={`${
                scientific ? 'text-3xl' : 'text-5xl'
              } font-light tracking-tight tabular-nums truncate max-w-full mt-0.5`}
            >
              {calc.display}
            </div>
          </div>

          {/* Scientific Row */}
          {scientific && (
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {sciButtons.map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => {
                    if (btn.op) {
                      setCalc((s) => applyScientificOp(s, btn.op!));
                    } else if (btn.constant !== undefined) {
                      setCalc((s) => inputConstant(s, btn.constant!));
                    }
                  }}
                  className="h-7 rounded-lg bg-[#2C2C2E] hover:bg-[#3A3A3C] text-[11px] font-medium transition-colors"
                >
                  {btn.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCalc((s) => backspaceDigit(s))}
                className="h-7 rounded-lg bg-[#2C2C2E] hover:bg-[#3A3A3C] text-[11px] font-medium transition-colors"
              >
                ⌫
              </button>
            </div>
          )}

          {/* Standard Keypad */}
          <div className={`grid grid-cols-4 ${scientific ? 'gap-1.5' : 'gap-2.5'}`}>
            <button
              type="button"
              className={utilBtn}
              onClick={() => setCalc((s) => clearCalculator(true, s))}
            >
              {calc.display === '0' && calc.accumulator === null ? 'AC' : 'C'}
            </button>
            <button
              type="button"
              aria-label="Toggle sign"
              className={utilBtn}
              onClick={() => setCalc((s) => toggleSign(s))}
            >
              ±
            </button>
            <button
              type="button"
              aria-label="Percent"
              className={utilBtn}
              onClick={() => setCalc((s) => applyPercent(s))}
            >
              %
            </button>
            <button
              type="button"
              aria-label="Divide"
              className={opBtn('÷')}
              onClick={() => setCalc((s) => chooseOperator(s, '÷'))}
            >
              ÷
            </button>

            {['7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                data-pressed={pressedKey === d ? 'true' : undefined}
                className={`${numBtn} ${flashClass(d as CalculatorKey)}`}
                onClick={() => setCalc((s) => inputDigit(s, d))}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              aria-label="Multiply"
              data-pressed={pressedKey === '×' ? 'true' : undefined}
              className={opBtn('×')}
              onClick={() => setCalc((s) => chooseOperator(s, '×'))}
            >
              ×
            </button>

            {['4', '5', '6'].map((d) => (
              <button
                key={d}
                type="button"
                data-pressed={pressedKey === d ? 'true' : undefined}
                className={`${numBtn} ${flashClass(d as CalculatorKey)}`}
                onClick={() => setCalc((s) => inputDigit(s, d))}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              aria-label="Subtract"
              data-pressed={pressedKey === '-' ? 'true' : undefined}
              className={opBtn('-')}
              onClick={() => setCalc((s) => chooseOperator(s, '-'))}
            >
              −
            </button>

            {['1', '2', '3'].map((d) => (
              <button
                key={d}
                type="button"
                data-pressed={pressedKey === d ? 'true' : undefined}
                className={`${numBtn} ${flashClass(d as CalculatorKey)}`}
                onClick={() => setCalc((s) => inputDigit(s, d))}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              aria-label="Add"
              data-pressed={pressedKey === '+' ? 'true' : undefined}
              className={opBtn('+')}
              onClick={() => setCalc((s) => chooseOperator(s, '+'))}
            >
              +
            </button>

            <button
              type="button"
              data-pressed={pressedKey === '0' ? 'true' : undefined}
              className={`${numBtn} ${flashClass('0')} col-span-2 justify-start pl-5`}
              onClick={() => setCalc((s) => inputDigit(s, '0'))}
            >
              0
            </button>
            <button
              type="button"
              aria-label="Decimal point"
              data-pressed={pressedKey === '.' ? 'true' : undefined}
              className={`${numBtn} ${flashClass('.')}`}
              onClick={() => setCalc((s) => inputDecimal(s))}
            >
              .
            </button>
            <button
              type="button"
              aria-label="Equals"
              data-pressed={pressedKey === '=' ? 'true' : undefined}
              className={`${btnBase} text-lg bg-[#FF9F0A] hover:bg-[#FFB340] text-white ${flashClass('=')}`}
              onClick={() => setCalc((s) => evaluateEquals(s))}
            >
              =
            </button>
          </div>
        </>
      )}
    </div>
  );
}
