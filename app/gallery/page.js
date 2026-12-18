import GalleryView from '@/components/gallery/GalleryView';
import SiteFooter from '@/components/site/SiteFooter';
import { getCards, getHalls } from '@/lib/works.mjs';

export const metadata = {
  title: 'Projects · Omar A. Saeed',
  description: 'Systems, websites, apps and experiments by Omar A. Saeed, Odoo and full stack web developer.',
};

export default function GalleryPage() {
  return (
    <>
      <main id="main">
        <GalleryView cards={getCards()} halls={getHalls()} />
      </main>
      <SiteFooter />
    </>
  );
}
