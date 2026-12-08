import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import data from '@src/constants/journey.json';
import profile from '@src/constants/profile';
import { TextGenerateEffect } from '../aceternity/TextGenerateEffect';
import { useActive, useStill } from './Motion';

const date = (value) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
export function Milestone({ item }) {
  const history = data.projects[item.id];
  return (
    <div className="milestone">
      <strong>{item.title}</strong>
      {history.first ? (
        <>
          <TextGenerateEffect as="p">
            First and latest commits · UTC
            <br />
            {date(history.first)} – {date(history.last)}
          </TextGenerateEffect>
          <a href={`${item.repo}/commit/${history.sha}`}>View latest recorded commit ↗</a>
        </>
      ) : (
        <TextGenerateEffect as="p">Private repository. No public commit dates.</TextGenerateEffect>
      )}
      <a className="textLink" href={item.url}>
        Visit {item.title} ↗
      </a>
    </div>
  );
}
export default function Universe() {
  const ref = useRef(null);
  const active = useActive(ref);
  const still = useStill();
  const [index, set] = useState(0);
  const [paused, pause] = useState(false);
  const stage = data.stages[index];
  const item = profile.projects.find((x) => x.id === stage.project);
  return (
    <section ref={ref} id="universe" data-nav="Universe" className={`editorial-section cosmos${active && !still && !paused ? ' moving' : ''}`}>
      <div className="container">
        <small className="eyebrow">04 / Learning universe</small>
        <TextGenerateEffect as="h2" className="section-heading">
          From Java to <em>mobile apps.</em>
        </TextGenerateEffect>
        <TextGenerateEffect as="p">Select a planet to explore what I’ve studied and what I plan to learn next.</TextGenerateEffect>
        <div className="atlas">
          <div className="sky" role="group" aria-label="Learning stages">
            <div className="sun" aria-hidden="true" />
            {data.stages.map((s, i) => (
              <button
                type="button"
                key={s.title}
                style={{
                  '--hue': s.color,
                  '--diameter': `${s.size}px`,
                  '--angle': `${i * 45}deg`,
                }}
                aria-controls="stage-detail"
                aria-pressed={index === i}
                aria-label={`Stage ${i + 1}, ${s.title}`}
                onClick={() => set(i)}
              >
                <i />
                <span>
                  0{i + 1} · {s.label}
                </span>
              </button>
            ))}
            {!still && (
              <button type="button" className="freeze" onClick={() => pause(!paused)}>
                {paused ? 'Resume orbits' : 'Pause orbits'}
              </button>
            )}
          </div>
          <div id="stage-detail" aria-live="polite" aria-atomic="true">
            <motion.div key={index} initial={still ? false : { opacity: 0.4, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: still ? 0 : 0.28 }} style={{ '--hue': stage.color }}>
              <small className="eyebrow">
                0{index + 1} / 08 · {stage.status}
              </small>
              <TextGenerateEffect as="h3">{stage.title}</TextGenerateEffect>
              <TextGenerateEffect as="p">{stage.detail}</TextGenerateEffect>
              {item && <Milestone item={item} />}
            </motion.div>
            <div className="stageNav">
              <button type="button" onClick={() => set((index + 7) % 8)}>
                ← Previous
              </button>
              <button type="button" onClick={() => set((index + 1) % 8)}>
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
