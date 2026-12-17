import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

const ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M8.2 28a12 12 0 1 1 23.6 0Z" fill="#ff6a3a"/><path d="M5 31.2h30" stroke="#fbe9d7" stroke-width="2.4" stroke-linecap="round"/><path transform="translate(0 4)" d="M8 15.5q4.5-5 9.4-1l1.2-2.2 1.4 1.5 1.4-1.5 1.2 2.2q4.9-4 9.4 1-3.7-.4-5 2.7-2.7-1.1-4.2 1.2L20 22l-2.8-2.6q-1.5-2.3-4.2-1.2-1.3-3.1-5-2.7Z" fill="#0f1a2b"/></svg>',
)}`;

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0f1a2b' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICON} width={180} height={180} alt="" />
    </div>,
    size,
  );
}
