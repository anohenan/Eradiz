import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import type { AppView } from "../types/market";

interface LegalPagesViewProps {
  page: "about" | "privacy" | "legal";
  onNavigate: (view: AppView) => void;
}

export function LegalPagesView({ page, onNavigate }: LegalPagesViewProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l'accueil Eradiz</span>
        </button>

        <nav
          aria-label="Pages éditoriales et légales"
          className="flex flex-wrap items-center gap-2 text-xs"
        >
          {(
            [
              { id: "about", label: "À propos" },
              { id: "privacy", label: "Confidentialité & Cookies" },
              { id: "legal", label: "Mentions légales & Contact" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
                page === tab.id
                  ? "bg-[#2563EB] border-[#2563EB] text-white font-semibold"
                  : "bg-[#0B101A] border-white/10 text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {page === "about" && (
        <article className="bg-[#0B101A] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-8">
          <header className="border-b border-white/10 pb-6">
            <p className="text-xs font-medium text-[#60A5FA] mb-2">
              Média d'information &amp; d'analyse financière indépendant
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              À propos d'Eradiz
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Eradiz (eradiz.site) est une plateforme éditoriale et pédagogique
              dédiée au suivi des marchés financiers mondiaux : Or (XAU/USD) et
              matières premières, paires Forex majeures et mineures,
              cryptomonnaies, indices boursiers internationaux et grandes
              actions cotées.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Notre mission éditoriale
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Les marchés financiers évoluent en continu sous l'influence des
              décisions de banques centrales (Fed, BCE, BoE, BoJ), des
              publications macroéconomiques (inflation CPI, emploi NFP, taux
              obligataires) et des flux de liquidité mondiaux. Eradiz aide les
              lecteurs et traders particuliers à relier rapidement l'actualité
              économique en direct à une lecture graphique claire et structurée.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Méthodologie &amp; sources d'information
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Pour chaque actif couvert, Eradiz croise plusieurs flux publics
              d'actualités financières (Google News, Bing News, Yahoo Finance)
              avec des cotations indicatives de marché et les graphiques
              interactifs TradingView. Nos dossiers pédagogiques présentent
              systématiquement les zones de supports et résistances clés ainsi
              que des cadres de gestion du risque adaptés à trois profils
              d'expérience : Débutant, Intermédiaire et Avancé.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Indépendance et transparence
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Eradiz est un service d'information gratuit financé par la
              publicité (notamment Google AdSense). Aucun contenu publié sur
              eradiz.site ne constitue un conseil en investissement personnalisé,
              une incitation à acheter ou vendre un instrument financier, ni une
              promesse de performance.
            </p>
          </section>

          <section className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Mail className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span>
                Contact éditorial :{" "}
                <a
                  href="mailto:contact@eradiz.site"
                  className="text-[#60A5FA] hover:underline font-medium"
                >
                  contact@eradiz.site
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("strategies")}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Explorer le guide des stratégies
            </button>
          </section>
        </article>
      )}

      {page === "privacy" && (
        <article className="bg-[#0B101A] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-8">
          <header className="border-b border-white/10 pb-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#60A5FA] mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Protection des données personnelles (RGPD)</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Politique de confidentialité &amp; Cookies
            </h1>
            <p className="mt-2 text-xs text-slate-400">
              Dernière mise à jour : {new Date().getFullYear()} — Domaine
              concerné : eradiz.site
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              1. Données collectées
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Vous pouvez consulter librement les actualités, marchés,
              graphiques TradingView et guides de stratégies d'Eradiz sans créer
              de compte. Si vous choisissez volontairement de vous connecter via
              Google ou par adresse e-mail (Firebase Authentication), nous
              enregistrons uniquement votre adresse e-mail, votre nom d'affichage
              et vos préférences personnelles (marchés suivis en watchlist,
              dossiers sauvegardés et niveau de stratégie préféré) afin de
              synchroniser votre espace entre vos appareils.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              2. Publicité et cookies Google AdSense
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Eradiz utilise <strong>Google AdSense</strong> pour financer le
              fonctionnement gratuit du site. Des fournisseurs tiers, y compris
              Google, utilisent des cookies pour diffuser des annonces en
              fonction des visites antérieures des utilisateurs sur eradiz.site
              ou sur d'autres sites web.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Grâce aux cookies publicitaires, Google et ses partenaires peuvent
              diffuser des annonces pertinentes adaptées aux centres d'intérêt
              des visiteurs. Vous pouvez à tout moment désactiver la publicité
              personnalisée en consultant les{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#60A5FA] hover:underline"
              >
                Paramètres des annonces Google
              </a>{" "}
              ou en savoir plus sur la façon dont Google utilise les données sur{" "}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#60A5FA] hover:underline"
              >
                policies.google.com/technologies/ads
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              3. Stockage local et cookies fonctionnels
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Eradiz utilise le stockage local du navigateur (localStorage /
              sessionStorage) uniquement pour mémoriser votre langue préférée
              (FR, EN, ES, DE, PT, IT) et améliorer le confort de navigation sur
              les dossiers consultés. Les graphiques interactifs embarqués sont
              fournis par TradingView selon leurs propres conditions techniques.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              4. Vos droits (accès, rectification, suppression)
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Conformément au Règlement Général sur la Protection des Données
              (RGPD), vous disposez d'un droit d'accès, de rectification et de
              suppression de vos données personnelles. Pour exercer ces droits
              ou demander la suppression complète de votre compte, écrivez-nous
              à{" "}
              <a
                href="mailto:contact@eradiz.site"
                className="text-[#60A5FA] hover:underline font-medium"
              >
                contact@eradiz.site
              </a>
              .
            </p>
          </section>
        </article>
      )}

      {page === "legal" && (
        <article className="bg-[#0B101A] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-8">
          <header className="border-b border-white/10 pb-6">
            <p className="text-xs font-medium text-[#60A5FA] mb-2">
              Informations réglementaires &amp; Contact
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Mentions légales &amp; Avertissement risques
            </h1>
          </header>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Éditeur du site
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Le site <strong>eradiz.site</strong> (Eradiz) est un média
              indépendant d'information et d'analyse pédagogique des marchés
              financiers. Pour toute question éditoriale, demande de correction
              ou contact commercial, vous pouvez nous joindre à l'adresse{" "}
              <a
                href="mailto:contact@eradiz.site"
                className="text-[#60A5FA] hover:underline font-medium"
              >
                contact@eradiz.site
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Hébergement et infrastructure
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              L'application web eradiz.site est hébergée sur l'infrastructure
              cloud Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723,
              États-Unis). L'authentification facultative et la synchronisation
              des favoris reposent sur Google Firebase.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Avertissement sur les risques financiers
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              L'ensemble des articles, actualités agrégées, graphiques
              TradingView, niveaux techniques (supports, résistances, pivots) et
              plans de stratégies publiés sur Eradiz sont fournis exclusivement
              à des fins d'information générale et d'éducation financière. Le
              trading sur les matières premières (Or, Pétrole), le Forex, les
              indices boursiers, les actions et les cryptomonnaies comporte un
              niveau de risque élevé pouvant entraîner la perte totale ou
              partielle du capital investi. Eradiz ne saurait être tenu
              responsable des décisions financières prises par ses utilisateurs.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Propriété intellectuelle
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              La marque Eradiz, la structure éditoriale, les synthèses originales
              et l'interface du site sont protégés par le droit d'auteur. Les
              dépêches d'actualités externes et les marques financières citées
              demeurent la propriété de leurs éditeurs respectifs, avec liens
              directs vers les sources d'origine.
            </p>
          </section>
        </article>
      )}
    </div>
  );
}
