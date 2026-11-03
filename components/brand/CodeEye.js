import { forwardRef } from 'react';

// The code-eye mark ‹ O › drawn inline so its parts can be animated. Geometry matches logo/final/svg/code-eye-ivory.svg.
const CodeEye = forwardRef(function CodeEye({ parts = ['o', 'brackets', 'cursor'], withLine = false, title, className, color = 'currentColor' }, ref) {
  const has = (p) => parts.includes(p);
  const label = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
  return (
    <svg ref={ref} className={className} viewBox={withLine ? '40 104 320 336' : '40 104 320 216'} {...label} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
      {has('brackets') && <path data-part="bracket-l" d="M132 126L58 200L132 274" />}
      {has('brackets') && <path data-part="bracket-r" d="M268 126L342 200L268 274" />}
      {has('o') && <circle data-part="o" cx="200" cy="200" r="62" pathLength="1" />}
      {has('cursor') && <rect data-part="cursor" x="176" y="292" width="48" height="10" rx="3" fill="#F2C94C" stroke="none" />}
      {withLine && (
        <>
          <defs>
            <linearGradient id="code-eye-line" gradientUnits="userSpaceOnUse" x1="0" y1="310" x2="0" y2="436">
              <stop offset="0" stopColor="#F2C94C" stopOpacity="0.9" />
              <stop offset="1" stopColor="#F2C94C" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path data-part="line" d="M200 310V436" stroke="url(#code-eye-line)" strokeWidth="2" pathLength="1" />
        </>
      )}
    </svg>
  );
});

export default CodeEye;
