'use client';

// A script that runs while the HTML is parsed, before first paint (see Next's "Preventing flash before hydration" guide).
// On the client it renders as text/plain so React does not run or warn about it again.
export default function InlineScript({ html }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
