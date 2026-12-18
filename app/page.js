import Hero from '@/components/home/Hero';
import FeaturedWork from '@/components/home/FeaturedWork';
import About from '@/components/home/About';
import SiteFooter from '@/components/site/SiteFooter';

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <FeaturedWork />
        <About />
      </main>
      <SiteFooter />
    </>
  );
}
