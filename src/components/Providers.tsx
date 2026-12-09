"use client";

import { useEffect, type ReactNode } from "react";
import { AuthModal } from "@/components/AuthModal";
import { AuthProvider } from "@/hooks/useAuth";
import { SpecimensProvider } from "@/hooks/useSpecimens";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((r) => void r.unregister()))
        .catch(() => {});
    }
  }, []);

  return (
    <I18nProvider>
      <AuthProvider>
        <SpecimensProvider>
          {children}
          <AuthModal />
        </SpecimensProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
