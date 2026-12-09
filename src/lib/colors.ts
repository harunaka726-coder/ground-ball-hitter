export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const to = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function hexToRgb(hex: string): Rgb {
  const cleaned = hex.replace("#", "");
  return {
    r: parseInt(cleaned.slice(0, 2), 16),
    g: parseInt(cleaned.slice(2, 4), 16),
    b: parseInt(cleaned.slice(4, 6), 16),
  };
}

/** RGB → HSL (h: 0–360, s/l: 0–100) */
export function rgbToHsl({ r, g, b }: Rgb): {
  h: number;
  s: number;
  l: number;
} {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function colorDistance(a: Rgb, b: Rgb): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * 画像のピクセルからドミナント色とアクセント色を抽出。
 * 32³ バケツ量子化で面積最大をドミナント、色距離が十分離れた次点をアクセントとする。
 */
export function extractPaletteFromImageData(imageData: ImageData): {
  dominant: string;
  accent: string;
  hue: number;
  lightness: number;
} {
  const { data } = imageData;
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
  const step = 4; // RGBA stride は 4。サンプリング密度を下げる場合は i += 16 等

  for (let i = 0; i < data.length; i += step * 4) {
    const a = data[i + 3];
    if (a < 128) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // 8bit → 5bit 量子化（32 段階）
    const qr = r >> 3;
    const qg = g >> 3;
    const qb = b >> 3;
    const key = `${qr},${qg},${qb}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
      existing.r += r;
      existing.g += g;
      existing.b += b;
    } else {
      buckets.set(key, { count: 1, r, g, b });
    }
  }

  const ranked = [...buckets.values()]
    .map((bucket) => ({
      count: bucket.count,
      rgb: {
        r: bucket.r / bucket.count,
        g: bucket.g / bucket.count,
        b: bucket.b / bucket.count,
      } satisfies Rgb,
    }))
    .sort((a, b) => b.count - a.count);

  const dominantRgb = ranked[0]?.rgb ?? { r: 128, g: 128, b: 128 };
  const accentRgb =
    ranked.find((c) => colorDistance(c.rgb, dominantRgb) > 45)?.rgb ??
    ranked[1]?.rgb ??
    {
      r: Math.min(255, dominantRgb.r + 40),
      g: Math.min(255, dominantRgb.g + 40),
      b: Math.min(255, dominantRgb.b + 40),
    };

  const hsl = rgbToHsl(dominantRgb);

  return {
    dominant: rgbToHex(dominantRgb),
    accent: rgbToHex(accentRgb),
    hue: hsl.h,
    lightness: hsl.l,
  };
}

/** data URL 画像からパレットを抽出 */
export async function extractPaletteFromDataUrl(dataUrl: string): Promise<{
  dominant: string;
  accent: string;
  hue: number;
  lightness: number;
}> {
  const img = await loadImage(dataUrl);
  const size = 96;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { dominant: "#808080", accent: "#A0A0A0", hue: 0, lightness: 50 };
  }
  ctx.drawImage(img, 0, 0, size, size);
  return extractPaletteFromImageData(ctx.getImageData(0, 0, size, size));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}
