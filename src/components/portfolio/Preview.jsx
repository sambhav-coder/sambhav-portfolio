import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import data from '@src/constants/journey.json';
import Lens from '../aceternity/Lens';
import { useActive, useStill } from './Motion';

export default function Preview({ item, detail = false }) {
  const ref = useRef(null);
  const active = useActive(ref);
  const still = useStill();
  const [index, set] = useState(0);
  const [paused, pause] = useState(false);
  const [hover, hold] = useState(false);
  const { slides } = data.projects[item.id];
  useEffect(() => {
    const card = ref.current.closest('.project') || ref.current;
    const enter = (e) => {
      if (e.pointerType !== 'touch') hold(true);
    };
    const leave = () => hold(false);
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointerleave', leave);
    return () => {
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointerleave', leave);
    };
  }, []);
  useEffect(() => {
    if (!active || still || paused || hover) return undefined;
    const timer = setTimeout(() => set((index + 1) % slides.length), 5100);
    return () => clearTimeout(timer);
  }, [active, still, paused, hover, index, slides.length]);
  const frames = slides.map((caption, i) => (
    <Image
      key={caption}
      aria-hidden={index !== i}
      className={index === i ? 'show' : ''}
      sizes="(max-width: 950px) 92vw, (max-width: 1500px) 51vw, 720px"
      quality={88}
      width={1440}
      height={900}
      src={`/project-previews/${item.id}-${i}.webp`}
      alt={`${item.title} — ${caption}`}
    />
  ));
  return (
    <figure
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) pause(true);
      }}
      className="preview"
      ref={ref}
      aria-label={`${item.title} screenshots`}
    >
      {detail ? (
        <Lens>
          <a className="frames" href={`/project-previews/${item.id}-${index}.webp`} aria-label="Open full resolution screenshot">
            {frames}
          </a>
        </Lens>
      ) : (
        <Link className="frames" href={`/projects/${item.id}`} aria-label={`Read about ${item.title}`}>
          {frames}
        </Link>
      )}
      <div className="reel">
        <span>{slides[index]}</span>
        {slides.map((caption, i) => (
          <button key={caption} type="button" aria-label={`Show ${caption}`} aria-pressed={index === i} onClick={() => set(i)}>
            <i />
          </button>
        ))}
        {!still && (
          <button type="button" aria-label={`${(paused ? 'Play ' : 'Pause ') + item.title} slideshow`} onClick={() => pause(!paused)}>
            {paused ? '▶' : 'Ⅱ'}
          </button>
        )}
      </div>
    </figure>
  );
}
