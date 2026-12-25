import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPercent,
  applyScientificOp,
  chooseOperator,
  clearCalculator,
  createCalculatorState,
  evaluateEquals,
  evaluateSpotlightMath,
  inputDecimal,
  inputDigit,
  toggleSign,
} from './calculator';

test('performs basic addition, chained operations, and records history', () => {
  let s = createCalculatorState();
  s = inputDigit(s, '1');
  s = inputDigit(s, '2');
  s = chooseOperator(s, '+');
  s = inputDigit(s, '8');
  s = evaluateEquals(s);
  assert.equal(s.display, '20');
  assert.equal(s.history.length, 1);
  assert.equal(s.history[0].result, '20');

  s = chooseOperator(s, '×');
  s = inputDigit(s, '3');
  s = evaluateEquals(s);
  assert.equal(s.display, '60');
  assert.equal(s.history.length, 2);
});

test('handles decimals, sign toggle, percentage, and scientific ops', () => {
  let s = createCalculatorState();
  s = inputDigit(s, '5');
  s = inputDecimal(s);
  s = inputDecimal(s);
  s = inputDigit(s, '5');
  assert.equal(s.display, '5.5');

  s = toggleSign(s);
  assert.equal(s.display, '-5.5');

  s = applyPercent(s);
  assert.equal(s.display, '-0.055');

  s = clearCalculator();
  s = inputDigit(s, '9');
  s = applyScientificOp(s, 'sqrt');
  assert.equal(s.display, '3');

  s = applyScientificOp(s, 'sq');
  assert.equal(s.display, '9');
});

test('handles division by zero and Spotlight math evaluation', () => {
  let s = createCalculatorState();
  s = inputDigit(s, '9');
  s = chooseOperator(s, '÷');
  s = inputDigit(s, '0');
  s = evaluateEquals(s);
  assert.equal(s.display, 'Error');
  assert.equal(s.error, true);

  s = inputDigit(s, '4');
  assert.equal(s.display, '4');
  assert.equal(s.error, false);

  assert.equal(evaluateSpotlightMath('24 * 15'), '360');
  assert.equal(evaluateSpotlightMath('(10 + 5) / 3'), '5');
  assert.equal(evaluateSpotlightMath('hello'), null);
});
