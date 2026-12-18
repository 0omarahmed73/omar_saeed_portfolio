import Link from 'next/link';
import portfolio from '@/content/portfolio.json';

export default function SiteFooter() {
  const { contact, cvUrl, cvFileName } = portfolio;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cta">
          <Link href="/gallery" className="footer-enter">See all <i className="outline">projects</i></Link>
          <div className="footer-actions">
            <a href={cvUrl} download={cvFileName} className="pill pill-solid">Download CV</a>
            <a href={`mailto:${contact.email}`} className="pill">Start a conversation <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="footer-row">
          <div className="footer-brand">
            <img src="/brand/code-eye-ivory.svg" alt="" width="56" height="38" />
            <p>Odoo and full stack web developer.<br />Cairo, Egypt.</p>
          </div>
          <nav className="footer-links" aria-label="Elsewhere">
            <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </nav>
        </div>
        <div className="footer-base">
          <span className="mono"><b>while</b> (true) {'{'} learn(); build(); ship(); {'}'}</span>
          <span>© {new Date().getFullYear()} Omar A. Saeed</span>
        </div>
      </div>
    </footer>
  );
}
