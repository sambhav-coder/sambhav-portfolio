import { About, Education, Skills, Journey } from '@src/components/portfolio/Sections';

export default function AboutPage() {
  return (
    <div className="subpage">
      <About />
      <Education />
      <Skills />
      <Journey />
    </div>
  );
}
export function getStaticProps() {
  return { props: { title: 'About' } };
}
