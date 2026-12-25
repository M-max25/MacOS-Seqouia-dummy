import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Globe,
  Headphones,
  Laptop,
  Search,
  Smartphone,
  Watch,
} from 'lucide-react';
import { AppleLogo } from '../icons/MacIcons';
import { isAppleQueryOrUrl } from '../../utils/siriAutomation';

interface SafariSearchViewProps {
  query: string;
  mode: 'search' | 'apple_site';
  onSearch: (q: string) => void;
  onNavigateUrl: (url: string) => void;
  onBackToStart: () => void;
}

interface SearchHit {
  title: string;
  displayUrl: string;
  href: string;
  snippet: string;
  inAppUrl?: string;
}

const APPLE_PRODUCTS = [
  {
    name: 'MacBook Pro',
    tagline: 'M3 Max. Mind-blowing performance.',
    gradient: 'from-slate-900 via-zinc-800 to-neutral-900',
    accent: 'text-sky-300',
    icon: Laptop,
    url: 'https://www.apple.com/macbook-pro/',
  },
  {
    name: 'iPhone 16 Pro',
    tagline: 'Titanium design. Camera Control.',
    gradient: 'from-stone-900 via-amber-950/70 to-neutral-900',
    accent: 'text-amber-300',
    icon: Smartphone,
    url: 'https://www.apple.com/iphone-16-pro/',
  },
  {
    name: 'Watch Ultra 2',
    tagline: 'Next-level adventure in black titanium.',
    gradient: 'from-neutral-900 via-orange-950/60 to-zinc-900',
    accent: 'text-orange-300',
    icon: Watch,
    url: 'https://www.apple.com/apple-watch-ultra-2/',
  },
  {
    name: 'AirPods Max',
    tagline: 'Symphonic sound. USB-C lossless audio.',
    gradient: 'from-indigo-950 via-slate-900 to-neutral-900',
    accent: 'text-indigo-300',
    icon: Headphones,
    url: 'https://www.apple.com/airpods-max/',
  },
];

function buildSearchResults(query: string): SearchHit[] {
  const clean = query.trim();
  if (isAppleQueryOrUrl(clean)) {
    return [
      {
        title: 'Apple — Official Site',
        displayUrl: 'https://www.apple.com',
        href: 'https://www.apple.com',
        snippet:
          'Discover the innovative world of Apple and shop iPhone, iPad, Apple Watch, Mac, and Apple TV, plus explore accessories and entertainment.',
      },
      {
        title: 'macOS Sequoia — Apple',
        displayUrl: 'https://www.apple.com/macos/macos-sequoia/',
        href: 'https://www.apple.com/macos/macos-sequoia/',
        snippet:
          'Window tiling, iPhone Mirroring, Apple Intelligence, and a smarter Safari experience designed to keep you productive.',
      },
      {
        title: 'Apple Support',
        displayUrl: 'https://support.apple.com',
        href: 'https://support.apple.com',
        snippet:
          'Get help with your Apple products, software updates, AppleCare, repairs, and community discussions.',
      },
      {
        title: 'Apple (Inc.) — Wikipedia',
        displayUrl: 'https://en.wikipedia.org/wiki/Apple_Inc.',
        href: 'https://en.wikipedia.org/wiki/Apple_Inc.',
        snippet:
          'Apple Inc. is an American multinational technology company headquartered in Cupertino, California, known for Mac, iPhone, iPad, and macOS.',
      },
    ];
  }

  const encoded = encodeURIComponent(clean);
  return [
    {
      title: `${clean} — Overview & Latest Information`,
      displayUrl: `https://www.google.com/search?q=${encoded}`,
      href: `https://www.google.com/search?q=${encoded}`,
      snippet: `Explore live web results, news, guides, and official resources for "${clean}" in a real browser tab.`,
    },
    {
      title: `${clean} — Wikipedia Encyclopedia`,
      displayUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encoded}`,
      href: `https://en.wikipedia.org/wiki/Special:Search?search=${encoded}`,
      snippet: `Read community-verified background articles, history, and reference material about "${clean}".`,
    },
    {
      title: `${clean} — Developer & Technical Guides`,
      displayUrl: `https://github.com/search?q=${encoded}`,
      href: `https://github.com/search?q=${encoded}`,
      snippet: `Browse open-source projects, documentation, and discussions related to "${clean}".`,
    },
  ];
}

