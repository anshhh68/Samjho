"use client";

import { useEffect } from "react";

/** Registers public/sw.js (the offline shell) in production builds only. */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline support is a bonus; the site works the same without it.
    });
  }, []);
  return null;
}
