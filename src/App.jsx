import { useCallback, useRef, useState } from 'react';
import { useScrollAnimations } from './components/animations/useScrollAnimations';
import { useSmoothScroll } from './components/animations/useSmoothScroll';
import Navbar from './components/common/Navbar';
import Preloader from './components/common/Preloader';
import ScrollProgress from './components/common/ScrollProgress';
import StickyCTA from './components/common/StickyCTA';
import { SHOW_PORTFOLIO, SHOW_STICKY_CTA } from './config/features';
import Booking from './components/sections/Booking';
import FAQ from './components/sections/FAQ';
import FinalCTA from './components/sections/FinalCTA';
import Footer from './components/sections/Footer';
import Hero from './components/sections/Hero';
import Manifesto from './components/sections/Manifesto';
import Marquee from './components/sections/Marquee';
import Process from './components/sections/Process';
import ROICalculator from './components/sections/ROICalculator';
import SelectedWork from './components/sections/SelectedWork';
import Services from './components/sections/Services';
import Testimonials from './components/sections/Testimonials';

export default function App() {
  const appRef = useRef(null);
  const [heroReady, setHeroReady] = useState(false);

  const handlePreloaderReady = useCallback(() => {
    setHeroReady(true);
  }, []);

  useSmoothScroll();
  useScrollAnimations(appRef);

  return (
    <div ref={appRef}>
      <ScrollProgress />
      <Preloader onReady={handlePreloaderReady} />
      <Navbar />

      <main>
        <Hero isReady={heroReady} />
        <Marquee />
        <Manifesto />
        <Services />
        <ROICalculator />
        {SHOW_PORTFOLIO ? <SelectedWork /> : null}
        <Process />
        <Booking />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>

      <Footer />
      {SHOW_STICKY_CTA ? <StickyCTA /> : null}
    </div>
  );
}
