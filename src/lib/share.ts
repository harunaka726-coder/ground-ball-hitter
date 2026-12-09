export function specimenUrl(id: string): string {
  if (typeof window === "undefined") return `/p/${id}`;
  return `${window.location.origin}/p/${encodeURIComponent(id)}`;
}

export async function shareSpecimen(id: string): Promise<"shared" | "copied"> {
  const url = specimenUrl(id);

  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ url, title: "Ground-ball Hitter" });
      return "shared";
    } catch {
      // fall through
    }
  }

  await navigator.clipboard.writeText(url);
  return "copied";
}
