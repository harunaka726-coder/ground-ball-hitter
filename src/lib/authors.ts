import type { Author } from "./types";

/** Local sample authors used by the seed specimens only. */
export const AUTHORS: Author[] = [
  { id: "user-aiko", handle: "aiko", name: "Aiko", avatarColor: "#E8710A" },
  { id: "user-ken", handle: "ken", name: "Ken", avatarColor: "#188038" },
  { id: "user-mira", handle: "mira", name: "Mira", avatarColor: "#A142F4" },
  { id: "user-jun", handle: "jun", name: "Jun", avatarColor: "#D93025" },
  { id: "user-reo", handle: "reo", name: "Reo", avatarColor: "#00897B" },
];

const UNKNOWN_AUTHOR_COLOR = "#5F6368";
const byId = new Map(AUTHORS.map((a) => [a.id, a]));
const byHandle = new Map(AUTHORS.map((a) => [a.handle, a]));

export function isLocalAuthorId(id: string): boolean {
  return byId.has(id);
}

export function getAuthor(id: string): Author {
  return (
    byId.get(id) ?? {
      id,
      handle: "unknown",
      name: "Unknown",
      avatarColor: UNKNOWN_AUTHOR_COLOR,
    }
  );
}

export function getAuthorByHandle(handle: string): Author | undefined {
  return byHandle.get(handle);
}

export function seedAuthorId(index: number): string {
  return AUTHORS[index % AUTHORS.length].id;
}
