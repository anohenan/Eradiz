import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { EDITORIAL_IMAGES } from "../data/marketsCatalog";
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  translateFirebaseAuthError,
} from "../services/firebase";
import { useLanguage } from "../contexts/LanguageContext";
import { EradizLogo } from "./EradizLogo";
import { LanguageSelector } from "./LanguageSelector";
import { MarketLogo } from "./MarketLogo";

type AuthMode = "login" | "register" | "reset";

const SHOWCASE_ASSETS = [
  { symbol: "XAU/USD", name: "Or Spot" },
  { symbol: "BTC/USD", name: "Bitcoin" },
  { symbol: "EUR/USD", name: "Euro / Dollar" },
  { symbol: "NAS100", name: "Nasdaq 100" },
  { symbol: "ETH/USD", name: "Ethereum" },
  { symbol: "NVDA", name: "Nvidia" },
  { symbol: "WTI", name: "Pétrole WTI" },
  { symbol: "CAC40", name: "CAC 40" },
];

export function AuthLandingPage() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setConfirmPassword("");
    resetMessages();
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setErrorMsg("Le service d'authentification n'est pas configuré.");
      return;
    }

    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setErrorMsg(translateFirebaseAuthError(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!isFirebaseConfigured || !auth) {
      setErrorMsg("Le service d'authentification n'est pas configuré.");
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Veuillez saisir une adresse e-mail valide.");
      return;
    }

    if (mode === "reset") {
      setLoading(true);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        setSuccessMsg(
          "Un e-mail de réinitialisation vient d'être envoyé à cette adresse. Vérifiez votre boîte de réception et vos spams."
        );
      } catch (error) {
        setErrorMsg(translateFirebaseAuthError(error));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (mode === "register" && password !== confirmPassword) {
      setErrorMsg("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const cleanName =
          fullName.trim().slice(0, 80) || cleanEmail.split("@")[0];
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Non-fatal if verification email is throttled
        }
        setSuccessMsg(
          "Compte créé avec succès. Ouverture de votre espace Eradiz…"
        );
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
    } catch (error) {
      setErrorMsg(translateFirebaseAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#05070B] text-white grid grid-cols-1 lg:grid-cols-12 overflow-x-hidden">
      {/* Left Full-Bleed Editorial Brand Canvas (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-7 relative flex-col justify-between p-12 xl:p-16 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={EDITORIAL_IMAGES.hero}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-22"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#05070B]/95 via-[#05070B]/84 to-[#0B162E]/88" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <EradizLogo />
          <p className="text-xs text-slate-400">
            Actualités · TradingView · Stratégies
          </p>
        </div>

        <div className="relative z-10 my-auto py-10 space-y-10 max-w-2xl">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#60A5FA]">
              {t.auth.leftKicker}
            </p>
            <h2 className="font-display text-4xl xl:text-[3.1rem] font-bold text-white leading-[1.08] tracking-tight [text-wrap:balance]">
              {t.auth.leftHeadline}
            </h2>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              {t.auth.leftSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10">
            <div>
              <p className="font-mono text-xs font-semibold text-[#60A5FA]">
                {t.auth.leftP1Label}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5">
                {t.auth.leftP1Title}
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {t.auth.leftP1Desc}
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#60A5FA]">
                {t.auth.leftP2Label}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5">
                {t.auth.leftP2Title}
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {t.auth.leftP2Desc}
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#60A5FA]">
                {t.auth.leftP3Label}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5">
                {t.auth.leftP3Title}
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {t.auth.leftP3Desc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {SHOWCASE_ASSETS.map((asset) => (
              <div
                key={asset.symbol}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-[#0B101A]/75 border border-white/8"
              >
                <MarketLogo
                  symbol={asset.symbol}
                  name={asset.name}
                  size="xs"
                />
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-white truncate">
                    {asset.symbol}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {asset.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-white/8">
          <span>© {new Date().getFullYear()} Eradiz</span>
          <span>{t.auth.leftDisclaimer}</span>
        </div>
      </aside>

      {/* Right Full-Screen Authentication Surface (100% viewport on mobile, full right half on desktop) */}
      <main
        aria-labelledby="entry-auth-title"
        className="lg:col-span-5 relative min-h-[100dvh] w-full bg-[#080C14] lg:border-l lg:border-white/10 flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 lg:px-12 xl:px-16"
      >
        {/* Subtle top ambient radial glow on mobile */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#2563EB]/12 via-[#2563EB]/4 to-transparent lg:hidden"
        />

        {/* Top Brand Bar + Language Switcher */}
        <div className="relative z-20 flex items-center justify-between gap-3">
          <div className="lg:hidden">
            <EradizLogo />
          </div>
          <span className="hidden lg:inline text-xs font-medium text-slate-400">
            {t.auth.secureMemberArea}
          </span>
          <LanguageSelector align="right" direction="down" compact />
        </div>

        {/* Vertically Centered Full-Screen Form Content */}
        <div className="relative z-10 w-full max-w-md mx-auto my-auto py-8">
          <div className="mb-7">
            <p className="text-xs font-medium text-[#60A5FA]">
              {mode === "login"
                ? t.auth.welcomeKicker
                : mode === "register"
                  ? t.auth.newAccountKicker
                  : t.auth.recoveryKicker}
            </p>
            <h1
              id="entry-auth-title"
              className="font-display text-3xl sm:text-[2rem] font-bold text-white tracking-tight mt-1.5 [text-wrap:balance]"
            >
              {mode === "login"
                ? t.auth.loginTitle
                : mode === "register"
                  ? t.auth.registerTitle
                  : t.auth.resetTitle}
            </h1>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {mode === "login"
                ? t.auth.loginSubtitle
                : mode === "register"
                  ? t.auth.registerSubtitle
                  : t.auth.resetSubtitle}
            </p>
          </div>

          {/* Connexion / Inscription Tabs */}
          {mode !== "reset" && (
            <div
              role="tablist"
              aria-label="Choisir connexion ou inscription"
              className="grid grid-cols-2 gap-1 p-1 bg-[#05070B] border border-white/10 rounded-xl mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => switchMode("login")}
                className={`py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === "login"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.auth.tabLogin}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => switchMode("register")}
                className={`py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === "register"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.auth.tabRegister}
              </button>
            </div>
          )}

          {/* Google Primary Button */}
          {mode !== "reset" && (
            <>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading}
                className="w-full h-12 px-4 flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-[#05070B] font-semibold text-sm rounded-xl transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#05070B]" />
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>
                  {mode === "register"
                    ? t.auth.googleRegister
                    : t.auth.googleContinue}
                </span>
              </button>

              <div className="relative my-6 flex items-center justify-center">
                <div className="w-full border-t border-white/10" />
                <span className="px-3 text-xs text-slate-400 bg-[#080C14] whitespace-nowrap">
                  {t.auth.orEmail}
                </span>
                <div className="w-full border-t border-white/10" />
              </div>
            </>
          )}

          {/* Email & Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="entry-fullname"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  {t.auth.nameLabel}
                </label>
                <input
                  id="entry-fullname"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.auth.namePlaceholder}
                  maxLength={80}
                  className="w-full h-12 px-4 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-xl text-sm text-white placeholder:text-slate-500 transition-colors"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="entry-email"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                {t.auth.emailLabel}
              </label>
              <input
                id="entry-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full h-12 px-4 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-xl text-sm text-white placeholder:text-slate-500 transition-colors"
              />
            </div>

            {mode !== "reset" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="entry-password"
                    className="block text-xs font-medium text-slate-300"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("reset")}
                      className="text-xs text-[#60A5FA] hover:text-white transition-colors whitespace-nowrap"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="entry-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full h-12 pl-4 pr-12 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-xl text-sm text-white placeholder:text-slate-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white"
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === "register" && (
              <div>
                <label
                  htmlFor="entry-confirm-password"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  {t.auth.confirmPasswordLabel}
                </label>
                <input
                  id="entry-confirm-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.auth.confirmPasswordPlaceholder}
                  className="w-full h-12 px-4 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-xl text-sm text-white placeholder:text-slate-500 transition-colors"
                />
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-200 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full h-12 px-4 flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === "login"
                  ? t.auth.submitLogin
                  : mode === "register"
                    ? t.auth.submitRegister
                    : t.auth.submitReset}
              </span>
            </button>

            {mode === "reset" && (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                {t.auth.backToLogin}
              </button>
            )}
          </form>

          {mode !== "reset" && (
            <p className="mt-6 text-center text-xs text-slate-400">
              {mode === "login" ? (
                <>
                  {t.auth.noAccountYet}{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="text-[#60A5FA] hover:text-white font-semibold transition-colors"
                  >
                    {t.auth.registerFree}
                  </button>
                </>
              ) : (
                <>
                  {t.auth.alreadyRegistered}{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-[#60A5FA] hover:text-white font-semibold transition-colors"
                  >
                    {t.auth.signInNow}
                  </button>
                </>
              )}
            </p>
          )}
        </div>

        {/* Bottom Quiet Line */}
        <div className="relative z-10 text-center lg:text-left text-[11px] text-slate-500 pt-4">
          <span className="lg:hidden">
            © {new Date().getFullYear()} Eradiz ·{" "}
          </span>
          <span>{t.auth.bottomSyncNote}</span>
        </div>
      </main>
    </div>
  );
}
