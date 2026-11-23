// Links typed in the back-office are often missing their protocol
// ("www.linkedin.com/in/..."). Without one, the browser treats the href as a
// path on this site and the link breaks, so prepend https:// when needed.
export function externalUrl(url) {
    if (!url) return url;
    const trimmed = String(url).trim();
    if (/^(https?:|mailto:|tel:)/i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('#')) {
        return trimmed;
    }
    return `https://${trimmed.replace(/^\/+/, '')}`;
}
