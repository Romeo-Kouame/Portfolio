/** next/image can only optimise local files and the Blob store declared in next.config. */
export function canOptimize(url: string): boolean {
  return url.startsWith('/') || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url);
}
