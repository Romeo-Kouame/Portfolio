import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

const ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect x="9" y="7.5" width="7" height="25" rx="2" fill="#f5f5f5"/><path d="M17.8 7.5h3.7a7.9 7.9 0 0 1 0 15.8h-3.7Z" fill="#00de51"/><path d="M19.4 24.6h6.7l5 7.9h-6.7Z" fill="#f5f5f5"/></svg>',
)}`;

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0f0f0f' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICON} width={180} height={180} alt="" />
    </div>,
    size,
  );
}
