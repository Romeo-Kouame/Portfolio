import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: '#0f6b4c' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 96, height: 124, background: '#f6f7f4', paddingTop: 22, gap: 10 }}>
        <div style={{ width: 58, height: 8, borderRadius: 4, background: '#1c1a27' }} />
        <div style={{ width: 38, height: 8, borderRadius: 4, background: '#1c1a27', alignSelf: 'flex-start', marginLeft: 19 }} />
        <div style={{ marginTop: 8, fontSize: 36, fontWeight: 800, color: '#5b35d5' }}>RK</div>
      </div>
    </div>,
    size,
  );
}
