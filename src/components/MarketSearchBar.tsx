import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { CATEGORY_LABELS, SEARCH_SUGGESTIONS } from "../data/marketsCatalog";
import type { MarketCategory } from "../types/market";
import { MarketLogo } from "./MarketLogo";

interface MarketSearchBarProps {
  initialQuery?: string;
  onSearch: (query: string, category?: MarketCategory) => void;
  size?: "hero" | "compact";
  placeholder?: string;
  isLoading?: boolean;
}

function formatDisplayQuery(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  const match = SEARCH_SUGGESTIONS.find(
    (s) => s.query.toLowerCase() === clean.toLowerCase()
  );
  return match ? `${match.name} (${match.symbol})` : clean;
}

export function MarketSearchBar({
  initialQuery = "",
  onSearch,
  size = "hero",
  placeholder,
  isLoading = false,
}: MarketSearchBarProps) {
  const { t } = useLanguage();
  const resolvedPlaceholder =
    placeholder ??
    (size === "hero" ? t.search.heroPlaceholder : t.search.compactPlaceholder);
  const [value, setValue] = useState(() => formatDisplayQuery(initialQuery));
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setValue(formatDisplayQuery(initialQuery));
  }, [initialQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = SEARCH_SUGGESTIONS.filter((item) => {
    const q = value.trim().toLowerCase();
    if (!q) return true;
    return (
      item.symbol.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.query.toLowerCase().includes(q) ||
      CATEGORY_LABELS[item.category].toLowerCase().includes(q)
    );
  }).slice(0, 6);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = value.trim();
    if (cleaned.length < 2) return;
    setOpen(false);
    const exact = SEARCH_SUGGESTIONS.find(
      (s) =>
        s.symbol.toLowerCase() === cleaned.toLowerCase() ||
        s.name.toLowerCase() === cleaned.toLowerCase() ||
        `${s.name} (${s.symbol})`.toLowerCase() === cleaned.toLowerCase()
    );
    onSearch(exact ? exact.query : cleaned, exact?.category);
  };

  const handleSelectSuggestion = (item: (typeof SEARCH_SUGGESTIONS)[number]) => {
    setValue(`${item.name} (${item.symbol})`);
    setOpen(false);
    onSearch(item.query, item.category);
  };

  const isHero = size === "hero";

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" aria-label="Recherche de marché">
        <div
          className={`flex items-center gap-2 bg-[#0B101A] border border-white/15 focus-within:border-[#2563EB] transition-colors ${
            isHero ? "rounded-xl p-1.5 sm:p-2" : "rounded-lg p-1"
          }`}
        >
          <Search
            className={`text-slate-400 shrink-0 ${
              isHero ? "w-5 h-5 ml-3" : "w-4 h-4 ml-2.5"
            }`}
            aria-hidden="true"
          />
          <input
            type="text"
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
            }}
            placeholder={resolvedPlaceholder}
            aria-label="Nom ou symbole du marché financier"
            className={`min-w-0 flex-1 bg-transparent text-white placeholder:text-slate-500 focus:outline-none ${
              isHero ? "text-sm sm:text-base py-2.5" : "text-sm py-2"
            }`}
          />
          {value && (
            <button
              type="button"
              onClick={() => setValue("")}
              className="p-1.5 text-slate-400 hover:text-white rounded-md shrink-0"
              aria-label={t.search.clearSearch}
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || value.trim().length < 2}
            className={`bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isHero
                ? "px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm rounded-lg"
                : "px-4 py-2 text-xs rounded-md"
            }`}
          >
            {isLoading ? t.search.searching : t.search.analyze}
          </button>
        </div>
      </form>

      {open && filtered.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-[#0B101A] border border-white/12 rounded-xl overflow-hidden shadow-2xl">
          <div className="px-3.5 py-2 border-b border-white/8 text-[11px] font-medium text-slate-400">
            {t.search.suggestedMarkets}
          </div>
          <ul role="listbox" className="divide-y divide-white/6">
            {filtered.map((item) => (
              <li key={item.symbol}>
                <button
                  type="button"
                  onClick={() => handleSelectSuggestion(item)}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#111827] transition-colors"
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <MarketLogo symbol={item.symbol} name={item.name} size="sm" />
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#60A5FA] shrink-0">
                        {item.symbol}
                      </span>
                      <span className="text-sm font-medium text-white truncate">
                        {item.name}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs text-slate-400">
                    <span>{t.categories[item.category]}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
