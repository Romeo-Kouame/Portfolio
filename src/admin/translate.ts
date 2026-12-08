// Free, no-key translation via the MyMemory API. Best-effort: anonymous usage
// is rate-limited and struggles with long text, so failures are surfaced to
// the admin rather than silently producing garbage.
export async function translateFrToEn(text: string | undefined): Promise<string> {
  const trimmed = (text || '').trim();
  if (!trimmed) return '';
  if (trimmed.length > 480) {
    throw new Error('Texte trop long pour la traduction automatique (max ~480 caractères). Traduisez-le à la main.');
  }
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=fr|en`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Échec de la traduction automatique.');
  const json = (await res.json()) as { responseData?: { translatedText?: string } };
  const translated = json.responseData?.translatedText;
  if (!translated) throw new Error('Traduction indisponible pour le moment.');
  return translated;
}
