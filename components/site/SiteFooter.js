import Link from 'next/link';
import portfolio from '@/content/portfolio.json';

export default function SiteFooter() {
  const { contact, cvUrl } = portfolio;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cta">
          <Link href="/gallery" className="footer-enter">Enter the gallery <span aria-hidden="true">→</span></Link>
          <a href={cvUrl} className="pill">Download CV</a>
        </div>
        <div className="footer-links">
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
        <div className="footer-base">
          <span className="mono"><b>while</b> (true) {'{'} learn(); build(); ship(); {'}'}</span>
          <span>© {new Date().getFullYear()} Omar A. Saeed · Cairo / Egypt</span>
        </div>
      </div>
    </footer>
  );
}
