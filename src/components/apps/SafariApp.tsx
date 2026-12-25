import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Lock,
  Plus,
  RotateCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SAFARI_BOOKMARKS } from '../../data/osData';
import type { SafariBookmark } from '../../types/os';
import {
  buildSearchResultUrl,
  isAppleQueryOrUrl,
  siriAutomationBus,
  type SiriAutomationTask,
} from '../../utils/siriAutomation';
import { SafariSearchView } from './SafariSearchView';

type SearchEngine = 'google' | 'wikipedia';

interface WikiSearchResult {
  pageid: number;
  title: string;
  snippet: string;
}

interface SafariTab {
  id: string;
  title: string;
  history: string[];
  historyIdx: number;
  engine: SearchEngine;
}

function createTab(initialUrl = 'safari://start'): SafariTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: initialUrl === 'safari://start' ? 'Start Page' : initialUrl,
    history: [initialUrl],
    historyIdx: 0,
    engine: 'google',
  };
}

function looksLikeUrl(raw: string): boolean {
  const t = raw.trim();
  if (!t || t.includes(' ')) return false;
  return t.startsWith('http://') || t.startsWith('https://') || t.includes('.');
}

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

interface SafariAppProps {
  externalNav?: {
    url?: string;
    query?: string;
    navNonce?: number;
  };
  automationTask?: SiriAutomationTask | null;
  onAutomationStep?: (runId: number, stepIndex: number) => void;
  onAutomationDone?: (runId: number) => void;
}

