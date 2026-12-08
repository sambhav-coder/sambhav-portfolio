import { motion, useMotionValue } from 'framer-motion';
import { useEffect, useState } from 'react';
import styles from './DraggableSticker.module.scss';

// Aceternity Draggable Card, adapted into a decorative "desk sticker": free to
// drag with a mouse, movable with arrow keys when focused (Enter/Space resets),
// and static on touch devices so page scrolling is never hijacked. Stickers
// only ever carry redundant, decorative summaries — never essential content.
export default function DraggableSticker({ children, constraints, top, left, rotate = -4, accent = '34, 211, 238', label }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: fine)');
    const update = () => setLive(pointer.matches);
    update();
    pointer.addEventListener('change', update);
    return () => pointer.removeEventListener('change', update);
  }, []);

  const onKeyDown = (event) => {
    const step = event.shiftKey ? 4 : 16;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[event.key]) {
      event.preventDefault();
      x.set(x.get() + moves[event.key][0]);
      y.set(y.get() + moves[event.key][1]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      x.set(0);
      y.set(0);
    }
  };

  return (
    <motion.div
      className={`${styles.sticker} ${live ? styles.live : ''}`.trim()}
      style={{ x, y, rotate, top, left, '--acc': accent }}
      drag={live}
      dragConstraints={constraints}
      dragMomentum={false}
      dragElastic={0.06}
      whileDrag={{ scale: 1.06, zIndex: 6 }}
      tabIndex={0}
      role="button"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {children}
    </motion.div>
  );
}
