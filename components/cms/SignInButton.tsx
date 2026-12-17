"use client";
import { useState } from "react";
import { Github, Loader2 } from "lucide-react";

/** Starts Keystatic's GitHub OAuth flow, and returns to the page that was asked for. */
export function SignInButton() {
  const [busy, setBusy] = useState(false);
  return (
    <a
      href="/api/keystatic/github/login"
      onClick={(e) => {
        const from = location.pathname.replace(/^\/keystatic\/?/, "");
        if (from) {
          e.preventDefault();
          location.href = `/api/keystatic/github/login?from=${encodeURIComponent(from)}`;
        }
        setBusy(true);
      }}
      aria-busy={busy}
      className="cms-btn cms-btn--primary"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Github className="h-4 w-4" aria-hidden />}
      {busy ? "Opening GitHub…" : "Continue with GitHub"}
    </a>
  );
}
