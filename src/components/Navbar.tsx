import { useState } from "react";
import type { User } from "firebase/auth";
import { LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { EradizLogo } from "./EradizLogo";
import { LanguageSelector } from "./LanguageSelector";
import type { AppView } from "../types/market";

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  hasActiveMarket: boolean;
}

export function Navbar({
  currentView,
  onNavigate,
  user,
  onOpenAuth,
  onSignOut,
  hasActiveMarket,
}: NavbarProps) {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: "home", label: t.nav.home },
    { id: "market", label: t.nav.markets },
    { id: "strategies", label: t.nav.strategies },
    { id: "bookmarks", label: t.nav.bookmarks },
  ];

  const handleNavClick = (view: AppView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || t.nav.account;

  return (
    <header className="sticky top-0 z-40 bg-[#05070B]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md shrink-0"
          aria-label="Retour à l'accueil Eradiz"
        >
          <EradizLogo />
        </button>

        {/* Zone 2: 4 concise single-line nav links (Desktop) */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive =
              currentView === item.id ||
              (item.id === "market" &&
                currentView === "article" &&
                hasActiveMarket);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded ${
                  isActive
                    ? "text-white font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#2563EB]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavClick("bookmarks")}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#111827] hover:bg-[#1E293B] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[180px]"
                title={user.email ?? displayName}
              >
                <UserIcon className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span className="truncate">{displayName}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors shrink-0"
                title={t.nav.signOut}
                aria-label={t.nav.signOut}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B] focus-visible:ring-[#3B82F6]"
            >
              {t.nav.signIn}
            </button>
          )}

          {/* Mobile compact controls */}
          <div className="flex md:hidden items-center gap-2">
            {!user && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.signIn}
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 text-slate-200 hover:text-white bg-[#0B101A] border border-white/10 rounded-lg transition-colors"
              aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-down navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0B101A] px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              currentView === item.id ||
              (item.id === "market" && currentView === "article");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3.5 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#2563EB]/15 text-white border border-[#2563EB]/40"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between gap-3 px-2">
            <span className="text-xs font-medium text-slate-400">
              {t.languageLabel}
            </span>
            <LanguageSelector align="right" direction="down" compact />
          </div>

          {user && (
            <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between gap-3 px-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {displayName}
                </p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/5 rounded-lg whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.nav.signOut}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
