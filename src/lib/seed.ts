import { getAuthor, seedAuthorId } from "./authors";
import { extractPaletteFromDataUrl } from "./colors";
import type { Specimen, TextureTag } from "./types";

interface SeedSpec {
  id: string;
  file: string;
  texture: TextureTag;
  daysAgo: number;
  location?: string;
  memo?: string;
}

export const SEED_SPECS: SeedSpec[] = [
  { id: "seed-01", file: "seed-01-asphalt-dark.jpg", texture: "アスファルト", daysAgo: 29, location: "Tokyo, alley", memo: "After rain, still matte." },
  { id: "seed-02", file: "seed-02-asphalt-light.jpg", texture: "アスファルト", daysAgo: 28, location: "Osaka", memo: "Pale noon asphalt." },
  { id: "seed-03", file: "seed-03-asphalt-wet.jpg", texture: "アスファルト", daysAgo: 27, location: "Yokohama", memo: "Mirror sky in the wet." },
  { id: "seed-04", file: "seed-04-brick-red.jpg", texture: "タイル・レンガ", daysAgo: 26, location: "Kyoto", memo: "Warm brick rhythm." },
  { id: "seed-05", file: "seed-05-brick-yellow.jpg", texture: "タイル・レンガ", daysAgo: 25, location: "Nara" },
  { id: "seed-06", file: "seed-06-cobble-gray.jpg", texture: "タイル・レンガ", daysAgo: 24, location: "Kanazawa", memo: "Cool cobbles." },
  { id: "seed-07", file: "seed-07-tile-blue.jpg", texture: "タイル・レンガ", daysAgo: 23, location: "Chiba", memo: "Pool-blue glaze." },
  { id: "seed-08", file: "seed-08-tile-cream.jpg", texture: "タイル・レンガ", daysAgo: 22, location: "Saitama" },
  { id: "seed-09", file: "seed-09-tile-terracotta.jpg", texture: "タイル・レンガ", daysAgo: 21, location: "Fukuoka", memo: "Dusty terracotta." },
  { id: "seed-10", file: "seed-10-gravel-beige.jpg", texture: "土・砂利", daysAgo: 20, location: "Park path" },
  { id: "seed-11", file: "seed-11-gravel-gray.jpg", texture: "土・砂利", daysAgo: 19, location: "Station forecourt" },
  { id: "seed-12", file: "seed-12-soil-cracked.jpg", texture: "土・砂利", daysAgo: 18, location: "Riverbank", memo: "Drought cracks." },
  { id: "seed-13", file: "seed-13-sand.jpg", texture: "土・砂利", daysAgo: 17, location: "Beach edge" },
  { id: "seed-14", file: "seed-14-leaves-autumn.jpg", texture: "植物・落ち葉", daysAgo: 16, location: "Temple walk", memo: "Maple carpet." },
  { id: "seed-15", file: "seed-15-moss-green.jpg", texture: "植物・落ち葉", daysAgo: 15, location: "Stone garden" },
  { id: "seed-16", file: "seed-16-grass-soil.jpg", texture: "植物・落ち葉", daysAgo: 14, location: "Neighborhood park" },
  { id: "seed-17", file: "seed-17-pine-needles.jpg", texture: "植物・落ち葉", daysAgo: 13, location: "Forest trail", memo: "Pine scent day." },
  { id: "seed-18", file: "seed-18-puddle.jpg", texture: "水・氷", daysAgo: 12, location: "Sidewalk", memo: "Sky puddle." },
  { id: "seed-19", file: "seed-19-ice.jpg", texture: "水・氷", daysAgo: 11, location: "Early morning" },
  { id: "seed-20", file: "seed-20-snow.jpg", texture: "水・氷", daysAgo: 10, location: "Hokkaido", memo: "Thin snow veil." },
  { id: "seed-21", file: "seed-21-concrete.jpg", texture: "アスファルト", daysAgo: 9, location: "Garage apron" },
  { id: "seed-22", file: "seed-22-metal-grate.jpg", texture: "その他", daysAgo: 8, location: "Downtown", memo: "Iron grid." },
  { id: "seed-23", file: "seed-23-paint-stripe.jpg", texture: "アスファルト", daysAgo: 7, location: "Crossing" },
  { id: "seed-24", file: "seed-24-petals.jpg", texture: "植物・落ち葉", daysAgo: 6, location: "Avenue", memo: "Petal confetti." },
  { id: "seed-25", file: "seed-25-pavers-green.jpg", texture: "タイル・レンガ", daysAgo: 5, location: "Campus" },
  { id: "seed-26", file: "seed-26-wood-deck.jpg", texture: "その他", daysAgo: 4, location: "Pier", memo: "Boardwalk grain." },
  { id: "seed-27", file: "seed-27-mud.jpg", texture: "土・砂利", daysAgo: 3, location: "Field edge" },
  { id: "seed-28", file: "seed-28-marble.jpg", texture: "タイル・レンガ", daysAgo: 2, location: "Lobby plaza" },
  { id: "seed-29", file: "seed-29-lava-rock.jpg", texture: "土・砂利", daysAgo: 1, location: "Garden bed", memo: "Black lava." },
  { id: "seed-30", file: "seed-30-mossy-cobble.jpg", texture: "植物・落ち葉", daysAgo: 0, location: "Old town", memo: "Moss joints." },
];

const SEED_VERSION = "photo-v5-social";

export function seedImagePath(file: string): string {
  return `/seeds/${file}`;
}

export async function generateSeedSpecimens(): Promise<Specimen[]> {
  const now = Date.now();

  return Promise.all(
    SEED_SPECS.map(async (spec, index) => {
      const imageDataUrl = seedImagePath(spec.file);
      const palette = await extractPaletteFromDataUrl(imageDataUrl);
      const baseLikes = 3 + ((index * 7) % 24);

      return {
        id: spec.id,
        imageDataUrl,
        texture: spec.texture,
        palette,
        collectedAt: new Date(
          now - spec.daysAgo * 24 * 60 * 60 * 1000,
        ).toISOString(),
        location: spec.location,
        memo: spec.memo,
        authorId: seedAuthorId(index),
        author: getAuthor(seedAuthorId(index)),
        liked: false,
        saved: false,
        likeCount: baseLikes,
        comments: [],
        isSeed: true,
      } satisfies Specimen;
    }),
  );
}

export { SEED_VERSION };
