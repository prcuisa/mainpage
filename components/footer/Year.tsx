"use client";
import { useEffect, useState } from "react";

/** Copyright year: rendered at build time, then corrected on the client if the page is older than the year. */
export function Year() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <span suppressHydrationWarning>{year}</span>;
}
