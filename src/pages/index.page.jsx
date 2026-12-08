import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import Hero from '@src/components/portfolio/Hero';
import Universe from '@src/components/portfolio/Universe';
import RevealBand from '@src/components/portfolio/RevealBand';
import { Still, useStill } from '@src/components/portfolio/Motion';
import { About, Education, Skills, Work, Journey } from '@src/components/portfolio/Sections';

function Chapters({ still, setStill }) {
  const root = useRef(null);
  const quiet = useStill();
  useEffect(() => {
    if (quiet) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.section-heading,.bio figure,.role').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 32, opacity: 0.65 },
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 98%',
              end: 'top 70%',
              scrub: true,
            },
          },
        );
      });
      gsap.to('.stars', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.story',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, root);
    return () => ctx.revert();
  }, [quiet]);
  return (
    <div ref={root} className={quiet ? 'quiet' : ''}>
      <Hero still={still} setStill={setStill} />
      <About />
      <Education />
      <Skills />
      <Universe />
      <Work />
      <Journey />
      <RevealBand />
    </div>
  );
}
export default function Home() {
  const [still, setStill] = useState(false);
  return (
    <Still.Provider value={still}>
      <Chapters still={still} setStill={setStill} />
    </Still.Provider>
  );
}