export function SafariSearchView({
  query,
  mode,
  onSearch,
  onNavigateUrl,
  onBackToStart,
}: SafariSearchViewProps) {
  const [wikiSnippet, setWikiSnippet] = useState<{ title: string; extract: string; url: string } | null>(null);
  const isApple = mode === 'apple_site' || isAppleQueryOrUrl(query);
  const results = buildSearchResults(query);
  const realBrowserHref = isApple
    ? 'https://www.apple.com'
    : `https://www.google.com/search?q=${encodeURIComponent(query)}`;

  useEffect(() => {
    if (isApple || !query.trim()) {
      setWikiSnippet(null);
      return;
    }
    let cancelled = false;
    fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        query.trim().replace(/\s+/g, '_')
      )}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.extract) return;
        setWikiSnippet({
          title: data.title ?? query,
          extract: String(data.extract).slice(0, 260),
          url: data?.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`,
        });
      })
      .catch(() => {
        // Keep clean built-in search results if offline
      });
    return () => {
      cancelled = true;
    };
  }, [isApple, query]);

  return (
    <div
      data-testid={isApple ? 'safari-apple-showcase' : 'safari-search-results'}
      className="min-h-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
    >
      {/* Top Built-in Browser Header Banner */}
      <div className="px-6 py-3 border-b border-black/8 dark:border-white/10 bg-white/85 dark:bg-neutral-900/75 backdrop-blur flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isApple ? (
            <AppleLogo className="w-4 h-4 fill-neutral-900 dark:fill-white shrink-0" />
          ) : (
            <Search className="w-4 h-4 text-blue-500 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">
              {isApple ? 'Apple' : `Safari Search — "${query}"`}
            </p>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
              {isApple
                ? 'Built-in preview (apple.com blocks iframe embedding)'
                : 'Built-in instant results view (avoids blocked frames)'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToStart}
            className="px-2.5 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-xs font-medium transition-colors"
          >
            Start Page
          </button>
          <a
            href={realBrowserHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="safari-open-real-tab"
            className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <span>Open in real browser tab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
        {isApple && (
          <>
            {/* Apple Hero Showcase */}
            <section className="rounded-3xl overflow-hidden bg-gradient-to-br from-neutral-950 via-slate-900 to-indigo-950 text-white p-7 sm:p-9 relative border border-white/10 shadow-xl">
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2.5 max-w-lg">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-sky-300">
                    <AppleLogo className="w-4 h-4 fill-white" />
                    <span>Apple Event Highlights</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    Think Different.
                  </h2>
                  <p className="text-sm text-white/75 leading-relaxed">
                    Explore the MacBook Pro lineup with M3 Max, iPhone 16 Pro in titanium,
                    Apple Watch Ultra 2, and macOS Sequoia.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    <a
                      href="https://www.apple.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Visit apple.com</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onSearch('macOS Sequoia')}
                      className="px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 text-white text-xs font-medium transition-colors"
                    >
                      Search macOS Sequoia
                    </button>
                  </div>
                </div>
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white/8 border border-white/15 backdrop-blur-md flex items-center justify-center shrink-0 self-start sm:self-center">
                  <AppleLogo className="w-12 h-12 sm:w-14 sm:h-14 fill-white drop-shadow-[0_0_24px_rgba(56,189,248,0.4)]" />
                </div>
              </div>
            </section>

            {/* Product Grid */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {APPLE_PRODUCTS.map((product) => {
                const Icon = product.icon;
                return (
                  <a
                    key={product.name}
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group rounded-2xl p-5 bg-gradient-to-br ${product.gradient} text-white border border-white/10 hover:scale-[1.01] transition-transform flex items-start justify-between gap-4`}
                  >
                    <div className="space-y-1">
                      <div className={`text-xs font-semibold ${product.accent}`}>
                        Featured
                      </div>
                      <h3 className="text-lg font-bold tracking-tight">{product.name}</h3>
                      <p className="text-xs text-white/75">{product.tagline}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                  </a>
                );
              })}
            </section>
          </>
        )}

        {/* Quick Knowledge Summary (Wikipedia REST) for non-Apple queries */}
        {!isApple && wikiSnippet && (
          <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 shadow-sm space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <Globe className="w-3.5 h-3.5" />
                <span>Quick Answer</span>
              </div>
              <a
                href={wikiSnippet.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-neutral-500 hover:text-blue-500 inline-flex items-center gap-1"
              >
                <span>Wikipedia</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <h3 className="text-base font-bold">{wikiSnippet.title}</h3>
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
              {wikiSnippet.extract}...
            </p>
          </div>
        )}

        {/* Web Search Results List */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
            Top Web Results
          </h3>
          {results.map((hit) => (
            <div
              key={hit.href}
              className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-black/8 dark:border-white/10 hover:border-blue-400/50 transition-colors flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-3">
                <a
                  href={hit.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate"
                >
                  {hit.title}
                </a>
                {hit.inAppUrl && (
                  <button
                    type="button"
                    onClick={() => onNavigateUrl(hit.inAppUrl!)}
                    className="text-[11px] text-neutral-500 hover:text-blue-500 shrink-0"
                  >
                    Preview
                  </button>
                )}
              </div>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 truncate">
                {hit.displayUrl}
              </span>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed mt-0.5">
                {hit.snippet}
              </p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
