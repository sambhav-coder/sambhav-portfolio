import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { useRef, useState } from 'react';
import Preview from '../portfolio/Preview';
import ProjectLinks from '../portfolio/ProjectLinks';
import useTilt from './useTilt';
import styles from './ProjectCarousel.module.scss';

function ProjectCard({ item, index, open, onToggle }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useTilt(ref, { max: 4 });
  const bodyId = `project-body-${item.id}`;
  const transition = { duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] };
  return (
    <li ref={ref} className={`project-card ${styles.card} ${open ? styles.open : ''}`.trim()}>
      <div className={styles.media}>
        <Preview item={item} />
      </div>
      <button className={styles.head} type="button" aria-expanded={open} aria-controls={open ? bodyId : undefined} onClick={onToggle}>
        <small className="eyebrow">
          0{index + 1} / {item.field}
        </small>
        <span className={styles.title}>{item.title}</span>
        <span className={styles.summary}>{item.summary}</span>
        <span className={styles.sign} aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={bodyId} className={styles.body} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={transition}>
            <div className={styles.inner}>
              <details className="context">
                <summary>Problem and my contribution</summary>
                <p>{item.problem}</p>
                <p>{item.contribution}</p>
              </details>
              <div className="tags">
                {[item.status, ...item.stack].map((tag) => (
                  <span className="badge" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <Link className="textLink" href={`/projects/${item.id}`}>
                Read project overview →
              </Link>
              <ProjectLinks item={item} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

// Aceternity Apple Cards Carousel, adapted to the Selected Work section: a
// horizontally scroll-snapped row where every card is a real project — the
// screenshot slideshow stays visible above the fold of the card and a click
// expands the problem/contribution detail, stack tags and the genuine
// GitHub / live-demo links. Nothing is duplicated elsewhere on the page.
export default function ProjectCarousel({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <ul className={styles.track}>
      {items.map((item, index) => (
        <ProjectCard key={item.id} item={item} index={index} open={open === item.id} onToggle={() => setOpen(open === item.id ? null : item.id)} />
      ))}
    </ul>
  );
}
