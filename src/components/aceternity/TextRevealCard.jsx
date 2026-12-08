'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import styles from './TextRevealCard.module.scss';

// Aceternity Text Reveal Card, adapted to this JavaScript + SCSS project:
// TypeScript, Tailwind and `motion/react` become plain JavaScript, an SCSS
// module and the installed framer-motion package (the registry's `cn` /
// tailwind-merge helper is dropped — there is no Tailwind to merge here).
// The cursor-sweep reveal, clip-path wipe, rotating divider and twinkling
// stars all match the source. Differences:
//
// - The source's fixed w-[40rem] becomes min(40rem, 100%) so the card can
//   never cause horizontal overflow on phones.
// - touchmove no longer calls preventDefault: React registers touchmove as a
//   passive listener (the call would warn) and this project forbids scroll
//   hijacking. The touch sweep still works until the page scrolls.
// - Card geometry is re-measured on resize (the source measures once, so a
//   rotated/resized viewport would skew the reveal).
// - Star positions are seeded deterministically: Math.random() during render
//   would differ between server and client markup and trigger hydration
//   warnings. The field becomes static under prefers-reduced-motion, which the
//   source does not handle but this project requires.

const join = (...parts) => parts.filter(Boolean).join(' ');

// Deterministic per-index pseudo-random values (same on server and client).
// The result is rounded to six decimals: Node's Math.sin and the browser's
// disagree in the last bits, which would otherwise make the SSR markup and the
// client markup differ and trigger a hydration warning.
const seeded = (index, salt) => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return Math.round((value - Math.floor(value)) * 1e6) / 1e6;
};

// Precomputed at module scope so keys never depend on the array index and the
// star field renders identically on the server and in the browser.
const STARS = Array.from({ length: 80 }, (_, i) => ({
  key: `star-${i}`,
  top: `${seeded(i, 1) * 100}%`,
  left: `${seeded(i, 2) * 100}%`,
  driftTop: `calc(${seeded(i, 3) * 100}% + ${seeded(i, 4) * 4 - 2}px)`,
  driftLeft: `calc(${seeded(i, 5) * 100}% + ${seeded(i, 6) * 4 - 2}px)`,
  opacity: seeded(i, 7),
  duration: seeded(i, 8) * 10 + 20,
}));

export function TextRevealCard({ text, revealText, children, className: extra }) {
  const [widthPercentage, setWidthPercentage] = useState(0);
  const cardRef = useRef(null);
  const [left, setLeft] = useState(0);
  const [localWidth, setLocalWidth] = useState(0);
  const [isMouseOver, setIsMouseOver] = useState(false);

  useEffect(() => {
    const measure = () => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      setLeft(rect.left);
      setLocalWidth(rect.width);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  function mouseMoveHandler(event) {
    event.preventDefault();
    const { clientX } = event;
    if (cardRef.current) {
      const relativeX = clientX - left;
      setWidthPercentage((relativeX / localWidth) * 100);
    }
  }

  function mouseLeaveHandler() {
    setIsMouseOver(false);
    setWidthPercentage(0);
  }

  function mouseEnterHandler() {
    setIsMouseOver(true);
  }

  function touchMoveHandler(event) {
    if (!event.touches[0]) return;
    const { clientX } = event.touches[0];
    if (cardRef.current) {
      const relativeX = clientX - left;
      setWidthPercentage((relativeX / localWidth) * 100);
    }
  }

  const rotateDeg = (widthPercentage - 50) * 0.1;
  return (
    <div
      onMouseEnter={mouseEnterHandler}
      onMouseLeave={mouseLeaveHandler}
      onMouseMove={mouseMoveHandler}
      onTouchStart={mouseEnterHandler}
      onTouchEnd={mouseLeaveHandler}
      onTouchMove={touchMoveHandler}
      ref={cardRef}
      className={join(styles.card, extra)}
    >
      {children}

      <div className={styles.strip}>
        <motion.div
          style={{ width: '100%' }}
          animate={
            isMouseOver
              ? {
                  opacity: widthPercentage > 0 ? 1 : 0,
                  clipPath: `inset(0 ${100 - widthPercentage}% 0 0)`,
                }
              : {
                  clipPath: `inset(0 ${100 - widthPercentage}% 0 0)`,
                }
          }
          transition={isMouseOver ? { duration: 0 } : { duration: 0.4 }}
          className={styles.reveal}
        >
          <p className={styles.revealText}>{revealText}</p>
        </motion.div>
        <motion.div
          animate={{
            left: `${widthPercentage}%`,
            rotate: `${rotateDeg}deg`,
            opacity: widthPercentage > 0 ? 1 : 0,
          }}
          transition={isMouseOver ? { duration: 0 } : { duration: 0.4 }}
          className={styles.divider}
        />
        <div className={styles.baseWrap}>
          <p className={styles.baseText}>{text}</p>
          <MemoizedStars />
        </div>
      </div>
    </div>
  );
}

export function TextRevealCardTitle({ children, className: extra }) {
  return <h2 className={join(styles.title, extra)}>{children}</h2>;
}

export function TextRevealCardDescription({ children, className: extra }) {
  return <p className={join(styles.description, extra)}>{children}</p>;
}

function Stars() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReduce(true);
  }, []);
  return (
    <div className={styles.stars} aria-hidden="true">
      {STARS.map((star) => (
        <motion.span
          key={star.key}
          animate={
            reduce
              ? undefined
              : {
                  top: star.driftTop,
                  left: star.driftLeft,
                  opacity: star.opacity,
                  scale: [1, 1.2, 0],
                }
          }
          transition={reduce ? undefined : { duration: star.duration, repeat: Infinity, ease: 'linear' }}
          style={{ position: 'absolute', top: star.top, left: star.left, width: '2px', height: '2px', backgroundColor: 'white', borderRadius: '50%', zIndex: 1 }}
          className={styles.star}
        />
      ))}
    </div>
  );
}

export const MemoizedStars = memo(Stars);
