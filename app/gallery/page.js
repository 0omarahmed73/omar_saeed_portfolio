import Gallery from '@/components/gallery/Gallery';
import WorkIndex from '@/components/gallery/WorkIndex';
import SiteFooter from '@/components/site/SiteFooter';
import { getCardGroups, workCount } from '@/lib/works.mjs';

export const metadata = {
  title: 'The Collected Works — Omar A. Saeed',
  description: 'Digital systems, websites and experiments by Omar A. Saeed, hung as a gallery in three halls.',
};

export default function GalleryPage() {
  const groups = getCardGroups();
  return (
    <>
      <main id="main">
        <Gallery groups={groups} total={workCount()} />
        <WorkIndex groups={groups} />
      </main>
      <SiteFooter />
    </>
  );
}
