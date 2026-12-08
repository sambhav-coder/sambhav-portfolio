import { Work } from '@src/components/portfolio/Sections';

export default function Projects() {
  return (
    <div className="subpage">
      <Work />
    </div>
  );
}
export function getStaticProps() {
  return { props: { title: 'Selected work' } };
}
