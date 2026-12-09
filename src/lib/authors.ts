import type { Author } from "./types";

export const CURRENT_USER_ID = "user-me";

export const AUTHORS: Author[] = [
  {
    id: CURRENT_USER_ID,
    handle: "me",
    name: "You",
    avatarColor: "#1A73E8",
  },
  {
    id: "user-aiko",
    handle: "aiko",
    name: "Aiko",
    avatarColor: "#E8710A",
  },
  {
    id: "user-ken",
    handle: "ken",
    name: "Ken",
    avatarColor: "#188038",
  },
  {
    id: "user-mira",
    handle: "mira",
    name: "Mira",
    avatarColor: "#A142F4",
  },
  {
    id: "user-jun",
    handle: "jun",
    name: "Jun",
    avatarColor: "#D93025",
  },
  {
    id: "user-reo",
    handle: "reo",
    name: "Reo",
    avatarColor: "#00897B",
  },
];

const byId = new Map(AUTHORS.map((a) => [a.id, a]));
const byHandle = new Map(AUTHORS.map((a) => [a.handle, a]));

export function getAuthor(id: string): Author {
  return byId.get(id) ?? AUTHORS[0];
}

export function getAuthorByHandle(handle: string): Author | undefined {
  return byHandle.get(handle);
}

export function seedAuthorId(index: number): string {
  const pool = AUTHORS.filter((a) => a.id !== CURRENT_USER_ID);
  return pool[index % pool.length].id;
}
