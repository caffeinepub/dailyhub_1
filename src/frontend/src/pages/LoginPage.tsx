import { Loader2, LogIn, Sparkles } from "lucide-react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage({
  onNavigate,
}: { onNavigate: (p: Page) => void }) {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-8"
      style={{
        background:
          "radial-gradient(ellipse at 50% 0%, oklch(0.65 0.22 200 / 0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, oklch(0.72 0.18 75 / 0.06) 0%, transparent 50%)",
      }}
    >
      <div
        className="max-w-md w-full holo-card rounded-2xl p-10 text-center"
        data-ocid="login.modal"
      >
        {/* Holographic icon */}
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.15), oklch(0.65 0.22 200 / 0.15))",
            border: "1px solid oklch(0.72 0.18 75 / 0.3)",
            boxShadow: "0 0 20px oklch(0.72 0.18 75 / 0.2)",
          }}
        >
          <Sparkles size={28} style={{ color: "oklch(0.72 0.18 75)" }} />
        </div>
        <h2 className="font-display text-2xl font-bold mb-2 holo-text">
          Sign in to continue
        </h2>
        <p className="text-muted-foreground text-sm mb-8">
          This section requires authentication. Please sign in with your
          Internet Identity to access your personal data.
        </p>
        <button
          type="button"
          onClick={() => login()}
          disabled={isLoggingIn}
          className="btn-gold w-full flex items-center justify-center gap-2 h-11 rounded-lg text-sm font-semibold"
          data-ocid="login.primary_button"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Connecting...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" /> Sign in with Internet Identity
            </>
          )}
        </button>
        <p className="text-xs text-muted-foreground mt-4">
          Or{" "}
          <button
            type="button"
            className="hover:underline font-medium"
            style={{ color: "oklch(0.65 0.22 200)" }}
            onClick={() => onNavigate("marketplace")}
            data-ocid="login.marketplace.link"
          >
            browse the marketplace
          </button>{" "}
          without signing in.
        </p>
      </div>
    </div>
  );
}
