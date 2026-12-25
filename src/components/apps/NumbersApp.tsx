import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bold,
  Minus,
  PanelRight,
  Plus,
} from 'lucide-react';
import {
  cellKey,
  colIndexToLetter,
  evaluateCell,
  extractChartData,
  type SheetTab,
} from '../../utils/spreadsheet';

const INITIAL_SHEETS: SheetTab[] = [
  {
    id: 'sheet-budget',
    name: 'Q4 Budget',
    rows: 8,
    cols: 5,
    headerRowBold: true,
    cells: {
      A1: { raw: 'Category', fill: '#dcfce7' },
      B1: { raw: 'Budget', fill: '#dcfce7' },
      C1: { raw: 'Actual', fill: '#dcfce7' },
      D1: { raw: 'Variance', fill: '#dcfce7' },
      E1: { raw: 'Notes', fill: '#dcfce7' },
      A2: { raw: 'Design' },
      B2: { raw: '18000' },
      C2: { raw: '16200' },
      D2: { raw: '=B2-C2' },
      E2: { raw: 'On track' },
      A3: { raw: 'Engineering' },
      B3: { raw: '42000' },
      C3: { raw: '40500' },
      D3: { raw: '=B3-C3' },
      E3: { raw: 'Under cap' },
      A4: { raw: 'Cloud Infra' },
      B4: { raw: '12500' },
      C4: { raw: '11900' },
      D4: { raw: '=B4-C4' },
      E4: { raw: 'Optimized' },
      A5: { raw: 'Marketing' },
      B5: { raw: '15000' },
      C5: { raw: '14200' },
      D5: { raw: '=B5-C5' },
      E5: { raw: 'Launch push' },
      A6: { raw: 'Total', bold: true, fill: '#f0fdf4' },
      B6: { raw: '=SUM(B2:B5)', bold: true, fill: '#f0fdf4' },
      C6: { raw: '=SUM(C2:C5)', bold: true, fill: '#f0fdf4' },
      D6: { raw: '=SUM(D2:D5)', bold: true, fill: '#f0fdf4' },
      E6: { raw: 'Q4 rollup', fill: '#f0fdf4' },
      A7: { raw: 'Average', fill: '#f8fafc' },
      B7: { raw: '=AVERAGE(B2:B5)', fill: '#f8fafc' },
      C7: { raw: '=AVERAGE(C2:C5)', fill: '#f8fafc' },
      D7: { raw: '=AVERAGE(D2:D5)', fill: '#f8fafc' },
      E7: { raw: 'Mean', fill: '#f8fafc' },
      A8: { raw: 'Max Item', fill: '#f8fafc' },
      B8: { raw: '=MAX(B2:B5)', fill: '#f8fafc' },
      C8: { raw: '=MIN(C2:C5)', fill: '#f8fafc' },
      D8: { raw: '=MAX(D2:D5)', fill: '#f8fafc' },
      E8: { raw: 'Max / Min', fill: '#f8fafc' },
    },
  },
  {
    id: 'sheet-sales',
    name: 'Product Sales',
    rows: 6,
    cols: 4,
    headerRowBold: true,
    cells: {
      A1: { raw: 'Quarter', fill: '#dcfce7' },
      B1: { raw: 'Revenue', fill: '#dcfce7' },
      C1: { raw: 'Units', fill: '#dcfce7' },
      D1: { raw: 'Avg Price', fill: '#dcfce7' },
      A2: { raw: 'Q1' },
      B2: { raw: '12400' },
      C2: { raw: '310' },
      D2: { raw: '=B2/C2' },
      A3: { raw: 'Q2' },
      B3: { raw: '16800' },
      C3: { raw: '400' },
      D3: { raw: '=B3/C3' },
      A4: { raw: 'Q3' },
      B4: { raw: '19500' },
      C4: { raw: '450' },
      D4: { raw: '=B4/C4' },
      A5: { raw: 'Q4' },
      B5: { raw: '24600' },
      C5: { raw: '540' },
      D5: { raw: '=B5/C5' },
      A6: { raw: 'Total', bold: true, fill: '#f0fdf4' },
      B6: { raw: '=SUM(B2:B5)', bold: true, fill: '#f0fdf4' },
      C6: { raw: '=SUM(C2:C5)', bold: true, fill: '#f0fdf4' },
      D6: { raw: '=AVERAGE(D2:D5)', bold: true, fill: '#f0fdf4' },
    },
  },
];

