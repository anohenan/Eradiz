import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, X } from "lucide-react";
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  translateFirebaseAuthError,
} from "../services/firebase";
import { EradizLogo } from "./EradizLogo";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextMessage?: string | null;
}

type AuthMode = "login" | "register" | "reset";

export function AuthModal({ isOpen, onClose, contextMessage }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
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
      onClose();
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
          "Un e-mail de réinitialisation vient d'être envoyé à cette adresse. Vérifiez votre boîte de réception (et vos spams)."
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

    setLoading(true);
    try {
      if (mode === "register") {
        const cleanName = fullName.trim() || cleanEmail.split("@")[0];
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
          // Non-fatal if verification email rate-limited
        }
        setSuccessMsg(
          "Compte créé avec succès. Un lien de vérification a été envoyé à votre e-mail pour activer la sauvegarde cloud."
        );
        window.setTimeout(() => {
          onClose();
        }, 1400);
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        onClose();
      }
    } catch (error) {
      setErrorMsg(translateFirebaseAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 min-h-[100dvh] w-full overflow-y-auto bg-[#05070B] text-white flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between">
        <EradizLogo />
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#0B101A] border border-white/10 rounded-lg transition-colors whitespace-nowrap"
          aria-label="Fermer la page de connexion"
        >
          <X className="w-4 h-4" />
          <span>Fermer</span>
        </button>
      </div>

      <div className="w-full max-w-md mx-auto my-auto py-8">
        <div className="mb-6">
          <p className="text-xs font-medium text-[#60A5FA]">
            Espace membre Eradiz
          </p>
          <h2
            id="auth-modal-title"
            className="font-display text-3xl font-bold text-white mt-1.5 tracking-tight"
          >
            {mode === "login"
              ? "Accéder à votre espace"
              : mode === "register"
                ? "Créer un compte Eradiz"
                : "Réinitialiser le mot de passe"}
          </h2>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            {contextMessage ||
              "Synchronisez vos marchés favoris, vos dossiers d'actualités et votre niveau de stratégie sur tous vos appareils."}
          </p>
        </div>

        {/* Mode Switcher */}
        {mode !== "reset" && (
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#05070B] border border-white/10 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === "login"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === "register"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Inscription
            </button>
          </div>
        )}

        {/* Google Sign-In Button */}
        {mode !== "reset" && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="w-full h-11 px-4 flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-[#05070B] font-semibold text-sm rounded-lg transition-colors disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#05070B]" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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
              <span>Continuer avec Google</span>
            </button>

            <div className="relative my-5 flex items-center justify-center">
              <div className="w-full border-t border-white/10" />
              <span className="px-3 text-xs text-slate-400 bg-[#05070B] whitespace-nowrap">
                ou avec votre e-mail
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
                htmlFor="auth-fullname"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Prénom ou pseudo
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. Yann Trader"
                maxLength={80}
                className="w-full h-11 px-3.5 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-lg text-sm text-white placeholder:text-slate-500 transition-colors"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Adresse e-mail
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
              className="w-full h-11 px-3.5 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-lg text-sm text-white placeholder:text-slate-500 transition-colors"
            />
          </div>

          {mode !== "reset" && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-slate-300"
                >
                  Mot de passe
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => switchMode("reset")}
                    className="text-xs text-[#60A5FA] hover:text-white transition-colors"
                  >
                    Mot de passe oublié ?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6 caractères minimum"
                  className="w-full h-11 pl-3.5 pr-11 bg-[#05070B] border border-white/12 focus:border-[#2563EB] focus:outline-none rounded-lg text-sm text-white placeholder:text-slate-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white"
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

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full h-11 px-4 flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === "login"
                ? "Se connecter par e-mail"
                : mode === "register"
                  ? "Créer mon compte"
                  : "Envoyer le lien"}
            </span>
          </button>

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="w-full py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Retour à la connexion
            </button>
          )}
        </form>
      </div>

      <p className="w-full max-w-6xl mx-auto text-center text-[11px] text-slate-500">
        © {new Date().getFullYear()} Eradiz · Synchronisation sécurisée
      </p>
    </div>
  );
}
