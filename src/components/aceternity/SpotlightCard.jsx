import { useEffect, useRef } from 'react';
import styles from './SpotlightCard.module.scss';

// Aceternity Card Spotlight: a radial highlight that follows the pointer across
// the card. The pointer position is throttled to one write per animation frame.
// Touch devices get a static top-left glow from CSS instead, and the effect is
// purely presentational, so keyboard users lose nothing.
export default function SpotlightCard({ children, className = '' }) {
  const ref = useRef(null);
  const frameRef = useRef(0);

  useEffect(
    () => () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const onPointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const el = ref.current;
    if (!el || frameRef.current) return;
    const { clientX, clientY } = event;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const target = ref.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--sx', `${clientX - rect.left}px`);
      target.style.setProperty('--sy', `${clientY - rect.top}px`);
    });
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--sx', '-500px');
    el.style.setProperty('--sy', '-500px');
  };

  return (
    <div ref={ref} className={`${styles.card} ${className}`.trim()} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      {children}
    </div>
  );
}
