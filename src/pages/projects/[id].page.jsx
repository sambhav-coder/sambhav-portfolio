import Preview from '@src/components/portfolio/Preview';
import { Milestone } from '@src/components/portfolio/Universe';
import Link from 'next/link';
import projects from '@src/constants/projects';
import ProjectLinks from '@src/components/portfolio/ProjectLinks';
import { TextGenerateEffect } from '@src/components/aceternity/TextGenerateEffect';

export function getStaticPaths() {
  return {
    paths: projects.map(({ id }) => ({ params: { id } })),
    fallback: false,
  };
}
export function getStaticProps({ params }) {
  const index = projects.findIndex(({ id }) => id === params.id);
  if (index < 0) return { notFound: true };
  const item = projects[index];
  return { props: { index, title: item.title, description: item.summary } };
}
export default function CaseStudy({ index }) {
  const item = projects[index];
  const next = projects[(index + 1) % projects.length];
  return (
    <article className="case container">
      <Link className="textLink" href="/projects">
        ← All projects
      </Link>
      <div className="columns">
        <div>
          <small className="eyebrow">
            {item.field} / {item.status}
          </small>
          <TextGenerateEffect as="h1" className="section-heading">
            {item.title}
          </TextGenerateEffect>
          <TextGenerateEffect as="p">{item.summary}</TextGenerateEffect>
          <ProjectLinks item={item} />
        </div>
        <Preview key={item.id} item={item} detail />
      </div>
      <Milestone item={item} />
      <dl>
        {[
          ['The problem', item.problem],
          ['How it works', item.workflow],
          ['My contribution', item.contribution],
          ['Project technologies', item.stack.join(' · ')],
          ['Scope and limitations', item.limit],
        ]
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <TextGenerateEffect as="dt">{label}</TextGenerateEffect>
              <TextGenerateEffect as="dd">{value}</TextGenerateEffect>
            </div>
          ))}
      </dl>
      <Link className="textLink" href={`/projects/${next.id}`}>
        Next project · {next.title} →
      </Link>
    </article>
  );
}
