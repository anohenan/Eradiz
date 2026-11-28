import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  SUPPORTED_LANGUAGES,
  useLanguage,
  type AppLanguage,
} from "../contexts/LanguageContext";

interface LanguageSelectorProps {
  align?: "left" | "right";
  direction?: "down" | "up";
  compact?: boolean;
}

function LanguageFlag({ code }: { code: AppLanguage }) {
  const uid = useId().replace(/:/g, "");
  const clipId = `lang-flag-${code}-${uid}`;

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      className="shrink-0 rounded-full"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="12" cy="12" r="11" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {code === "fr" && (
          <>
            <rect x="0" y="0" width="8" height="24" fill="#002395" />
            <rect x="8" y="0" width="8" height="24" fill="#FFFFFF" />
            <rect x="16" y="0" width="8" height="24" fill="#ED2939" />
          </>
        )}
        {code === "en" && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path
              d="M0 0L24 24M24 0L0 24"
              stroke="#FFFFFF"
              strokeWidth="4.5"
            />
            <path
              d="M0 0L24 24M24 0L0 24"
              stroke="#C8102E"
              strokeWidth="2.2"
            />
            <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6.5" />
            <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.6" />
          </>
        )}
        {code === "es" && (
          <>
            <rect x="0" y="0" width="24" height="6" fill="#AA151B" />
            <rect x="0" y="6" width="24" height="12" fill="#F1BF00" />
            <rect x="0" y="18" width="24" height="6" fill="#AA151B" />
          </>
        )}
        {code === "de" && (
          <>
            <rect x="0" y="0" width="24" height="8" fill="#111111" />
            <rect x="0" y="8" width="24" height="8" fill="#DD0000" />
            <rect x="0" y="16" width="24" height="8" fill="#FFCE00" />
          </>
        )}
        {code === "pt" && (
          <>
            <rect x="0" y="0" width="10" height="24" fill="#006600" />
            <rect x="10" y="0" width="14" height="24" fill="#FF0000" />
            <circle cx="10" cy="12" r="4" fill="#FFCC00" />
          </>
        )}
        {code === "it" && (
          <>
            <rect x="0" y="0" width="8" height="24" fill="#009246" />
            <rect x="8" y="0" width="8" height="24" fill="#FFFFFF" />
            <rect x="16" y="0" width="8" height="24" fill="#CE2B37" />
          </>
        )}
      </g>
      <circle
        cx="12"
        cy="12"
        r="11"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />
    </svg>
  );
}

export function LanguageSelector({
  align = "right",
  direction = "down",
  compact = false,
}: LanguageSelectorProps) {
  const { language, languageOption, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [resolvedAlign, setResolvedAlign] = useState<"left" | "right">(align);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && rootRef.current) {
        const rect = rootRef.current.getBoundingClientRect();
        const menuWidth = 200;
        if (align === "right" && rect.right < menuWidth + 12) {
          setResolvedAlign("left");
        } else if (
          align === "left" &&
          window.innerWidth - rect.left < menuWidth + 12
        ) {
          setResolvedAlign("right");
        } else {
          setResolvedAlign(align);
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.languageLabel}: ${languageOption.nativeName}`}
        className={`inline-flex items-center gap-2 ${
          compact ? "px-2.5 py-1.5" : "px-3 py-2"
        } bg-[#0B101A]/90 hover:bg-[#111827] border border-white/12 hover:border-[#2563EB]/70 rounded-lg text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]`}
      >
        <Globe className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" aria-hidden="true" />
        <LanguageFlag code={language} />
        <span className="font-mono">{languageOption.shortLabel}</span>
        {!compact && (
          <span className="hidden sm:inline font-sans font-medium text-slate-300">
            {languageOption.nativeName}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 shrink-0 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.languageLabel}
          className={`absolute z-50 w-48 max-w-[calc(100vw-2rem)] bg-[#0B101A] border border-white/15 rounded-xl shadow-2xl py-1.5 overflow-hidden ${
            resolvedAlign === "right" ? "right-0" : "left-0"
          } ${direction === "up" ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          <div className="px-3 py-1.5 text-[11px] font-medium text-slate-500 border-b border-white/8">
            {t.languageLabel}
          </div>
          {SUPPORTED_LANGUAGES.map((opt) => {
            const selected = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setLanguage(opt.code);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2.5 flex items-center justify-between gap-2.5 text-left text-xs transition-colors ${
                  selected
                    ? "bg-[#2563EB]/18 text-white font-semibold"
                    : "text-slate-300 hover:bg-white/6 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <LanguageFlag code={opt.code} />
                  <span className="truncate">{opt.nativeName}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[10px] text-slate-500">
                    {opt.shortLabel}
                  </span>
                  {selected && (
                    <Check
                      className="w-3.5 h-3.5 text-[#60A5FA]"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
