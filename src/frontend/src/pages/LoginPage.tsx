import { Button } from "@/components/ui/button";
import { Loader2, LogIn } from "lucide-react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage({
  onNavigate,
}: { onNavigate: (p: Page) => void }) {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div
        className="max-w-md w-full bg-card rounded-2xl shadow-card-md p-10 text-center"
        data-ocid="login.modal"
      >
        <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <LogIn size={28} className="text-accent" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Sign in to continue
        </h2>
        <p className="text-muted-foreground text-sm mb-8">
          This section requires authentication. Please sign in with your
          Internet Identity to access your personal data.
        </p>
        <Button
          onClick={() => login()}
          disabled={isLoggingIn}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 text-sm font-semibold"
          data-ocid="login.primary_button"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Connecting...
            </>
          ) : (
            <>
              <LogIn className="mr-2 h-4 w-4" /> Sign in with Internet Identity
            </>
          )}
        </Button>
        <p className="text-xs text-muted-foreground mt-4">
          Or{" "}
          <button
            type="button"
            className="text-accent hover:underline font-medium"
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
