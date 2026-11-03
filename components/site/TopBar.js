'use client';

import Link from 'next/link';
import { openPalette } from './CommandPalette';

export default function TopBar({ cvUrl }) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Link href="/" className="brand-link" aria-label="Omar A. Saeed, home">
          <img src="/brand/code-eye-ivory.svg" alt="" width="52" height="35" />
        </Link>
        <p className="topbar-role">Full Stack Web Developer</p>
        <nav aria-label="Main">
          <Link href="/gallery">Gallery <span aria-hidden="true">↘</span></Link>
          <Link href="/#about">About</Link>
          <a href={cvUrl}>CV</a>
          <button type="button" className="kbd-button" onClick={openPalette} aria-label="Open command menu">⌘K</button>
        </nav>
      </div>
    </header>
  );
}
