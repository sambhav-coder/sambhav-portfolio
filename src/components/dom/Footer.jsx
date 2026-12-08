import { useState } from 'react';
import dynamic from 'next/dynamic';
import p from '@src/constants/profile';
import Beams from '@src/components/aceternity/Beams';
import { TextGenerateEffect } from '@src/components/aceternity/TextGenerateEffect';

const Game = dynamic(() => import('@src/components/portfolio/Game'), { ssr: false });
export default function Footer() {
  const [play, setPlay] = useState(false);
  return (
    <footer id="contact" data-nav="Contact">
      <Beams />
      <div className="container">
        <small className="eyebrow">Contact</small>
        <TextGenerateEffect as="h2" className="display-title">
          Have an idea?
          <br />
          <em>Let’s build it.</em>
        </TextGenerateEffect>
        <a className="email" href={`mailto:${p.email}`}>
          {p.email} ↗
        </a>
        <div className="footlinks">
          <a href={p.github}>GitHub ↗</a>
          <a href={p.linkedin}>LinkedIn ↗</a>
          <a href={`tel:${p.phone.replaceAll(' ', '')}`}>{p.phone}</a>
          <a href={p.resumeUrl} download>
            Resume ↓
          </a>
        </div>
        <div className="credits">
          <span>
            © {new Date().getFullYear()} {p.name}
          </span>
          <button type="button" aria-expanded={play} onClick={() => setPlay(!play)}>
            {play ? 'Close game' : 'Play slicing game'}
          </button>
          <a href="#main">Back to top ↑</a>
        </div>
        {play && <Game />}
      </div>
    </footer>
  );
}
