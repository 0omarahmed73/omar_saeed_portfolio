import StoryHero from '@/components/home/StoryHero';
import CodeLine from '@/components/home/CodeLine';
import About from '@/components/home/About';
import SiteFooter from '@/components/site/SiteFooter';

export default function Home() {
  return (
    <>
      <main id="main">
        <StoryHero />
        <CodeLine>
          <About />
        </CodeLine>
      </main>
      <SiteFooter />
    </>
  );
}
