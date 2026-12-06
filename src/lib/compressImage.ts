export interface CompressedImageResult {
  blob: Blob;
  mimeType: "image/webp" | "image/jpeg";
  width: number;
  height: number;
}

/**
 * Compresses a raw phone/gallery image on the client using an offscreen HTML5 <canvas>.
 * - Resizes proportionally to maxWidth (default 900px)
 * - Exports as image/webp at quality 0.75 (with image/jpeg 0.75 fallback)
 */
export async function compressLandmarkImage(
  file: File,
  maxWidth = 900,
  quality = 0.75
): Promise<CompressedImageResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("تعذر قراءة الصورة المختارة."));
      el.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("تعذر تهيئة معالج الصور في المتصفح.");
    }
    ctx.drawImage(img, 0, 0, width, height);

    const toBlob = (mime: "image/webp" | "image/jpeg") =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));

    let blob = await toBlob("image/webp");
    let mimeType: "image/webp" | "image/jpeg" = "image/webp";

    if (!blob || blob.type !== "image/webp") {
      blob = await toBlob("image/jpeg");
      mimeType = "image/jpeg";
    }

    if (!blob) {
      throw new Error("فشل ضغط الصورة.");
    }

    return { blob, mimeType, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
