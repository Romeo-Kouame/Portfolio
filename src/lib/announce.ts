/**
 * Says something to screen readers through the page's one polite live region
 * (#announcer, in the layout), for changes that are only seen: the theme, for one.
 */
export function announce(text: string): void {
  const box = document.getElementById('announcer');
  if (!box) return;
  // Emptied first, so the same sentence twice is still read twice.
  box.textContent = '';
  window.setTimeout(() => {
    box.textContent = text;
  }, 80);
}