const FILL_SWATCHES = [
  { label: 'None', value: '' },
  { label: 'Soft Green', value: '#dcfce7' },
  { label: 'Soft Blue', value: '#dbeafe' },
  { label: 'Soft Amber', value: '#fef3c7' },
  { label: 'Soft Rose', value: '#ffe4e6' },
  { label: 'Mist Gray', value: '#f1f5f9' },
];

export function NumbersApp() {
  const [sheets, setSheets] = useState<SheetTab[]>(INITIAL_SHEETS);
  const [activeSheetId, setActiveSheetId] = useState<string>(INITIAL_SHEETS[0].id);
  const [selectedCell, setSelectedCell] = useState<string>('B6');
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(true);

  const activeSheet = sheets.find((s) => s.id === activeSheetId) ?? sheets[0];
  const activeCellObj = activeSheet.cells[selectedCell] ?? { raw: '' };

  const chartData = useMemo(() => extractChartData(activeSheet), [activeSheet]);
  const maxChartVal = useMemo(
    () => Math.max(1, ...chartData.map((d) => d.value)),
    [chartData]
  );

  const updateActiveSheet = (updater: (sheet: SheetTab) => SheetTab) => {
    setSheets((prev) => prev.map((s) => (s.id === activeSheet.id ? updater(s) : s)));
  };

  const handleCellRawChange = (key: string, raw: string) => {
    updateActiveSheet((sheet) => ({
      ...sheet,
      cells: {
        ...sheet.cells,
        [key]: {
          ...sheet.cells[key],
          raw,
        },
      },
    }));
  };

  const handleAddSheet = () => {
    const id = `sheet-${Date.now()}`;
    const num = sheets.length + 1;
    const newSheet: SheetTab = {
      id,
      name: `Sheet ${num}`,
      rows: 6,
      cols: 4,
      headerRowBold: true,
      cells: {
        A1: { raw: 'Label', fill: '#dcfce7' },
        B1: { raw: 'Value', fill: '#dcfce7' },
        A2: { raw: 'Alpha' },
        B2: { raw: '100' },
        A3: { raw: 'Beta' },
        B3: { raw: '180' },
        A4: { raw: 'Total', bold: true, fill: '#f0fdf4' },
        B4: { raw: '=SUM(B2:B3)', bold: true, fill: '#f0fdf4' },
      },
    };
    setSheets((prev) => [...prev, newSheet]);
    setActiveSheetId(id);
    setSelectedCell('B4');
  };

  const handleAdjustRows = (delta: number) => {
    updateActiveSheet((sheet) => ({
      ...sheet,
      rows: Math.max(3, Math.min(18, sheet.rows + delta)),
    }));
  };

  const handleAdjustCols = (delta: number) => {
    updateActiveSheet((sheet) => ({
      ...sheet,
      cols: Math.max(2, Math.min(10, sheet.cols + delta)),
    }));
  };

  return (
    <div
      data-testid="numbers-app"
      className="flex flex-col h-full bg-neutral-100/90 dark:bg-neutral-900/90 text-neutral-900 dark:text-neutral-100"
    >
      {/* Unified iWork Toolbar */}
      <div className="h-11 px-3 border-b border-black/10 dark:border-white/10 bg-white/75 dark:bg-neutral-800/65 backdrop-blur-xl flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto mac-scroll min-w-0">
          {sheets.map((sheet) => {
            const active = sheet.id === activeSheet.id;
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => {
                  setActiveSheetId(sheet.id);
                  setEditingCell(null);
                  setSelectedCell('A1');
                }}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15'
                }`}
              >
                {sheet.name}
              </button>
            );
          })}
          <button
            type="button"
            aria-label="Add Sheet"
            onClick={handleAddSheet}
            className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          aria-label="Toggle Table Inspector"
          aria-pressed={inspectorOpen}
          onClick={() => setInspectorOpen((v) => !v)}
          className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
            inspectorOpen
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
              : 'hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <PanelRight className="w-3.5 h-3.5" />
          <span>Format</span>
        </button>
      </div>

      {/* Formula Bar */}
      <div className="h-9 px-3 border-b border-black/10 dark:border-white/10 bg-white/95 dark:bg-neutral-900 flex items-center gap-2 shrink-0 text-xs">
        <span className="w-12 text-center font-mono-mac font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shrink-0">
          {selectedCell}
        </span>
        <span className="text-neutral-400 font-serif italic shrink-0">fx</span>
        <label htmlFor="numbers-formula-input" className="sr-only">
          Formula bar
        </label>
        <input
          id="numbers-formula-input"
          type="text"
          value={activeCellObj.raw}
          onChange={(e) => handleCellRawChange(selectedCell, e.target.value)}
          placeholder="Value or formula (e.g. =SUM(B2:B5))"
          className="flex-1 h-7 px-2 rounded bg-neutral-100 dark:bg-neutral-800 border border-black/10 dark:border-white/10 font-mono-mac text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Main Workspace + Collapsible Right Inspector */}
      <div className="flex-1 flex min-h-0">
        {/* Freeform Light Canvas */}
        <div className="flex-1 min-w-0 overflow-auto bg-[#f6f7f9] dark:bg-neutral-950/75 p-4 space-y-4 mac-scroll">
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 mb-1.5">
              {activeSheet.name}
            </h3>
            <div className="inline-block rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white text-neutral-900 shadow-sm overflow-hidden">
              <table className="border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-100 border-b border-neutral-300 text-neutral-500">
                    <th className="w-8 h-6 border-r border-neutral-200 text-center font-medium" />
                    {Array.from({ length: activeSheet.cols }).map((_, c) => (
                      <th
                        key={c}
                        className="min-w-[104px] h-6 px-2 border-r last:border-r-0 border-neutral-200 text-center font-semibold"
                      >
                        {colIndexToLetter(c)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: activeSheet.rows }).map((_, r) => (
                    <tr key={r} className="border-b last:border-b-0 border-neutral-200">
                      <td className="bg-neutral-100 border-r border-neutral-200 text-center text-[11px] font-medium text-neutral-500 tabular-nums select-none">
                        {r + 1}
                      </td>
                      {Array.from({ length: activeSheet.cols }).map((__, c) => {
                        const key = cellKey(c, r);
                        const cell = activeSheet.cells[key] ?? { raw: '' };
                        const isSelected = selectedCell === key;
                        const isEditing = editingCell === key;
                        const displayVal = isEditing
                          ? cell.raw
                          : evaluateCell(key, activeSheet.cells);
                        const isNumeric =
                          !Number.isNaN(Number(displayVal.replace(/[$,%\s,]/g, ''))) &&
                          displayVal.trim() !== '';
                        const isBold = cell.bold || (activeSheet.headerRowBold && r === 0);

                        return (
                          <td
                            key={key}
                            data-testid={`cell-${key}`}
                            onClick={() => setSelectedCell(key)}
                            onDoubleClick={() => {
                              setSelectedCell(key);
                              setEditingCell(key);
                            }}
                            style={{
                              backgroundColor: cell.fill || undefined,
                            }}
                            className={`p-0 h-7 border-r last:border-r-0 border-neutral-200 relative ${
                              isSelected ? 'ring-2 ring-inset ring-emerald-500 z-10' : ''
                            }`}
                          >
                            {isEditing ? (
                              <input
                                type="text"
                                autoFocus
                                aria-label={`Edit cell ${key}`}
                                value={cell.raw}
                                onChange={(e) => handleCellRawChange(key, e.target.value)}
                                onBlur={() => setEditingCell(null)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === 'Escape') {
                                    setEditingCell(null);
                                  }
                                }}
                                className="w-full h-full px-2 text-xs bg-white text-neutral-900 font-mono-mac focus:outline-none"
                              />
                            ) : (
                              <div
                                className={`w-full h-full px-2 flex items-center text-xs ${
                                  isNumeric ? 'justify-end tabular-nums' : 'justify-start'
                                } ${isBold ? 'font-semibold' : 'font-normal'} ${
                                  displayVal.startsWith('#') ? 'text-rose-600 font-semibold' : ''
                                }`}
                              >
                                <span className="truncate">{displayVal}</span>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Embedded Bar Chart */}
          <div className="max-w-xl rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3.5 shadow-sm">
            <div className="flex items-center gap-2 mb-2.5">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-semibold">
                Live Chart — {activeSheet.name} (Column B)
              </h4>
            </div>
            {chartData.length === 0 ? (
              <p className="text-xs text-neutral-500 py-6 text-center">
                Enter labels in Column A and numbers in Column B to populate the chart.
              </p>
            ) : (
              <div className="grid gap-4 items-end pt-2 px-2 border-b border-neutral-200 dark:border-neutral-700" style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}>
                {chartData.map((datum) => {
                  const barPx = Math.max(10, Math.round((datum.value / maxChartVal) * 92));
                  return (
                    <div
                      key={datum.label}
                      className="flex flex-col items-center justify-end gap-1 min-w-0"
                    >
                      <span className="text-[11px] font-medium tabular-nums text-neutral-600 dark:text-neutral-300">
                        {datum.value.toLocaleString()}
                      </span>
                      <div
                        className="w-full max-w-[52px] rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-300"
                        style={{ height: `${barPx}px` }}
                      />
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate max-w-full py-1">
                        {datum.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Collapsible Right-Hand Cell & Table Inspector */}
        {inspectorOpen && (
          <aside
            aria-label="Numbers Cell and Table Inspector"
            className="w-60 shrink-0 border-l border-black/10 dark:border-white/10 bg-neutral-50/95 dark:bg-neutral-900/90 p-3.5 overflow-y-auto mac-scroll space-y-4 text-xs"
          >
            <div className="pb-2 border-b border-black/10 dark:border-white/10 font-semibold text-[13px]">
              Cell & Table
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                Selected Cell ({selectedCell}) Fill
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {FILL_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.label}
                    type="button"
                    aria-label={`Fill ${swatch.label}`}
                    onClick={() =>
                      updateActiveSheet((sheet) => ({
                        ...sheet,
                        cells: {
                          ...sheet.cells,
                          [selectedCell]: {
                            ...sheet.cells[selectedCell],
                            raw: sheet.cells[selectedCell]?.raw ?? '',
                            fill: swatch.value,
                          },
                        },
                      }))
                    }
                    style={{ backgroundColor: swatch.value || '#ffffff' }}
                    className={`w-6 h-6 rounded-md border transition-transform ${
                      (activeCellObj.fill ?? '') === swatch.value
                        ? 'border-emerald-600 ring-1 ring-emerald-500 scale-110'
                        : 'border-neutral-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  updateActiveSheet((sheet) => ({
                    ...sheet,
                    cells: {
                      ...sheet.cells,
                      [selectedCell]: {
                        ...sheet.cells[selectedCell],
                        raw: sheet.cells[selectedCell]?.raw ?? '',
                        bold: !sheet.cells[selectedCell]?.bold,
                      },
                    },
                  }))
                }
                className={`w-full h-8 px-2.5 rounded-md border flex items-center justify-center gap-1.5 font-medium transition-colors ${
                  activeCellObj.bold
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-neutral-800 border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <Bold className="w-3.5 h-3.5" />
                <span>Bold Cell</span>
              </button>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="font-medium">Bold Header Row</span>
                <input
                  type="checkbox"
                  checked={activeSheet.headerRowBold}
                  onChange={(e) =>
                    updateActiveSheet((sheet) => ({
                      ...sheet,
                      headerRowBold: e.target.checked,
                    }))
                  }
                  className="accent-emerald-600"
                />
              </label>
            </div>

            <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2.5">
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                Table Size
              </div>
              <div className="flex items-center justify-between">
                <span>Rows</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Remove Row"
                    onClick={() => handleAdjustRows(-1)}
                    className="w-6 h-6 rounded border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-800 flex items-center justify-center hover:bg-black/5"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center tabular-nums font-medium">
                    {activeSheet.rows}
                  </span>
                  <button
                    type="button"
                    aria-label="Add Row"
                    onClick={() => handleAdjustRows(1)}
                    className="w-6 h-6 rounded border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-800 flex items-center justify-center hover:bg-black/5"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span>Columns</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Remove Column"
                    onClick={() => handleAdjustCols(-1)}
                    className="w-6 h-6 rounded border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-800 flex items-center justify-center hover:bg-black/5"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center tabular-nums font-medium">
                    {activeSheet.cols}
                  </span>
                  <button
                    type="button"
                    aria-label="Add Column"
                    onClick={() => handleAdjustCols(1)}
                    className="w-6 h-6 rounded border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-800 flex items-center justify-center hover:bg-black/5"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              <div className="font-semibold text-neutral-700 dark:text-neutral-200 mb-1">
                Formula Reference
              </div>
              <div className="font-mono-mac">=SUM(B2:B5)</div>
              <div className="font-mono-mac">=AVERAGE(B2:B5)</div>
              <div className="font-mono-mac">=MIN(B2:B5) / =MAX(B2:B5)</div>
              <div className="font-mono-mac">=B2-C2</div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
