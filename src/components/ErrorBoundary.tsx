import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: "",
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "Une erreur inattendue est survenue.",
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Eradiz ErrorBoundary:", error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: "" });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#05070B] text-white flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#0B101A] border border-white/10 rounded-xl p-8 text-center">
            <h1 className="font-display text-xl font-bold text-white mb-3">
              Une erreur d'affichage est survenue
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              L'interface a rencontré un incident temporaire. Vous pouvez
              recharger Eradiz pour reprendre votre veille de marché.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
            >
              Recharger Eradiz
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
