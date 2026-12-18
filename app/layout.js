import './globals.css';
import { Alexandria, JetBrains_Mono } from 'next/font/google';
import portfolio from '@/content/portfolio.json';
import { getGroups } from '@/lib/works.mjs';
import TopBar from '@/components/site/TopBar';
import SmoothScroll from '@/components/site/SmoothScroll';
import CommandPalette from '@/components/site/CommandPalette';
import RouteTransition from '@/components/site/RouteTransition';
import Splash from '@/components/site/Splash';
import { SPLASH_KEY } from '@/lib/splash';
import InlineScript from '@/components/site/InlineScript';
import ToTop from '@/components/site/ToTop';

const sans = Alexandria({ subsets: ['arabic', 'latin'], weight: ['300', '400', '600'], variable: '--f-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400'], variable: '--f-mono' });

export const metadata = {
  title: 'Omar A. Saeed · Odoo & Full Stack Developer',
  description: portfolio.profile.sub,
};

// The splash plays once per browser session: mark the page before first paint so it never flashes on later loads.
const splashCheck = `try{if(sessionStorage.getItem('${SPLASH_KEY}'))document.documentElement.setAttribute('data-splash-seen','')}catch(e){}`;

export default function RootLayout({ children }) {
  const commands = [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/gallery' },
    { label: 'About', href: '/#about' },
    { label: 'Download CV', href: portfolio.cvUrl, download: portfolio.cvFileName },
    ...getGroups().flatMap(({ hall, works }) => works.map((w) => ({ label: w.title, href: `/gallery/${w.slug}`, hint: hall.short }))),
  ];
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html={splashCheck} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <TopBar cvUrl={portfolio.cvUrl} />
        <SmoothScroll>{children}</SmoothScroll>
        <ToTop />
        <CommandPalette commands={commands} />
        <RouteTransition />
        <Splash />
      </body>
    </html>
  );
}
