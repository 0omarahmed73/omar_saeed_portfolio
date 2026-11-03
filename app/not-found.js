import Link from 'next/link';

export const metadata = { title: 'Not found — Omar A. Saeed' };

export default function NotFound() {
  return (
    <main id="main" className="sky" style={{ minHeight: 'calc(100svh - 76px)', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '80px 24px' }}>
      <div>
        <p className="eyebrow">404 · Empty wall</p>
        <h1 style={{ fontSize: 'clamp(48px, 8vw, 110px)', letterSpacing: '-.06em', lineHeight: .95, margin: '24px 0' }}>Nothing hangs <i className="outline">here.</i></h1>
        <p lang="ar" dir="rtl" style={{ color: 'var(--star)', fontSize: 24, fontWeight: 300 }}>لا شيء هنا</p>
        <p style={{ marginTop: 36 }}><Link href="/gallery" className="pill pill-solid">Back to the gallery</Link></p>
      </div>
    </main>
  );
}
