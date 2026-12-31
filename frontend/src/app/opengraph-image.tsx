import { ImageResponse } from 'next/og';
import { SITE_URL } from '@/lib/seo';

export const alt = 'Vinish Purohit — Web Developer & Frontend Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: 'linear-gradient(135deg, #08090d 55%, #312e81 100%)',
          color: '#f8fafc',
        }}
      >
        <div style={{ fontSize: 84, letterSpacing: -2 }}>Vinish Purohit</div>
        <div style={{ fontSize: 42, color: '#a5b4fc', marginTop: 16 }}>Web Developer & Frontend Engineer</div>
        <div style={{ fontSize: 30, color: '#94a3b8', marginTop: 40 }}>Next.js · React · Node.js · TypeScript · Python</div>
        <div style={{ fontSize: 28, color: '#94a3b8', marginTop: 70 }}>{new URL(SITE_URL).host}</div>
      </div>
    ),
    size
  );
}
