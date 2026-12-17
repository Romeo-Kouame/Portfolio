import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

const ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect x="5" y="6" width="30" height="28" rx="5" fill="#e53935" stroke="#111" stroke-width="2.5"/><path d="M6.3 28.5h27.4v1.5a2.8 2.8 0 0 1-2.8 2.8H9.1A2.8 2.8 0 0 1 6.3 30Z" fill="#b3221d"/><g stroke="#111" stroke-width="2"><circle cx="14" cy="14" r="4.3" fill="#f25c51"/><circle cx="26" cy="14" r="4.3" fill="#f25c51"/><circle cx="14" cy="23" r="4.3" fill="#f25c51"/><circle cx="26" cy="23" r="4.3" fill="#f25c51"/></g></svg>',
)}`;

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#aee1ff' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICON} width={180} height={180} alt="" />
    </div>,
    size,
  );
}
