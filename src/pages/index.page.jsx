import Hero from '@src/components/portfolio/Hero';
import { About, Education, Skills, Work, Journey } from '@src/components/portfolio/Sections';

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Education />
      <Skills />
      <Work />
      <Journey />
    </>
  );
}
