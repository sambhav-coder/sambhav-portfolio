import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useMedia } from 'react-use';
import { TextGenerateEffect } from '../aceternity/TextGenerateEffect';
import Guide from './Guide';
import Resume from './Resume';
import Boundary from './Boundary';

const Robot = dynamic(() => import('./Robot'), { ssr: false });
const chapters = [
  ['Computer science student', 'Sambhav', 'Yadav', 'I study computer science, solve problems in Java and co-founded Campus Ninja. I’m learning to build mobile apps with Flutter and Dart.'],
  ['Education', 'Studying', 'computer science.', 'I’m pursuing a B.Tech at ADGIPS, affiliated with GGSIPU. I started in 2024 and expect to graduate in 2028.'],
  ['Projects', 'Building for', 'real questions.', 'How can someone organize evidence of online harassment? How do pump settings affect a well? My projects explore both questions.'],
  ['Problem solving', 'Thinking in', 'algorithms.', 'I like breaking a problem into smaller steps, checking edge cases and comparing different solutions in Java.'],
  ['Currently learning', 'Moving to', 'mobile.', 'I’m learning Dart and Flutter to turn those problem-solving habits into apps people can use on their phones.'],
];
export default function Hero({ still, setStill }) {
  const root = useRef(null);
  const progress = useRef(0);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const aim = useRef(null);
  const [viewer, setViewer] = useState(false);
  const compact = useMedia('(max-width: 800px), (max-height: 590px), (prefers-reduced-motion: reduce)', true);
  const reduced = useMedia('(prefers-reduced-motion: reduce)', true);
  const simple = compact || still;
  useEffect(() => {
    const el = root.current;
    let tested = false;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting || tested || reduced || still) return;
      tested = true;
      const gl = document.createElement('canvas').getContext('webgl2');
      setEnabled(Boolean(gl));
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, still]);
  useEffect(() => {
    const el = root.current;
    let last = -1;
    const update = () => {
      const box = el.getBoundingClientRect();
      const k = simple ? 0 : Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)));
      progress.current = k;
      const next = Math.min(4, Math.floor(k * 5.45));
      if (last !== next) {
        setIndex(next);
        last = next;
      }
      el.style.setProperty('--exit', Math.max(0, (k - 0.92) / 0.08));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [simple]);
  const [label, first, last, copy] = chapters[index];
  return (
    <section className={still ? 'story still' : 'story'} ref={root} data-nav="Home" aria-label="Introduction">
      <div className={visible ? 'stage present' : 'stage'}>
        <div className="stars" aria-hidden="true" />
        <div className="heroGrid">
          <div className="orbit" role="group" aria-label="A waving robot with round glasses, swept hair and a black biker jacket">
            <div className="halo" />
            <div className="satellite" />
            <div className="poster" />
            {enabled && !reduced && !still && (
              <Boundary fallback={null}>
                <Robot aim={aim} progress={progress} visible={visible} />
              </Boundary>
            )}
            <div className="platform" />
            <Guide aim={aim} />
          </div>
          <div className="intro">
            <div key={index} className="chapter">
              <small className="eyebrow">{label}</small>
              <TextGenerateEffect as="h1" className={index ? 'chapterTitle' : ''}>
                {first} <br />
                <em>{last}</em>
              </TextGenerateEffect>
              <TextGenerateEffect as="p">{copy}</TextGenerateEffect>
            </div>
            <div className="buttons">
              <a className="ui-button" href="#work">
                Explore My Work <span aria-hidden="true">↗</span>
              </a>
              <button type="button" className="ui-button outline" aria-haspopup="dialog" onClick={() => setViewer(true)}>
                View resume ↗
              </button>
              {viewer && <Resume close={() => setViewer(false)} />}
            </div>
          </div>
        </div>
        <div className="storyFoot">
          <a href="#about">↓ &nbsp; Scroll to explore</a>
          <div className="steps" aria-hidden="true">
            0{index + 1}{' '}
            {chapters.map(([name], i) => (
              <i key={name} className={i <= index ? 'on' : ''} />
            ))}{' '}
            05
          </div>
          {!reduced && (
            <button
              className="motion"
              type="button"
              aria-pressed={still}
              onClick={() => {
                if (!still) root.current.scrollIntoView({ behavior: 'instant' });
                setStill(!still);
              }}
            >
              {still ? 'Enable motion' : 'Reduce motion'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
