import './globals.css';
import { Alexandria, JetBrains_Mono } from 'next/font/google';
import portfolio from '@/content/portfolio.json';
import { getGroups } from '@/lib/works.mjs';
import TopBar from '@/components/site/TopBar';
import SmoothScroll from '@/components/site/SmoothScroll';
import CommandPalette from '@/components/site/CommandPalette';
import RouteTransition from '@/components/site/RouteTransition';
import StarCursor from '@/components/site/StarCursor';
import Splash from '@/components/site/Splash';

const sans = Alexandria({ subsets: ['arabic', 'latin'], weight: ['300', '400', '600'], variable: '--f-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400'], variable: '--f-mono' });

export const metadata = {
  title: 'Omar A. Saeed — Odoo & Full Stack Developer',
  description: portfolio.profile.sub,
};

export default function RootLayout({ children }) {
  const commands = [
    { label: 'Home', href: '/' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'About', href: '/#about' },
    { label: 'Download CV', href: portfolio.cvUrl },
    ...getGroups().flatMap(({ hall, works }) => works.map((w) => ({ label: w.title, href: `/gallery/${w.slug}`, hint: hall.name }))),
  ];
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <TopBar cvUrl={portfolio.cvUrl} />
        <SmoothScroll>{children}</SmoothScroll>
        <CommandPalette commands={commands} />
        <RouteTransition />
        <StarCursor />
        <Splash />
      </body>
    </html>
  );
}
