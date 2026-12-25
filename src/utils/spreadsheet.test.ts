import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateCell,
  evaluateFormula,
  extractChartData,
  type SheetTab,
} from './spreadsheet';

test('evaluates SUM, AVERAGE, MIN, MAX ranges and arithmetic expressions', () => {
  const cells = {
    A1: { raw: 'Item' },
    B1: { raw: 'Revenue' },
    A2: { raw: 'Q1' },
    B2: { raw: '100' },
    A3: { raw: 'Q2' },
    B3: { raw: '200' },
    A4: { raw: 'Q3' },
    B4: { raw: '300' },
    A5: { raw: 'Q4' },
    B5: { raw: '400' },
    B6: { raw: '=SUM(B2:B5)' },
    B7: { raw: '=AVERAGE(B2:B5)' },
    B8: { raw: '=MIN(B2:B5)' },
    B9: { raw: '=MAX(B2:B5)' },
    B10: { raw: '=(B5 - B2) / 3' },
    B11: { raw: '=B2 * 2 + 50' },
  };

  assert.equal(evaluateCell('B6', cells), '1000');
  assert.equal(evaluateCell('B7', cells), '250');
  assert.equal(evaluateCell('B8', cells), '100');
  assert.equal(evaluateCell('B9', cells), '400');
  assert.equal(evaluateCell('B10', cells), '100');
  assert.equal(evaluateCell('B11', cells), '250');
});

test('handles divide-by-zero, circular references, and currency formatting', () => {
  const cells = {
    A1: { raw: '$1,200' },
    A2: { raw: '$300' },
    A3: { raw: '=SUM(A1:A2)' },
    B1: { raw: '=10 / 0' },
    C1: { raw: '=C2' },
    C2: { raw: '=C1' },
  };

  assert.equal(evaluateCell('A3', cells), '1500');
  assert.equal(evaluateCell('B1', cells), '#DIV/0!');
  assert.equal(evaluateCell('C1', cells), '#REF!');
  assert.equal(evaluateFormula('=SUM(A1:A2) * 2', cells), '3000');
});

test('extracts bar chart data excluding header and total rows', () => {
  const sheet: SheetTab = {
    id: 's1',
    name: 'Revenue',
    rows: 6,
    cols: 3,
    headerRowBold: true,
    cells: {
      A1: { raw: 'Quarter' },
      B1: { raw: 'Revenue' },
      A2: { raw: 'Q1' },
      B2: { raw: '120' },
      A3: { raw: 'Q2' },
      B3: { raw: '240' },
      A4: { raw: 'Total' },
      B4: { raw: '=SUM(B2:B3)' },
      A5: { raw: 'Average' },
      B5: { raw: '=AVERAGE(B2:B3)' },
    },
  };

  const chart = extractChartData(sheet);
  assert.deepEqual(chart, [
    { label: 'Q1', value: 120 },
    { label: 'Q2', value: 240 },
  ]);
});
