import { useState } from "react";
import { sendEmailVerification, type User } from "firebase/auth";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  MailCheck,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { CATEGORY_LABELS } from "../data/marketsCatalog";
import type {
  EditorialDossier,
  MarketCategory,
  SavedArticleRecord,
  SearchHistoryRecord,
  StrategyLevel,
  WatchlistItemRecord,
} from "../types/market";
import { MarketLogo } from "./MarketLogo";

interface BookmarksViewProps {
  user: User | null;
  preferredLevel: StrategyLevel;
  onChangePreferredLevel: (level: StrategyLevel) => void;
  watchlist: WatchlistItemRecord[];
  savedArticles: SavedArticleRecord[];
  searchHistory: SearchHistoryRecord[];
  onOpenAuth: () => void;
  onSelectMarket: (query: string, category?: MarketCategory) => void;
  onRemoveWatchlist: (item: WatchlistItemRecord) => void;
  onOpenSavedDossier: (dossier: EditorialDossier) => void;
  onDeleteSavedDossier: (record: SavedArticleRecord) => void;
  onRefreshAuthUser: () => Promise<void>;
}

export function BookmarksView({
  user,
  preferredLevel,
  onChangePreferredLevel,
  watchlist,
  savedArticles,
  searchHistory,
  onOpenAuth,
  onSelectMarket,
  onRemoveWatchlist,
  onOpenSavedDossier,
  onDeleteSavedDossier,
  onRefreshAuthUser,
}: BookmarksViewProps) {
  const [resendState, setResendState] = useState<string | null>(null);
  const [checkingVerify, setCheckingVerify] = useState(false);

  const handleResendVerification = async () => {
    if (!user) return;
    setResendState(null);
    try {
      await sendEmailVerification(user);
      setResendState("E-mail de vérification renvoyé. Vérifiez votre boîte de réception.");
    } catch {
      setResendState("Patientez une minute avant de renvoyer un nouvel e-mail.");
    }
  };

  const handleCheckVerification = async () => {
    setCheckingVerify(true);
    try {
      await onRefreshAuthUser();
    } finally {
      setCheckingVerify(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#0B101A] border border-white/10 rounded-2xl p-8 sm:p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/40 text-[#60A5FA] inline-flex items-center justify-center mb-5">
            <Bookmark className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Votre espace trader personnalisé
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-lg mx-auto leading-relaxed">
            Connectez-vous avec Google ou votre adresse e-mail pour suivre vos
            marchés favoris (Or, Forex, Crypto), sauvegarder vos dossiers
            éditoriaux complets et enregistrer votre niveau de stratégie préféré.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-7 px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
          >
            Connexion Google ou E-mail
          </button>
        </div>
      </div>
    );
  }

  const levels: Array<{ id: StrategyLevel; label: string; desc: string }> = [
    {
      id: "debutant",
      label: "Débutant",
      desc: "Plans simples D1/H4 à risque réduit",
    },
    {
      id: "intermediaire",
      label: "Intermédiaire",
      desc: "Swing / Intraday sur retest & confirmation",
    },
    {
      id: "avance",
      label: "Avancé / Pro",
      desc: "Liquidité, corrélations DXY et exécution tactique",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      {/* Header & Account Profile */}
      <section className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#60A5FA]">
              Espace personnel synchronisé
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              {user.displayName || user.email?.split("@")[0] || "Trader Eradiz"}
            </h1>
            <p className="text-xs text-slate-400 mt-1">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-white">
                {watchlist.length}
              </p>
              <p className="text-xs text-slate-400">Marchés suivis</p>
            </div>
            <div className="h-8 w-px bg-white/10" aria-hidden="true" />
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-white">
                {savedArticles.length}
              </p>
              <p className="text-xs text-slate-400">Dossiers sauvegardés</p>
            </div>
          </div>
        </div>

        {/* Email Verification Notice (for Email/Password signups) */}
        {!user.emailVerified && (
          <div className="mt-6 p-4 rounded-xl bg-[#2563EB]/12 border border-[#2563EB]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <MailCheck className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Vérifiez votre adresse e-mail pour activer la sauvegarde cloud
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Cliquez sur le lien reçu par e-mail, puis actualisez votre
                  statut pour enregistrer vos marchés et dossiers.
                </p>
                {resendState && (
                  <p className="text-xs text-emerald-300 mt-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {resendState}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResendVerification}
                className="px-3 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/15 rounded-lg whitespace-nowrap"
              >
                Renvoyer le lien
              </button>
              <button
                type="button"
                onClick={handleCheckVerification}
                disabled={checkingVerify}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${checkingVerify ? "animate-spin" : ""}`}
                />
                <span>Vérifier</span>
              </button>
            </div>
          </div>
        )}

        {/* Preferred Strategy Level Selector */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-xs font-semibold text-slate-300 mb-3">
            Niveau de stratégie affiché par défaut dans vos articles
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {levels.map((lvl) => {
              const active = preferredLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onChangePreferredLevel(lvl.id)}
                  className={`p-4 text-left rounded-xl border transition-colors ${
                    active
                      ? "bg-[#2563EB]/15 border-[#2563EB] text-white"
                      : "bg-[#05070B] border-white/10 text-slate-300 hover:border-white/25"
                  }`}
                >
                  <p className="text-sm font-bold text-white">{lvl.label}</p>
                  <p className="text-xs text-slate-400 mt-1">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Watchlist Section */}
      <section>
        <h2 className="font-display text-xl font-bold text-white mb-4">
          Marchés suivis (Watchlist)
        </h2>

        {watchlist.length === 0 ? (
          <div className="bg-[#0B101A] border border-white/10 rounded-xl p-6 text-sm text-slate-400">
            Aucun marché suivi pour l'instant. Cliquez sur l'icône favori sur
            l'Or, EUR/USD ou Bitcoin pour constituer votre liste de suivi.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {watchlist.map((item) => (
              <div
                key={item.id}
                className="bg-[#0B101A] border border-white/10 rounded-xl p-5 flex items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => onSelectMarket(item.query, item.category)}
                  className="text-left min-w-0 flex-1 group flex items-center gap-3.5"
                >
                  <MarketLogo symbol={item.symbol} name={item.name} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono font-semibold text-[#60A5FA]">
                        {item.symbol}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS[item.category]}</span>
                    </div>
                    <p className="font-display text-base font-bold text-white group-hover:text-[#60A5FA] transition-colors mt-0.5 truncate">
                      {item.name}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectMarket(item.query, item.category)}
                    className="p-2 text-slate-300 hover:text-white bg-white/5 hover:bg-[#2563EB] rounded-lg transition-colors"
                    aria-label={`Ouvrir les actualités de ${item.name}`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWatchlist(item)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    aria-label={`Retirer ${item.name} de la watchlist`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Editorial Dossiers */}
      <section>
        <h2 className="font-display text-xl font-bold text-white mb-4">
          Dossiers éditoriaux &amp; stratégies sauvegardés
        </h2>

        {savedArticles.length === 0 ? (
          <div className="bg-[#0B101A] border border-white/10 rounded-xl p-6 text-sm text-slate-400">
            Aucun dossier sauvegardé. Ouvrez une actualité et cliquez sur{" "}
            <span className="text-white font-medium">Sauvegarder</span> pour la
            conserver avec son graphique et ses 3 niveaux de stratégies.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedArticles.map((record) => (
              <div
                key={record.id}
                className="bg-[#0B101A] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-400">
                    <MarketLogo
                      symbol={record.marketSymbol}
                      name={record.marketName}
                      size="xs"
                    />
                    <span className="font-mono font-semibold text-[#60A5FA]">
                      {record.marketSymbol}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Biais {record.bias}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-white mt-2 leading-snug">
                    {record.headline}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {record.standfirst}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/8 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenSavedDossier(record.dossier)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Relire le dossier complet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteSavedDossier(record)}
                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-md transition-colors"
                    aria-label="Supprimer ce dossier sauvegardé"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Search History */}
      {searchHistory.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#60A5FA]" />
            <span>Recherches récentes</span>
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {searchHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMarket(item.query, item.category)}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs text-slate-200 hover:text-white bg-[#0B101A] hover:bg-[#111827] border border-white/10 hover:border-[#2563EB]/60 rounded-lg transition-colors"
              >
                <MarketLogo symbol={item.symbol} name={item.name} size="xs" />
                <span className="font-mono text-[#60A5FA] font-semibold">
                  {item.symbol}
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
