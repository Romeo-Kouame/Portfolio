/** next/image can only optimise local files and the Blob store declared in next.config. */
export function canOptimize(url: string): boolean {
  return url.startsWith('/') || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url);
}

/** The props that show a blurred copy first, when the picture has one. */
export function blurProps(blur: string | undefined): { placeholder?: 'blur'; blurDataURL?: string } {
  return blur ? { placeholder: 'blur', blurDataURL: blur } : {};
}
