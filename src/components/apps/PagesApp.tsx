import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Download,
  FileText,
  Italic,
  LayoutTemplate,
  PanelRight,
  Underline,
} from 'lucide-react';
import {
  buildExportHtml,
  countWordsAndChars,
  PAGES_TEMPLATES,
  stripHtmlToText,
  type PagesTemplate,
} from '../../utils/pages';

const FONT_OPTIONS = [
  { label: 'Sans (SF Pro / Jakarta)', value: '"Plus Jakarta Sans", -apple-system, sans-serif' },
  { label: 'Serif (Georgia)', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Monospace (JetBrains)', value: '"JetBrains Mono", ui-monospace, monospace' },
];

const TEXT_COLORS = [
  { label: 'Ink Black', value: '#111827' },
  { label: 'Slate', value: '#475569' },
  { label: 'Royal Blue', value: '#1D4ED8' },
  { label: 'Forest Green', value: '#15803D' },
  { label: 'Burnt Orange', value: '#C2410C' },
  { label: 'Crimson', value: '#B91C1C' },
];

const LINE_SPACINGS = [1.2, 1.5, 1.8, 2.1];

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PagesApp() {
  const [showTemplates, setShowTemplates] = useState(true);
  const [docTitle, setDocTitle] = useState('Untitled Document');
  const [bodyHtml, setBodyHtml] = useState(PAGES_TEMPLATES[0].html);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [fontSize, setFontSize] = useState(15);
  const [lineHeight, setLineHeight] = useState(1.65);
  const [textColor, setTextColor] = useState(TEXT_COLORS[0].value);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left');
  const [exportNote, setExportNote] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showTemplates && editorRef.current) {
      editorRef.current.innerHTML = bodyHtml;
    }
    // Intentionally sync only when exiting template chooser
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showTemplates]);

  const counts = useMemo(() => {
    return countWordsAndChars(stripHtmlToText(bodyHtml));
  }, [bodyHtml]);

  const selectTemplate = (tpl: PagesTemplate) => {
    setDocTitle(tpl.defaultTitle);
    setBodyHtml(tpl.html);
    setShowTemplates(false);
    setExportNote(null);
  };

  const applyExec = (command: 'bold' | 'italic' | 'underline') => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    if (editorRef.current) {
      setBodyHtml(editorRef.current.innerHTML);
    }
  };

  const handleExportTxt = () => {
    const safeName = (docTitle.trim() || 'document').replace(/[^a-z0-9-_ ]/gi, '');
    triggerDownload(`${safeName}.txt`, stripHtmlToText(bodyHtml), 'text/plain;charset=utf-8');
    setExportNote(`Exported ${safeName}.txt`);
    window.setTimeout(() => setExportNote(null), 2600);
  };

  const handleExportHtml = () => {
    const safeName = (docTitle.trim() || 'document').replace(/[^a-z0-9-_ ]/gi, '');
    const htmlDoc = buildExportHtml(docTitle, bodyHtml, {
      fontFamily,
      fontSize,
      lineHeight,
      textAlign,
      textColor,
    });
    triggerDownload(`${safeName}.html`, htmlDoc, 'text/html;charset=utf-8');
    setExportNote(`Exported ${safeName}.html`);
    window.setTimeout(() => setExportNote(null), 2600);
  };

  return (
    <div
      data-testid="pages-app"
      className="flex flex-col h-full bg-neutral-100/90 dark:bg-neutral-900/90 text-neutral-900 dark:text-neutral-100"
    >
      {/* Unified iWork Translucent Toolbar */}
      <div className="h-11 px-3 border-b border-black/10 dark:border-white/10 bg-white/70 dark:bg-neutral-800/65 backdrop-blur-xl flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowTemplates(true)}
            className="px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-orange-500" />
            <span>Templates</span>
          </button>
          <span className="h-4 w-px bg-black/10 dark:bg-white/15 shrink-0" aria-hidden="true" />
          <label htmlFor="pages-doc-title" className="sr-only">
            Document Title
          </label>
          <input
            id="pages-doc-title"
            type="text"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            className="text-xs font-semibold bg-transparent px-1.5 py-1 rounded hover:bg-black/5 dark:hover:bg-white/10 focus:bg-white dark:focus:bg-neutral-900 focus:outline-none focus:ring-1 focus:ring-orange-400 truncate max-w-[200px] sm:max-w-[260px]"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {exportNote && (
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mr-1 whitespace-nowrap">
              {exportNote}
            </span>
          )}
          {!showTemplates && (
            <>
              <button
                type="button"
                onClick={handleExportTxt}
                className="px-2.5 py-1 rounded-md text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>.txt</span>
              </button>
              <button
                type="button"
                onClick={handleExportHtml}
                className="px-2.5 py-1 rounded-md text-xs font-medium bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>.html</span>
              </button>
            </>
          )}
          <button
            type="button"
            aria-label="Toggle Format Inspector"
            aria-pressed={inspectorOpen}
            onClick={() => setInspectorOpen((v) => !v)}
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              inspectorOpen
                ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <PanelRight className="w-3.5 h-3.5" />
            <span>Format</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      {showTemplates ? (
        <div
          data-testid="pages-template-chooser"
          className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col items-center mac-scroll"
        >
          <div className="w-full max-w-3xl">
            <h3 className="text-lg font-semibold tracking-tight">Choose a Template</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 mb-6">
              Start from a blank page or a pre-styled editorial layout.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
              {PAGES_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => selectTemplate(tpl)}
                  className="group text-left flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-xl"
                >
                  <div className="w-full aspect-[3/4] rounded-xl bg-white border border-black/10 dark:border-white/15 shadow-sm group-hover:shadow-lg group-hover:-translate-y-0.5 transition-all p-3.5 flex flex-col overflow-hidden">
                    <div
                      className="h-1.5 w-10 rounded-full mb-3"
                      style={{ backgroundColor: tpl.accent }}
                    />
                    {tpl.id === 'blank' ? (
                      <div className="flex-1 flex items-center justify-center">
                        <FileText className="w-7 h-7 text-neutral-300" />
                      </div>
                    ) : (
                      <div className="space-y-2 flex-1">
                        <div className="h-2.5 w-4/5 rounded-sm bg-neutral-800/80" />
                        <div className="h-1.5 w-1/2 rounded-sm bg-neutral-300" />
                        <div className="pt-2 space-y-1.5">
                          <div className="h-1.5 w-full rounded-sm bg-neutral-200" />
                          <div className="h-1.5 w-11/12 rounded-sm bg-neutral-200" />
                          <div className="h-1.5 w-3/4 rounded-sm bg-neutral-200" />
                        </div>
                        <div className="pt-2 space-y-1.5">
                          <div className="h-2 w-2/5 rounded-sm bg-neutral-500/60" />
                          <div className="h-1.5 w-full rounded-sm bg-neutral-200" />
                          <div className="h-1.5 w-4/5 rounded-sm bg-neutral-200" />
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-semibold mt-2.5 text-neutral-900 dark:text-neutral-100">
                    {tpl.name}
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {tpl.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex min-h-0">
          {/* Paper-White Document Workspace */}
          <div className="flex-1 min-w-0 relative flex flex-col bg-neutral-200/75 dark:bg-neutral-950/60">
            <div className="flex-1 overflow-y-auto px-6 sm:px-10 pt-7 pb-14 flex justify-center mac-scroll">
              <article className="w-full max-w-[590px] min-h-[680px] h-fit bg-white text-neutral-900 rounded-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.14)] border border-black/5 px-10 py-9">
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  aria-label="Document editor"
                  data-testid="pages-editor"
                  onInput={(e) => setBodyHtml(e.currentTarget.innerHTML)}
                  style={{
                    fontFamily,
                    fontSize: `${fontSize}px`,
                    lineHeight,
                    color: textColor,
                    textAlign,
                  }}
                  className="min-h-[580px] focus:outline-none [&_h1]:text-[1.75em] [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:mb-2 [&_h2]:text-[1.2em] [&_h2]:font-semibold [&_h2]:mt-5 [&_h2]:mb-1.5 [&_p]:mb-3"
                />
              </article>
            </div>

            {/* Bottom Live Word & Character Count Bar (zero text overlap) */}
            <div className="shrink-0 h-9 border-t border-black/10 dark:border-white/10 bg-neutral-100/90 dark:bg-neutral-900/90 flex items-center justify-center px-3">
              <div
                className="px-3 py-0.5 rounded-full bg-white/95 dark:bg-neutral-800 border border-black/10 dark:border-white/15 shadow-sm text-[11px] font-medium tabular-nums text-neutral-600 dark:text-neutral-300 whitespace-nowrap"
                data-testid="pages-count-pill"
              >
                {counts.words} {counts.words === 1 ? 'word' : 'words'} · {counts.chars} chars
              </div>
            </div>
          </div>

          {/* Collapsible Right-Hand Format Inspector */}
          {inspectorOpen && (
            <aside
              aria-label="Pages Format Inspector"
              className="w-60 shrink-0 border-l border-black/10 dark:border-white/10 bg-neutral-50/95 dark:bg-neutral-900/90 p-3.5 overflow-y-auto mac-scroll space-y-4 text-xs"
            >
              <div className="pb-2 border-b border-black/10 dark:border-white/10 font-semibold text-[13px]">
                Format
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pages-font-family" className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Font
                </label>
                <select
                  id="pages-font-family"
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 text-xs focus:outline-none focus:ring-1 focus:ring-orange-400"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="pages-font-size" className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    Size
                  </label>
                  <span className="tabular-nums font-medium">{fontSize} px</span>
                </div>
                <input
                  id="pages-font-size"
                  type="range"
                  min={12}
                  max={28}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Style
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    aria-label="Bold"
                    onClick={() => applyExec('bold')}
                    className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-orange-500/10 flex items-center justify-center transition-colors"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Italic"
                    onClick={() => applyExec('italic')}
                    className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-orange-500/10 flex items-center justify-center transition-colors"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Underline"
                    onClick={() => applyExec('underline')}
                    className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-orange-500/10 flex items-center justify-center transition-colors"
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Text Color
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      aria-label={`Text color ${c.label}`}
                      onClick={() => setTextColor(c.value)}
                      style={{ backgroundColor: c.value }}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        textColor === c.value
                          ? 'border-orange-500 scale-110'
                          : 'border-white dark:border-neutral-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Alignment
                </div>
                <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-black/5 dark:bg-white/10">
                  {(
                    [
                      { id: 'left', icon: AlignLeft, label: 'Align Left' },
                      { id: 'center', icon: AlignCenter, label: 'Align Center' },
                      { id: 'right', icon: AlignRight, label: 'Align Right' },
                      { id: 'justify', icon: AlignJustify, label: 'Justify' },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-label={opt.label}
                        onClick={() => setTextAlign(opt.id)}
                        className={`h-7 rounded-md flex items-center justify-center transition-colors ${
                          textAlign === opt.id
                            ? 'bg-white dark:bg-neutral-700 shadow-sm text-orange-600 dark:text-orange-400'
                            : 'hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Line Spacing
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {LINE_SPACINGS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setLineHeight(sp)}
                      className={`h-7 rounded-md text-[11px] font-medium tabular-nums border transition-colors ${
                        lineHeight === sp
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-white dark:bg-neutral-800 border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      {sp.toFixed(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
                <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Export Document
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={handleExportTxt}
                    className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 font-medium transition-colors"
                  >
                    Export .txt
                  </button>
                  <button
                    type="button"
                    onClick={handleExportHtml}
                    className="h-8 rounded-md bg-orange-500 hover:bg-orange-600 text-white font-medium transition-colors"
                  >
                    Export .html
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
