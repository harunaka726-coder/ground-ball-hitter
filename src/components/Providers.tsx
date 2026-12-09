"use client";

import type { ReactNode } from "react";
import { SpecimensProvider } from "@/hooks/useSpecimens";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <SpecimensProvider>{children}</SpecimensProvider>
    </I18nProvider>
  );
}
