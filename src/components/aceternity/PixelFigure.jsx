'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useStill } from '../portfolio/Motion';
import styles from './PixelFigure.module.scss';

// Keep the transparent photograph as the accessible fallback. Repaint the
// mosaic only during entry, resizing or a pointer interaction.
const ACCENTS = ['139, 92, 246', '34, 211, 238', '244, 114, 182'];
const BASE_PX = 3.2;
const COARSE_PX = 26;
const HOVER_PX = 1.5;
const POINTER_R = 90;
const ENTRANCE_MS = 950;

const cellHash = (i, j) => Math.floor(Math.abs(Math.sin(i * 127.1 + j * 311.7)) * 1000003);

export default function PixelFigure({ src, alt }) {
  const reduced = useStill();
  const wrapRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !img || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const off = document.createElement('canvas');
    const octx = off.getContext('2d');

    const st = {
      p: COARSE_PX,
      targetP: BASE_PX,
      progress: 0,
      pointer: null,
      raf: 0,
      start: 0,
      prev: 0,
      w: 0,
      h: 0,
      dpr: 1,
      active: false,
      did: false,
      reduce: reduced,
    };

    const ensureSize = () => {
      const rect = wrap.getBoundingClientRect();
      st.w = Math.max(1, Math.round(rect.width));
      st.h = Math.max(1, Math.round(rect.height));
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(st.w * st.dpr);
      canvas.height = Math.round(st.h * st.dpr);
    };

    const paint = () => {
      if (!st.w || !st.h || !img.naturalWidth) return;
      const cols = Math.max(1, Math.round(st.w / st.p));
      const rows = Math.max(1, Math.round(st.h / st.p));
      off.width = cols;
      off.height = rows;
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(img, 0, 0, cols, rows);
      const cw = canvas.width / cols;
      const ch = canvas.height / rows;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // 1px overscan prevents hairline seams between the upscaled blocks.
      ctx.drawImage(off, 0, 0, cols, rows, -0.5, -0.5, cols * cw + 1, rows * ch + 1);
      ctx.globalCompositeOperation = 'source-atop';
      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const hh = cellHash(i, j);
          let alpha = hh % 37 === 0 ? 0.1 * st.progress : 0;
          if (st.pointer) {
            const dx = ((i + 0.5) * st.w) / cols - st.pointer.x;
            const dy = ((j + 0.5) * st.h) / rows - st.pointer.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < POINTER_R) alpha = Math.max(alpha, (1 - d / POINTER_R) * 0.14);
          }
          if (alpha > 0.01) {
            ctx.fillStyle = `rgba(${ACCENTS[hh % 3]},${alpha.toFixed(3)})`;
            ctx.fillRect(Math.floor(i * cw), Math.floor(j * ch), Math.ceil(cw) + 1, Math.ceil(ch) + 1);
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      if (!st.did) {
        st.did = true;
        setPainted(true);
      }
    };

    const tick = (now) => {
      st.raf = 0;
      if (!st.active) return;
      const dt = st.prev ? Math.min((now - st.prev) / 1000, 0.05) : 0.016;
      st.prev = now;
      if (st.progress < 1) {
        if (!st.start) st.start = now;
        st.progress = Math.min(1, (now - st.start) / ENTRANCE_MS);
        const eased = 1 - (1 - st.progress) ** 3;
        st.p = COARSE_PX + (st.targetP - COARSE_PX) * eased;
      } else {
        st.p += (st.targetP - st.p) * (1 - Math.exp(-dt * 9));
      }
      if (st.progress >= 1 && Math.abs(st.targetP - st.p) < 0.06) {
        st.p = st.targetP;
        st.prev = 0;
        paint();
        return;
      }
      paint();
      st.raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!st.raf && st.active && !st.reduce) st.raf = requestAnimationFrame(tick);
    };

    let touchTimer;
    const reset = () => {
      st.pointer = null;
      st.targetP = BASE_PX;
      kick();
    };
    const onOut = (event) => {
      // A tap sends pointerleave immediately. Hold its highlight briefly.
      if (event.pointerType === 'touch' && event.type !== 'pointercancel') return;
      clearTimeout(touchTimer);
      reset();
    };
    const onMove = (event) => {
      if (st.reduce || !st.active) return;
      const rect = wrap.getBoundingClientRect();
      st.pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      st.targetP = HOVER_PX;
      clearTimeout(touchTimer);
      if (event.pointerType === 'touch') touchTimer = setTimeout(reset, 1250);
      kick();
    };

    let io = null;
    const ro = new ResizeObserver(() => {
      ensureSize();
      paint();
    });

    const start = () => {
      ensureSize();
      if (st.reduce) {
        st.progress = 1;
        st.p = BASE_PX;
        paint();
      } else {
        paint(); // coarse mosaic preview until the section is reached
        if (typeof IntersectionObserver === 'undefined') {
          st.active = true;
          kick();
        } else {
          io = new IntersectionObserver(
            (entries) => {
              st.active = entries.some((entry) => entry.isIntersecting);
              if (st.active) kick();
            },
            { threshold: 0.15 },
          );
          io.observe(wrap);
        }
        wrap.addEventListener('pointerdown', onMove);
        wrap.addEventListener('pointermove', onMove);
        wrap.addEventListener('pointerleave', onOut);
        wrap.addEventListener('pointercancel', onOut);
      }
      ro.observe(wrap);
    };

    if (img.complete && img.naturalWidth) start();
    else img.addEventListener('load', start, { once: true });

    return () => {
      clearTimeout(touchTimer);
      if (st.raf) cancelAnimationFrame(st.raf);
      if (io) io.disconnect();
      ro.disconnect();
      img.removeEventListener('load', start);
      wrap.removeEventListener('pointerdown', onMove);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onOut);
      wrap.removeEventListener('pointercancel', onOut);
    };
  }, [reduced, src]);

  return (
    <figure className={styles.figure}>
      <span className={styles.aura} aria-hidden="true" />
      <div className={`${styles.frame} ${painted ? styles.painted : ''}`} ref={wrapRef}>
        <Image unoptimized ref={imgRef} src={src} alt={alt} width={570} height={1050} loading="lazy" decoding="async" />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
    </figure>
  );
}
