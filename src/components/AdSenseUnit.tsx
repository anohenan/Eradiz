import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";

export type AdPlacementId =
  | "home-mid"
  | "home-guide"
  | "market-mid"
  | "market-bottom"
  | "article-mid"
  | "article-bottom"
  | "strategies-bottom";

type AdVariant = "horizontal" | "in-article";

interface AdSenseUnitProps {
  placement: AdPlacementId;
  variant?: AdVariant;
  className?: string;
}

const ADSENSE_CLIENT_ID = "ca-pub-4150619213990144";

const SLOT_ENV_MAP: Record<AdPlacementId, string | undefined> = {
  "home-mid": import.meta.env.VITE_ADSENSE_SLOT_HOME_MID,
  "home-guide": import.meta.env.VITE_ADSENSE_SLOT_HOME_GUIDE,
  "market-mid": import.meta.env.VITE_ADSENSE_SLOT_MARKET_MID,
  "market-bottom": import.meta.env.VITE_ADSENSE_SLOT_MARKET_BOTTOM,
  "article-mid": import.meta.env.VITE_ADSENSE_SLOT_ARTICLE_MID,
  "article-bottom": import.meta.env.VITE_ADSENSE_SLOT_ARTICLE_BOTTOM,
  "strategies-bottom": import.meta.env.VITE_ADSENSE_SLOT_STRATEGIES_BOTTOM,
};

const SPONSORED_LABEL: Record<string, string> = {
  fr: "Annonce",
  en: "Advertisement",
  es: "Publicidad",
  de: "Anzeige",
  pt: "Publicidade",
  it: "Pubblicità",
};

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export function AdSenseUnit({
  placement,
  variant = "horizontal",
  className = "",
}: AdSenseUnitProps) {
  const { language } = useLanguage();
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [status, setStatus] = useState<"loading" | "filled" | "unfilled">(
    "loading"
  );

  const slotId = (
    SLOT_ENV_MAP[placement] ||
    import.meta.env.VITE_ADSENSE_SLOT_DEFAULT ||
    ""
  ).trim();

  const hasValidSlot = /^\d{6,}$/.test(slotId);

  useEffect(() => {
    if (!hasValidSlot) return;
    const node = insRef.current;
    if (!node) return;

    const observer = new MutationObserver(() => {
      const adStatus = node.getAttribute("data-ad-status");
      if (adStatus === "filled") {
        setStatus("filled");
      } else if (adStatus === "unfilled") {
        setStatus("unfilled");
      }
    });

    observer.observe(node, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });

    if (!pushedRef.current) {
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        setStatus("unfilled");
      }
    }

    const timeoutId = window.setTimeout(() => {
      if (node.getAttribute("data-ad-status") !== "filled") {
        setStatus("unfilled");
      }
    }, 4500);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeoutId);
    };
  }, [hasValidSlot, placement, slotId]);

  const label = SPONSORED_LABEL[language] ?? "Annonce";

  // Without manual data-ad-slot IDs, Google AdSense Auto Ads (loaded in index.html)
  // manages ad delivery cleanly while this lightweight anchor preserves section spacing.
  if (!hasValidSlot) {
    return (
      <div
        data-ad-zone={placement}
        aria-hidden="true"
        className={`w-full ${className}`}
      />
    );
  }

  if (status === "unfilled") {
    return null;
  }

  const isInArticle = variant === "in-article";

  return (
    <aside
      aria-label={label}
      data-ad-zone={placement}
      className={`w-full overflow-hidden transition-opacity duration-300 ${
        status === "filled" ? "opacity-100" : "opacity-0 h-0 pointer-events-none"
      } ${className}`}
    >
      <div className="bg-[#0B101A]/85 border border-white/8 rounded-xl p-3 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
            {label}
          </span>
        </div>

        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{
            display: "block",
            textAlign: isInArticle ? "center" : undefined,
            minHeight:
              status === "filled" ? (isInArticle ? "120px" : "90px") : "1px",
          }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slotId}
          data-ad-layout={isInArticle ? "in-article" : undefined}
          data-ad-format={isInArticle ? "fluid" : "auto"}
          data-full-width-responsive={isInArticle ? undefined : "true"}
        />
      </div>
    </aside>
  );
}
