"use client";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { StudioChrome } from "./StudioChrome";
import { StudioDashboard } from "./StudioDashboard";

/* Keystatic is large; load it only once someone is signed in (the login screen stays light). */
const KeystaticApp = dynamic(() => import("@/app/keystatic/keystatic"), {
  ssr: false,
  loading: () => (
    <div className="cms-boot" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      <span>Opening Studio…</span>
    </div>
  ),
});

/** The Keystatic dashboard plus PRCUISA's own layer: notifications, publish status and shortcuts. */
export function Studio({ mode }: { mode: "github" | "local" }) {
  return (
    <>
      <KeystaticApp />
      <StudioDashboard mode={mode} />
      <StudioChrome mode={mode} />
    </>
  );
}
