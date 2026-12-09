import { Suspense } from "react";
import { AuthorPageClient } from "./AuthorPageClient";

export default function AuthorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-full flex-1 items-center justify-center bg-white">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--md-primary)] border-t-transparent" />
        </div>
      }
    >
      <AuthorPageClient />
    </Suspense>
  );
}
