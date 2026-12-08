import NextImage from 'next/image';
import { useEffect, useRef, useState } from 'react';
import p from '@src/constants/profile';
import styles from './PixelPortrait.module.scss';

// Neon cyan / electric violet / soft magenta, sampled across the portrait in
// diagonal zones so the three accents of the design system all read on it.
const ACCENTS = [
  [34, 211, 238],
  [139, 92, 246],
  [244, 114, 182],
];
const GAP = 1.5;
const OUT_MS = 520;
const IN_MS = 780;
const FADE_MS = 460;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const smooth = (t) => t * t * (3 - 2 * t);

export default function PixelPortrait() {
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const gridRef = useRef(null);
  const ctxRef = useRef(null);
  const pointerRef = useRef({ active: false, x: 0, y: 0 });
  const rafRef = useRef(0);
  const dissolveRef = useRef(null);
  const busyRef = useRef(false);
  const visibleRef = useRef(true);
  const revealedRef = useRef(false);
  const reducedRef = useRef(false);
  const timersRef = useRef([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFallback(true);
      return undefined;
    }
    ctxRef.current = ctx;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReduced = () => {
      reducedRef.current = reduced.matches;
    };
    onReduced();
    reduced.addEventListener('change', onReduced);

    const drawFrame = (now) => {
      const grid = gridRef.current;
      if (!grid || !ctxRef.current) return;
      const { cols, rows, cell, width, height, base, accents, rand } = grid;
      const context = ctxRef.current;
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#0b0f1e';
      context.fillRect(0, 0, width, height);
      const dis = dissolveRef.current;
      let progress = 0;
      let maxDist = 1;
      if (dis) {
        maxDist = Math.hypot(dis.cx - cols / 2, dis.cy - rows / 2) + 1;
        const raw = clamp((now - dis.start) / (dis.phase === 'out' ? OUT_MS : IN_MS), 0, 1);
        progress = dis.phase === 'out' ? smooth(raw) : 1 - smooth(raw);
      }
      const ptr = pointerRef.current;
      const radius = 4.5;
      const radiusSq = radius * radius;
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const cellIndex = y * cols + x;
          const colorIndex = cellIndex * 3;
          let offsetX = 0;
          let offsetY = 0;
          let alpha = 1;
          let flash = 0;
          if (dis && progress > 0) {
            const dx = x + 0.5 - dis.cx;
            const dy = y + 0.5 - dis.cy;
            const dist = Math.hypot(dx, dy) || 1;
            const delay = clamp(dist / maxDist, 0, 1) * 0.45;
            const local = clamp((progress - delay) / 0.55, 0, 1);
            const eased = smooth(local);
            const throwDist = 30 + rand[cellIndex] * 70;
            offsetX = (dx / dist) * eased * throwDist;
            offsetY = (dy / dist) * eased * throwDist + eased * eased * 40;
            alpha = 1 - eased * 0.96;
            flash = eased * (1 - eased) * 4;
          }
          let lift = 0;
          if (ptr.active) {
            const dx = x + 0.5 - ptr.x;
            const dy = y + 0.5 - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < radiusSq) {
              const t = 1 - Math.sqrt(distSq) / radius;
              lift = t * t;
            }
          }
          if (alpha > 0.01) {
            const size = cell - GAP + lift * 2.4;
            let r = base[colorIndex];
            let green = base[colorIndex + 1];
            let blue = base[colorIndex + 2];
            if (lift > 0) {
              const gain = lift * 70;
              r = Math.min(255, r + gain);
              green = Math.min(255, green + gain);
              blue = Math.min(255, blue + gain);
            }
            if (flash > 0) {
              const accent = ACCENTS[accents[cellIndex]];
              const mix = Math.min(0.85, flash * 0.6);
              r += (accent[0] - r) * mix;
              green += (accent[1] - green) * mix;
              blue += (accent[2] - blue) * mix;
            }
            context.globalAlpha = alpha;
            context.fillStyle = `rgb(${Math.round(r)},${Math.round(green)},${Math.round(blue)})`;
            context.fillRect(x * cell + offsetX - lift, y * cell + offsetY - lift, size, size);
          }
        }
      }
      context.globalAlpha = 1;
    };

    const finishDissolve = () => {
      const dis = dissolveRef.current;
      dissolveRef.current = null;
      if (!dis) return;
      if (dis.phase === 'out') {
        // Pixels are gone: crossfade the canvas out and the photograph in.
        revealedRef.current = true;
        setRevealed(true);
        busyRef.current = true;
        timersRef.current.push(
          window.setTimeout(() => {
            busyRef.current = false;
          }, FADE_MS + 60),
        );
      } else {
        busyRef.current = false;
      }
    };

    const schedule = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame((now) => {
        rafRef.current = 0;
        drawFrame(now);
        const dis = dissolveRef.current;
        if (dis && now - dis.start >= (dis.phase === 'out' ? OUT_MS : IN_MS)) finishDissolve();
        const dissolveRunning = Boolean(dissolveRef.current);
        const pointerRunning = pointerRef.current.active && visibleRef.current && !revealedRef.current;
        if (dissolveRunning || pointerRunning) schedule();
      });
    };

    const animateTo = (target, cx, cy) => {
      if (!ready || busyRef.current || !gridRef.current) return;
      const grid = gridRef.current;
      const centerX = cx ?? grid.cols / 2;
      const centerY = cy ?? grid.rows / 2;
      busyRef.current = true;
      revealedRef.current = target;
      if (reducedRef.current) {
        setRevealed(target);
        busyRef.current = false;
        return;
      }
      if (target) {
        dissolveRef.current = { phase: 'out', start: performance.now(), cx: centerX, cy: centerY };
      } else {
        dissolveRef.current = { phase: 'in', start: performance.now(), cx: centerX, cy: centerY };
        drawFrame(performance.now());
        setRevealed(false);
      }
      schedule();
    };

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch' || reducedRef.current || revealedRef.current || !gridRef.current) return;
      const grid = gridRef.current;
      const rect = wrap.getBoundingClientRect();
      pointerRef.current = {
        active: true,
        x: (event.clientX - rect.left) / grid.cell,
        y: (event.clientY - rect.top) / grid.cell,
      };
      schedule();
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      if (!revealedRef.current) schedule();
    };

    const onActivate = (event) => {
      if (!ready || !gridRef.current) return;
      const grid = gridRef.current;
      if (event.detail === 0) {
        // Keyboard activation (Enter/Space on the toggle) dissolves from centre.
        animateTo(!revealedRef.current, grid.cols / 2, grid.rows / 2);
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      const cx = ((event.clientX - rect.left) / rect.width) * grid.cols;
      const cy = ((event.clientY - rect.top) / rect.height) * grid.rows;
      animateTo(!revealedRef.current, cx, cy);
    };

    const img = new Image();
    let cancelled = false;
    let built = false;
    const build = () => {
      if (cancelled || !img.naturalWidth) return;
      const width = wrap.clientWidth;
      const height = wrap.clientHeight;
      if (!width || !height) return;
      const target = width < 480 ? 9 : 12;
      const cols = clamp(Math.round(width / target), 24, 64);
      const cell = width / cols;
      const rows = Math.max(1, Math.round(height / cell));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext('2d');
      offCtx.drawImage(img, 0, 0, cols, rows);
      let data;
      try {
        data = offCtx.getImageData(0, 0, cols, rows).data;
      } catch (error) {
        setFallback(true);
        return;
      }
      const count = cols * rows;
      const base = new Uint8ClampedArray(count * 3);
      const accents = new Uint8Array(count);
      const rand = new Float32Array(count);
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const cellIndex = y * cols + x;
          const di = cellIndex * 4;
          const r = data[di];
          const green = data[di + 1];
          const blue = data[di + 2];
          const lum = (r * 0.299 + green * 0.587 + blue * 0.114) / 255;
          const t = (x / cols + y / rows) / 2;
          let zone = 1;
          if (t < 0.34) zone = 0;
          else if (t >= 0.67) zone = 2;
          const noise = ((x * 17 + y * 31 + x * y * 7) % 97) / 97;
          const mix = clamp(0.1 + (1 - lum) * 0.14 + noise * 0.05, 0, 0.3);
          const accent = ACCENTS[zone];
          base[cellIndex * 3] = r + (accent[0] - r) * mix;
          base[cellIndex * 3 + 1] = green + (accent[1] - green) * mix;
          base[cellIndex * 3 + 2] = blue + (accent[2] - blue) * mix;
          accents[cellIndex] = zone;
          rand[cellIndex] = noise;
        }
      }
      gridRef.current = { cols, rows, cell, width, height, base, accents, rand };
      if (dissolveRef.current) {
        // A resize mid-dissolve resets the grid; release the lock so the
        // toggle never gets stuck.
        dissolveRef.current = null;
        busyRef.current = false;
      }
      drawFrame(performance.now());
      if (!built) {
        built = true;
        setReady(true);
      }
    };

    img.onload = build;
    img.onerror = () => {
      if (!cancelled) setFallback(true);
    };
    img.src = p.portrait;
    if (img.complete && img.naturalWidth) build();

    const resize = new ResizeObserver(build);
    resize.observe(wrap);
    const visibility = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting && !revealedRef.current) schedule();
      },
      { threshold: 0.1 },
    );
    visibility.observe(wrap);

    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerleave', onPointerLeave);
    wrap.addEventListener('click', onActivate);

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
      resize.disconnect();
      visibility.disconnect();
      reduced.removeEventListener('change', onReduced);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      wrap.removeEventListener('click', onActivate);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [ready]);

  const frameClass = [styles.frame, revealed ? styles.revealed : '', fallback ? styles.fallback : ''].filter(Boolean).join(' ');

  return (
    <figure className={styles.portrait}>
      <div className={frameClass} ref={wrapRef}>
        <NextImage className={styles.photo} src={p.portrait} fill sizes="(max-width:800px) 90vw, 38vw" alt="Sambhav Yadav in a black jacket and round glasses" />
        <canvas className={styles.canvas} ref={canvasRef} aria-hidden="true" />
        {!fallback && (
          <button className={styles.toggle} type="button" aria-pressed={revealed}>
            {revealed ? 'Show pixel portrait' : 'Show original photo'}
          </button>
        )}
      </div>
      <figcaption>
        Sambhav Yadav <span>ADGIPS / CSE</span>
      </figcaption>
    </figure>
  );
}
