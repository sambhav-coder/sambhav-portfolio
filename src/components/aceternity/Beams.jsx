import { useEffect, useRef } from 'react';
import styles from './Beams.module.scss';

// Falling light beams that collide with the floor line of the contact band.
// Positions/durations are static module data so server and client markup match
// exactly; only the CSS animation moves. The band pauses whenever it scrolls
// out of view and goes almost static under prefers-reduced-motion.
const HUES = {
  cyan: 'rgba(34, 211, 238, 0.95)',
  violet: 'rgba(139, 92, 246, 0.95)',
  magenta: 'rgba(244, 114, 182, 0.95)',
};

const BEAMS = [
  { left: '3%', dur: '5.6s', delay: '0s', op: 0.5, rest: '24%', hue: 'cyan' },
  { left: '9%', dur: '6.8s', delay: '1.6s', op: 0.32, rest: '58%', hue: 'violet' },
  { left: '16%', dur: '6.1s', delay: '3.1s', op: 0.42, rest: '36%', hue: 'magenta' },
  { left: '23%', dur: '7.4s', delay: '0.8s', op: 0.3, rest: '66%', hue: 'cyan' },
  { left: '31%', dur: '5.9s', delay: '2.4s', op: 0.48, rest: '18%', hue: 'violet' },
  { left: '38%', dur: '6.5s', delay: '4.2s', op: 0.34, rest: '47%', hue: 'cyan' },
  { left: '46%', dur: '7.1s', delay: '1.1s', op: 0.44, rest: '30%', hue: 'magenta' },
  { left: '53%', dur: '5.4s', delay: '3.6s', op: 0.5, rest: '61%', hue: 'violet' },
  { left: '60%', dur: '6.9s', delay: '0.4s', op: 0.32, rest: '41%', hue: 'cyan' },
  { left: '67%', dur: '6.2s', delay: '2.9s', op: 0.46, rest: '70%', hue: 'magenta' },
  { left: '74%', dur: '7.6s', delay: '1.9s', op: 0.3, rest: '22%', hue: 'violet' },
  { left: '81%', dur: '5.7s', delay: '4.6s', op: 0.48, rest: '52%', hue: 'cyan' },
  { left: '88%', dur: '6.6s', delay: '0.6s', op: 0.36, rest: '33%', hue: 'magenta' },
  { left: '95%', dur: '7.2s', delay: '3.3s', op: 0.42, rest: '64%', hue: 'violet' },
];

export default function Beams() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        el.classList.toggle(styles.paused, !entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.band} ref={ref} aria-hidden="true">
      {BEAMS.map((beam) => (
        <i key={beam.left} className={styles.beam} style={{ left: beam.left, '--dur': beam.dur, '--delay': beam.delay, '--op': beam.op, '--rest': beam.rest, '--bc': HUES[beam.hue] }} />
      ))}
      <span className={styles.floor} />
    </div>
  );
}
