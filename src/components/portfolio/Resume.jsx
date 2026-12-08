import { useEffect, useRef, useState } from 'react';
import page from '@src/constants/resumePage.json';
import Image from 'next/image';
import p from '@src/constants/profile';

export default function Resume({ close }) {
  const ref = useRef(null);
  const [zoom, setZoom] = useState(100);
  const [native, setNative] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();

    const sync = () => setFull(document.fullscreenElement === dialog);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      dialog.close();
    };
  }, []);
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (full) setFull(false);
      else await ref.current.requestFullscreen();
    } catch {
      setFull(!full);
    }
  }
  return (
    <dialog className={full ? 'viewer expanded' : 'viewer'} ref={ref} aria-label="Sambhav Yadav resume" onCancel={close}>
      <div className="tools">
        <strong>Resume</strong>
        <button type="button" disabled={zoom <= 75} aria-label="Zoom out" onClick={() => setZoom(zoom - 25)}>
          −
        </button>
        <output>{zoom}%</output>
        <button type="button" disabled={zoom >= 225} aria-label="Zoom in" onClick={() => setZoom(zoom + 25)}>
          +
        </button>
        <button type="button" onClick={expand}>
          {full ? 'Exit fullscreen' : 'Fullscreen'}
        </button>
        <a href={p.resumeUrl} download>
          Download PDF ↓
        </a>
        <button type="button" onClick={close} aria-label="Close resume">
          ✕
        </button>
      </div>
      <div className="sheet">
        <div style={{ width: `${zoom}%`, height: `${zoom}%` }}>
          {native ? (
            <object data={`${p.resumeUrl}#toolbar=0&view=FitH`} type="application/pdf" aria-label="Resume PDF">
              <a href={p.resumeUrl}>Open PDF</a>
            </object>
          ) : (
            <div className="paper">
              <Image unoptimized loading="eager" src="/resume/page.webp" width={1700} height={2200} alt="" />
              {page.map(({ text, top, left, width, size, bold, italic, href, label }) => {
                const style = { top: `${top}%`, left: `${left}%`, width: `${width}%`, fontSize: `${size}cqw`, fontWeight: bold ? 700 : 400, fontStyle: italic ? 'italic' : 'normal' };
                const key = `${top}-${left}`;
                return href ? (
                  <a key={key} style={style} href={href} aria-label={label} target="_blank" rel="noreferrer">
                    {text}
                  </a>
                ) : (
                  <span key={key} style={style}>
                    {text}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="tools">
        <button type="button" onClick={() => setNative(!native)}>
          {native ? 'Page preview' : 'Embedded PDF'}
        </button>
        <a href={p.resumeUrl} target="_blank" rel="noreferrer">
          Open original PDF ↗
        </a>
      </div>
    </dialog>
  );
}
