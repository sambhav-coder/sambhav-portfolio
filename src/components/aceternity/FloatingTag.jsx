import { useRef } from 'react';
import { useActive } from '../portfolio/Motion';
import styles from './FloatingTag.module.scss';

// A floating "identity tag" for the Academic Record section: a glass panel with
// a restrained accent edge that drifts on its own CSS loop. The motion is pure
// CSS (no JS listeners or render loops), every tag gets its own duration,
// direction and phase, and the loop is disabled entirely under
// prefers-reduced-motion.
export default function FloatingTag({ rotate = 0, accent = '34, 211, 238', duration = 7, delay = 0, dx = '6px', dy = '-9px', spin = '1.5deg', children }) {
  const ref = useRef(null);
  const active = useActive(ref);
  return (
    <div
      ref={ref}
      className={styles.tag}
      style={{ animationPlayState: active ? 'running' : 'paused', '--acc': accent, '--rot': `${rotate}deg`, '--dx': dx, '--dy': dy, '--spin': spin, '--dur': `${duration}s`, '--delay': `-${delay}s` }}
    >
      {children}
    </div>
  );
}
