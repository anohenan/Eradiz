import { useLanguage } from "../contexts/LanguageContext";
import { EradizLogo } from "./EradizLogo";
import { LanguageSelector } from "./LanguageSelector";
import type { AppView } from "../types/market";

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-white/10 bg-[#05070B] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <EradizLogo />

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <nav
              aria-label="Liens de pied de page"
              className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-slate-400"
            >
              <button
                type="button"
                onClick={() => onNavigate("home")}
                className="hover:text-white transition-colors"
              >
                {t.nav.home}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("market")}
                className="hover:text-white transition-colors"
              >
                {t.nav.liveMarkets}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("strategies")}
                className="hover:text-white transition-colors"
              >
                {t.nav.strategies}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("bookmarks")}
                className="hover:text-white transition-colors"
              >
                {t.nav.bookmarks}
              </button>
            </nav>

            <div className="self-start sm:self-auto">
              <LanguageSelector align="right" direction="up" />
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="max-w-2xl leading-relaxed">{t.footer.disclaimer}</p>
          <p className="whitespace-nowrap shrink-0">
            © {new Date().getFullYear()} Eradiz
          </p>
        </div>
      </div>
    </footer>
  );
}
