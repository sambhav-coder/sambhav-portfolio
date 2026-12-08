import { useRef, useState } from 'react';
import styles from './Lens.module.scss';

// Aceternity Lens, adapted: a circular magnifier that follows a mouse/pen over
// the screenshots, rendering a scaled, masked copy of the same children. The
// copy is pointer-inert and aria-hidden so links stay single and the screen
// reader only reads one set of images. Touch users keep the existing
// tap-to-open-full-resolution behaviour (no scroll hijacking).
export default function Lens({ children, zoom = 1.7, size = 170 }) {
  const [pos, setPos] = useState(null);
  const wrapRef = useRef(null);

  const onPointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  const onPointerLeave = () => setPos(null);

  const radius = size / 2;
  const mask = pos ? `radial-gradient(circle ${radius}px at ${pos.x}px ${pos.y}px, black 98%, transparent 100%)` : 'radial-gradient(circle 0px at 0 0, transparent 100%)';
  const origin = pos ? `${pos.x}px ${pos.y}px` : '0 0';

  return (
    <div className={styles.wrap} ref={wrapRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} onPointerCancel={onPointerLeave}>
      {children}
      <div className={`${styles.lens} ${pos ? styles.on : ''}`.trim()} aria-hidden="true" inert="" style={{ maskImage: mask, WebkitMaskImage: mask, transformOrigin: origin }}>
        <div className={styles.zoom} style={{ transform: `scale(${zoom})`, transformOrigin: origin }}>
          {children}
        </div>
      </div>
      {pos && <span className={styles.ring} style={{ width: size, height: size, left: pos.x - radius, top: pos.y - radius }} />}
    </div>
  );
}
