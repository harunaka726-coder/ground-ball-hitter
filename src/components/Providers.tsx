"use client";

import { useEffect, type ReactNode } from "react";
import { SpecimensProvider } from "@/hooks/useSpecimens";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Clean up any leftover Service Worker from other localhost:3000 apps
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((r) => void r.unregister()))
        .catch(() => {});
    }
  }, []);

  return (
    <I18nProvider>
      <SpecimensProvider>{children}</SpecimensProvider>
    </I18nProvider>
  );
}
