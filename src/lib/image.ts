/**
 * 画像を正方形に中央クロップし JPEG 再エンコード。
 * Canvas 経由のため EXIF は自動的に除去される。
 */
export async function cropSquareAndStripExif(
  source: Blob | string,
  outputSize = 720,
  quality = 0.88,
): Promise<string> {
  const objectUrl =
    typeof source === "string" ? source : URL.createObjectURL(source);

  try {
    const img = await loadImage(objectUrl);
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not available");

    ctx.drawImage(img, sx, sy, side, side, 0, 0, outputSize, outputSize);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    if (typeof source !== "string") {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

/** video フレームを正方形 JPEG（EXIF なし）で取得 */
export function captureVideoFrameSquare(
  video: HTMLVideoElement,
  outputSize = 720,
  quality = 0.88,
): string {
  const side = Math.min(video.videoWidth, video.videoHeight);
  const sx = (video.videoWidth - side) / 2;
  const sy = (video.videoHeight - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");

  // フロントカメラ想定時のミラーを戻すため、背面カメラは通常描画
  ctx.drawImage(video, sx, sy, side, side, 0, 0, outputSize, outputSize);
  return canvas.toDataURL("image/jpeg", quality);
}
