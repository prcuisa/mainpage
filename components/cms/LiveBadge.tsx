"use client";
import { useEffect, useState } from "react";
import { liveStatus, short, timeAgo, type LiveStatus } from "@/lib/cms";

/** "prcuisa.com · live · abc1234 · 3 min ago", read from /api/cms/status. */
export function LiveBadge() {
  const [s, setS] = useState<LiveStatus | null | undefined>(undefined);
  const [host, setHost] = useState("");
  useEffect(() => {
    setHost(location.host);
    liveStatus().then(setS);
  }, []);
  return (
    <span className="cms-live" data-state={s === undefined ? "loading" : s ? "ok" : "unknown"}>
      <i aria-hidden />
      <span>
        {host || "website"} · {s === undefined ? "checking…" : "online"}
        {s?.sha ? <> · {short(s.sha)}</> : null}
        {s?.builtAt ? <> · {timeAgo(s.builtAt)}</> : null}
      </span>
    </span>
  );
}
