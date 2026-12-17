import 'server-only';

// Fetches the display face from Google Fonts, limited to the glyphs used, for
// generated images. On failure the image falls back to the built-in font.
export async function loadGoogleFont(family: string, weight: number, width: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wdth,wght@${width},${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url, { cache: 'force-cache' })).text();
    const source = /src: url\((.+?)\) format\('(opentype|truetype)'\)/.exec(css);
    if (!source) return null;
    const res = await fetch(source[1], { cache: 'force-cache' });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}