export function SafariApp({
  externalNav,
  automationTask,
  onAutomationStep,
  onAutomationDone,
}: SafariAppProps = {}) {
  const [tabs, setTabs] = useState<SafariTab[]>(() => [createTab()]);
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0].id);
  const [addressInput, setAddressInput] = useState('');
  const [startSearchInput, setStartSearchInput] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [wikiResults, setWikiResults] = useState<WikiSearchResult[]>([]);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState<string | null>(null);
  const [wikiQuery, setWikiQuery] = useState('');
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const addressRef = useRef<HTMLInputElement>(null);
  const handledRunIdRef = useRef<number>(0);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentUrl = activeTab.history[activeTab.historyIdx];
  const isStartPage = currentUrl === 'safari://start';
  const isWikiSearch = currentUrl.startsWith('wiki://search/');
  const isBuiltInSearch = currentUrl.startsWith('safari://search/');
  const isAppleSite = currentUrl === 'safari://site/apple.com';
  const builtInQuery = isBuiltInSearch
    ? decodeURIComponent(currentUrl.slice('safari://search/'.length))
    : isAppleSite
    ? 'apple'
    : '';

  const activeBookmark: SafariBookmark | undefined = SAFARI_BOOKMARKS.find(
    (b) => b.url === currentUrl
  );

  const updateActiveTab = (updater: (tab: SafariTab) => SafariTab) => {
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? updater(t) : t)));
  };

  const runWikiSearch = async (query: string) => {
    setWikiQuery(query);
    setWikiLoading(true);
    setWikiError(null);
    try {
      const resp = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
          query
        )}&format=json&origin=*`
      );
      if (!resp.ok) throw new Error('Wikipedia API request failed');
      const data = await resp.json();
      const items: WikiSearchResult[] = data?.query?.search ?? [];
      setWikiResults(items);
    } catch {
      setWikiError('Unable to reach Wikipedia right now. Try opening search in a new browser tab.');
      setWikiResults([]);
    } finally {
      setWikiLoading(false);
    }
  };

  const navigateToUrl = (rawUrl: string, explicitEngine?: SearchEngine) => {
    const engine = explicitEngine ?? activeTab.engine;
    const trimmed = rawUrl.trim();
    let targetUrl = 'safari://start';
    let nextTitle = 'Start Page';

    if (!trimmed || trimmed === 'safari://start') {
      targetUrl = 'safari://start';
      nextTitle = 'Start Page';
    } else if (trimmed === 'safari://site/apple.com' || isAppleQueryOrUrl(trimmed)) {
      targetUrl = 'safari://site/apple.com';
      nextTitle = 'Apple';
    } else if (trimmed.startsWith('safari://search/')) {
      const q = decodeURIComponent(trimmed.slice('safari://search/'.length));
      targetUrl = trimmed;
      nextTitle = `${q} — Search`;
    } else if (trimmed.startsWith('wiki://search/')) {
      const q = decodeURIComponent(trimmed.slice('wiki://search/'.length));
      targetUrl = trimmed;
      nextTitle = `${q} — Wikipedia`;
      void runWikiSearch(q);
    } else if (looksLikeUrl(trimmed) || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
      targetUrl = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
      try {
        nextTitle = new URL(targetUrl).hostname.replace(/^www\./, '');
      } catch {
        nextTitle = targetUrl;
      }
    } else if (engine === 'wikipedia') {
      targetUrl = `wiki://search/${encodeURIComponent(trimmed)}`;
      nextTitle = `${trimmed} — Wikipedia`;
      void runWikiSearch(trimmed);
    } else {
      targetUrl = buildSearchResultUrl(trimmed);
      nextTitle = `${trimmed} — Search`;
    }

    updateActiveTab((tab) => {
      const nextHistory = [...tab.history.slice(0, tab.historyIdx + 1), targetUrl];
      return {
        ...tab,
        title: nextTitle,
        history: nextHistory,
        historyIdx: nextHistory.length - 1,
      };
    });
    setAddressInput(
      targetUrl === 'safari://start'
        ? ''
        : targetUrl === 'safari://site/apple.com'
        ? 'https://www.apple.com'
        : targetUrl.startsWith('safari://search/')
        ? decodeURIComponent(targetUrl.slice('safari://search/'.length))
        : targetUrl
    );
  };

  useEffect(() => {
    if (!externalNav?.navNonce) return;
    if (externalNav.url) {
      navigateToUrl(externalNav.url);
    } else if (externalNav.query) {
      navigateToUrl(externalNav.query, 'google');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalNav?.navNonce]);

  // Visible Siri typewriter automation into the Safari address bar
  useEffect(() => {
    if (!automationTask || automationTask.kind !== 'safari_type') return;
    if (handledRunIdRef.current === automationTask.runId) return;
    handledRunIdRef.current = automationTask.runId;

    const { runId, text, mode, targetUrl } = automationTask;
    if (siriAutomationBus.isCancelled(runId)) return;

    const unsubCancel = siriAutomationBus.onCancel(() => {
      setIsAutoTyping(false);
    });

    setIsAutoTyping(true);
    setAddressInput('');
    addressRef.current?.focus();
    onAutomationStep?.(runId, 1);

    let idx = 0;
    const typeNext = () => {
      if (siriAutomationBus.isCancelled(runId)) {
        setIsAutoTyping(false);
        return;
      }
      idx += 1;
      setAddressInput(text.slice(0, idx));
      if (idx < text.length) {
        siriAutomationBus.schedule(runId, 48, typeNext);
      } else {
        onAutomationStep?.(runId, 2);
        siriAutomationBus.schedule(runId, 220, () => {
          if (siriAutomationBus.isCancelled(runId)) {
            setIsAutoTyping(false);
            return;
          }
          setIsAutoTyping(false);
          if (mode === 'url' && targetUrl) {
            navigateToUrl(targetUrl);
          } else {
            navigateToUrl(text, 'google');
          }
          onAutomationDone?.(runId);
        });
      }
    };

    siriAutomationBus.schedule(runId, 60, typeNext);

    return () => {
      unsubCancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [automationTask?.runId]);

  const handleSelectTab = (tab: SafariTab) => {
    setActiveTabId(tab.id);
    const url = tab.history[tab.historyIdx];
    setAddressInput(url === 'safari://start' ? '' : url);
  };

  const handleAddTab = () => {
    const tab = createTab('safari://start');
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
    setAddressInput('');
  };

  const handleCloseTab = (tabId: string) => {
    if (tabs.length === 1) {
      const reset = createTab('safari://start');
      setTabs([reset]);
      setActiveTabId(reset.id);
      setAddressInput('');
      return;
    }
    const idx = tabs.findIndex((t) => t.id === tabId);
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTabId === tabId) {
      const fallback = remaining[Math.max(0, idx - 1)];
      setActiveTabId(fallback.id);
      const url = fallback.history[fallback.historyIdx];
      setAddressInput(url === 'safari://start' ? '' : url);
    }
  };

  const goBack = () => {
    if (activeTab.historyIdx <= 0) return;
    const nextIdx = activeTab.historyIdx - 1;
    const nextUrl = activeTab.history[nextIdx];
    updateActiveTab((t) => ({
      ...t,
      historyIdx: nextIdx,
      title: nextUrl === 'safari://start' ? 'Start Page' : nextUrl,
    }));
    setAddressInput(nextUrl === 'safari://start' ? '' : nextUrl);
  };

  const goForward = () => {
    if (activeTab.historyIdx >= activeTab.history.length - 1) return;
    const nextIdx = activeTab.historyIdx + 1;
    const nextUrl = activeTab.history[nextIdx];
    updateActiveTab((t) => ({
      ...t,
      historyIdx: nextIdx,
      title: nextUrl === 'safari://start' ? 'Start Page' : nextUrl,
    }));
    setAddressInput(nextUrl === 'safari://start' ? '' : nextUrl);
  };

  const externalOpenHref = isStartPage
    ? 'https://www.google.com'
    : isAppleSite
    ? 'https://www.apple.com'
    : isBuiltInSearch
    ? `https://www.google.com/search?q=${encodeURIComponent(builtInQuery)}`
    : isWikiSearch
    ? `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(wikiQuery)}`
    : currentUrl;

  const isEmbeddableWebUrl =
    !isStartPage &&
    !isWikiSearch &&
    !isBuiltInSearch &&
    !isAppleSite &&
    !activeBookmark &&
    currentUrl.startsWith('http');

  return (
    <div className="h-full flex flex-col bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      {/* Tab Strip */}
      <div className="h-9 px-2 bg-neutral-200/75 dark:bg-neutral-900 border-b border-black/10 dark:border-white/10 flex items-center gap-1 overflow-x-auto mac-scroll shrink-0">
        {tabs.map((tab) => {
          const active = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              className={`group flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs max-w-[180px] min-w-[110px] shrink-0 transition-colors ${
                active
                  ? 'bg-white dark:bg-neutral-800 shadow-sm font-medium'
                  : 'hover:bg-black/5 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelectTab(tab)}
                className="flex-1 truncate text-left"
              >
                {tab.title}
              </button>
              <button
                type="button"
                aria-label={`Close tab ${tab.title}`}
                onClick={() => handleCloseTab(tab.id)}
                className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/15 opacity-60 group-hover:opacity-100"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          aria-label="New Tab"
          onClick={handleAddTab}
          className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/15 text-neutral-600 dark:text-neutral-300 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Safari Toolbar */}
      <div className="h-12 px-3 border-b border-black/10 dark:border-white/10 bg-neutral-50/85 dark:bg-neutral-900/75 flex items-center gap-2.5 shrink-0">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Back"
            disabled={activeTab.historyIdx <= 0}
            onClick={goBack}
            className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Forward"
            disabled={activeTab.historyIdx >= activeTab.history.length - 1}
            onClick={goForward}
            className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Search Engine Switch */}
        <div
          className="flex items-center p-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-[11px] shrink-0"
          role="group"
          aria-label="Search engine"
        >
          <button
            type="button"
            onClick={() => updateActiveTab((t) => ({ ...t, engine: 'google' }))}
            className={`px-2 py-1 rounded-md font-medium transition-colors ${
              activeTab.engine === 'google'
                ? 'bg-white dark:bg-neutral-700 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => updateActiveTab((t) => ({ ...t, engine: 'wikipedia' }))}
            className={`px-2 py-1 rounded-md font-medium transition-colors ${
              activeTab.engine === 'wikipedia'
                ? 'bg-white dark:bg-neutral-700 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Wikipedia
          </button>
        </div>

        {/* Unified Address & Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigateToUrl(addressInput);
          }}
          className="flex-1 flex items-center"
        >
          <div className="relative w-full">
            <Lock className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <label htmlFor="safari-address" className="sr-only">
              Search or enter website name
            </label>
            <input
              ref={addressRef}
              id="safari-address"
              data-testid="safari-address-input"
              data-typing={isAutoTyping ? 'true' : undefined}
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder={`Search ${activeTab.engine === 'google' ? 'Google' : 'Wikipedia'} or enter website URL`}
              className={`w-full h-8 pl-8 pr-8 rounded-lg bg-black/5 dark:bg-white/10 text-xs focus:outline-none transition-shadow ${
                isAutoTyping
                  ? 'ring-2 ring-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.45)]'
                  : 'focus:ring-2 focus:ring-blue-500/60'
              }`}
            />
            <button
              type="button"
              aria-label="Reload page"
              onClick={() => {
                setReloadNonce((n) => n + 1);
                if (isWikiSearch && wikiQuery) void runWikiSearch(wikiQuery);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          </div>
        </form>

        <a
          href={externalOpenHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open in New Tab"
          className="px-2.5 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap"
        >
          <span>Open in New Tab</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Viewport */}
      <div className="flex-1 overflow-y-auto mac-scroll relative">
        {isStartPage ? (
          <div className="max-w-3xl mx-auto px-6 py-8">
            {/* Start Page Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!startSearchInput.trim()) return;
                navigateToUrl(startSearchInput);
                setStartSearchInput('');
              }}
              className="mb-8"
            >
              <div className="relative max-w-lg mx-auto">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <label htmlFor="safari-start-search" className="sr-only">
                  Search the web
                </label>
                <input
                  id="safari-start-search"
                  type="text"
                  value={startSearchInput}
                  onChange={(e) => setStartSearchInput(e.target.value)}
                  placeholder={`Search with ${
                    activeTab.engine === 'google' ? 'Google' : 'Wikipedia'
                  }...`}
                  className="w-full h-10 pl-10 pr-24 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-black/10 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            <h3 className="text-lg font-bold tracking-tight mb-3">Favorites</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-8">
              {SAFARI_BOOKMARKS.map((bm) => (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => navigateToUrl(bm.url)}
                  className="p-3.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/80 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/80 border border-black/5 dark:border-white/10 flex items-center gap-3 text-left transition-colors"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm"
                    style={{ backgroundColor: bm.accentColor }}
                  >
                    {bm.title.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{bm.title}</div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {bm.subtitle}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/60 border border-black/5 dark:border-white/10 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Privacy Report</div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Safari prevents cross-site trackers from profiling your browsing across tabs.
                </p>
              </div>
            </div>
          </div>
        ) : isBuiltInSearch || isAppleSite ? (
          <SafariSearchView
            query={builtInQuery}
            mode={isAppleSite ? 'apple_site' : 'search'}
            onSearch={(q) => navigateToUrl(q, 'google')}
            onNavigateUrl={(url) => navigateToUrl(url)}
            onBackToStart={() => navigateToUrl('safari://start')}
          />
        ) : isWikiSearch ? (
          <div className="max-w-2xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold tracking-tight">
                  Wikipedia Results for &ldquo;{wikiQuery}&rdquo;
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Live search results from en.wikipedia.org
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateToUrl('safari://start')}
                className="text-xs text-blue-500 hover:underline"
              >
                Start Page
              </button>
            </div>

            {wikiLoading ? (
              <div className="py-12 text-center text-sm text-neutral-500">
                Searching Wikipedia...
              </div>
            ) : wikiError ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm">
                <p className="mb-3">{wikiError}</p>
                <a
                  href={externalOpenHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs font-medium"
                >
                  Open Wikipedia in New Tab
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : wikiResults.length === 0 ? (
              <div className="py-12 text-center text-sm text-neutral-500">
                No Wikipedia articles matched &ldquo;{wikiQuery}&rdquo;.
              </div>
            ) : (
              <div className="space-y-3">
                {wikiResults.map((item) => (
                  <button
                    key={item.pageid}
                    type="button"
                    onClick={() =>
                      navigateToUrl(
                        `https://en.wikipedia.org/wiki/${encodeURIComponent(
                          item.title.replace(/\s+/g, '_')
                        )}`
                      )
                    }
                    className="w-full p-4 rounded-xl bg-neutral-100/80 dark:bg-neutral-900/70 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/80 border border-black/5 dark:border-white/10 text-left transition-colors"
                  >
                    <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                      {item.title}
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1 line-clamp-2">
                      {stripHtmlTags(item.snippet)}...
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : activeBookmark ? (
          <div className="max-w-2xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
                  style={{ backgroundColor: activeBookmark.accentColor }}
                >
                  {activeBookmark.title.charAt(0)}
                </div>
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">{activeBookmark.title}</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {activeBookmark.url} · {activeBookmark.category}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateToUrl('safari://start')}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10"
              >
                Start Page
              </button>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 mb-6">
              {activeBookmark.summary}
            </p>
            <div className="space-y-2.5 border-t border-black/10 dark:border-white/10 pt-5">
              <h4 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                Highlights
              </h4>
              {activeBookmark.highlights.map((item) => (
                <div
                  key={item}
                  className="p-3 rounded-xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/5 dark:border-white/10 text-sm"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        ) : isEmbeddableWebUrl ? (
          <div className="h-full flex flex-col">
            <div className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-900 border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-3 text-[11px] text-neutral-600 dark:text-neutral-400 shrink-0">
              <span className="truncate flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                If a site restricts embedded frames, use Open in New Tab on the right.
              </span>
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 font-medium hover:underline whitespace-nowrap shrink-0 flex items-center gap-1"
              >
                Open externally
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe
              key={`${currentUrl}-${reloadNonce}`}
              src={currentUrl}
              title={activeTab.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              className="w-full flex-1 border-0 bg-white"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
