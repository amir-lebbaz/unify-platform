export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  mimeType: "image/webp" | "image/jpeg";
  width: number;
  height: number;
  sizeKb: number;
}

/**
 * Compresses a raw phone/gallery image on the client using an offscreen HTML5 <canvas>.
 * - Resizes proportionally to maxWidth (default 900px, or 800px for project dossier)
 * - Exports as image/webp at quality (default 0.75, or 0.65 for project dossier)
 * - Optionally enforces maxBytes (e.g. 100 KB for Supabase Free Tier)
 */
export async function compressLandmarkImage(
  file: File,
  maxWidth = 900,
  quality = 0.75,
  maxBytes?: number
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

    const toBlob = (mime: "image/webp" | "image/jpeg", q: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, q));

    let blob = await toBlob("image/webp", quality);
    let mimeType: "image/webp" | "image/jpeg" = "image/webp";

    if (!blob || blob.type !== "image/webp") {
      blob = await toBlob("image/jpeg", quality);
      mimeType = "image/jpeg";
    }

    if (!blob) {
      throw new Error("فشل ضغط الصورة.");
    }

    if (maxBytes && blob.size > maxBytes) {
      throw new Error(
        `حجم الصورة بعد الضغط (${(blob.size / 1024).toFixed(1)} KB) يتجاوز الحد الأقصى (${Math.round(
          maxBytes / 1024
        )} KB).`
      );
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("فشل قراءة الصورة المضغوطة."));
      reader.readAsDataURL(blob!);
    });

    return {
      blob,
      dataUrl,
      mimeType,
      width,
      height,
      sizeKb: Number((blob.size / 1024).toFixed(1)),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
