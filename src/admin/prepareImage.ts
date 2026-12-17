// Screenshots often weigh several megabytes. They are reduced and turned into
// WebP in the browser, before being sent, and a tiny blurred copy is kept to
// show while the real one loads.

const MAX_SIDE = 2000;
const BLUR_WIDTH = 16;
const QUALITY = 0.86;
const READABLE = ['image/jpeg', 'image/png', 'image/webp'];

export interface PreparedImage {
  file: File;
  blur?: string;
}

/** The size that fits in a square of that side, never larger than the original. */
export function fit(width: number, height: number, side: number): { width: number; height: number } {
  const ratio = Math.min(1, side / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

function draw(bitmap: ImageBitmap, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  context.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

/** Falls back to the original file whenever anything goes wrong, or when it was lighter already. */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!READABLE.includes(file.type)) return { file };
  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(file);
    const small = fit(bitmap.width, bitmap.height, BLUR_WIDTH);
    const blur = draw(bitmap, small.width, small.height).toDataURL('image/webp', 0.6);
    const { width, height } = fit(bitmap.width, bitmap.height, MAX_SIDE);
    const canvas = draw(bitmap, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', QUALITY));
    const lighter = blob && blob.type === 'image/webp' && blob.size < file.size;
    return { file: lighter ? new File([blob], file.name.replace(/\.[^.]*$/, '.webp'), { type: 'image/webp' }) : file, blur };
  } catch {
    return { file };
  } finally {
    bitmap?.close();
  }
}
