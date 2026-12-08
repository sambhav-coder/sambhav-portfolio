import { useEffect, useRef, useState } from 'react';
import planets from '@src/constants/planets';
import data from '@src/constants/journey.json';
import { useActive } from './Motion';

export default function Orrery({ still, index, focus, select, reset }) {
  const canvas = useRef(null);
  const active = useActive(canvas);
  const scene = useRef(null);
  const pick = useRef(select);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, pause] = useState(false);
  useEffect(() => {
    pick.current = select;
  }, [select]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px' },
    );
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    const abort = new AbortController();
    const el = canvas.current;
    const lost = () => {
      setReady(false);
      scene.current?.destroy();
      scene.current = null;
    };
    el.addEventListener('webglcontextlost', lost);
    import('./SolarScene')
      .then((m) => m.default(el, (i) => pick.current(i), abort.signal))
      .then((instance) => {
        if (abort.signal.aborted) {
          instance?.destroy();
          return;
        }
        scene.current = instance;
        setReady(Boolean(instance));
      })
      .catch(() => setReady(false));
    return () => {
      abort.abort();
      el.removeEventListener('webglcontextlost', lost);
      scene.current?.destroy();
      scene.current = null;
    };
  }, [near]);
  useEffect(() => {
    scene.current?.update({ active, still, paused, focus });
  }, [active, still, paused, focus, ready]);
  return (
    <div className="sky" role="group" aria-label="Learning stages">
      <div className={`systemView${ready ? ' live' : ''}`}>
        <canvas ref={canvas} aria-label="Solar System. Select a planet here or use the buttons below." />
        <div className="flight">
          {ready && !still && (
            <button type="button" className="freeze" onClick={() => pause(!paused)}>
              {paused ? 'Resume orbits' : 'Pause orbits'}
            </button>
          )}
          {ready && focus >= 0 && (
            <button type="button" onClick={reset}>
              ← All orbits
            </button>
          )}
        </div>
      </div>
      <div className="planetKeys">
        {planets.map(({ name }, i) => (
          <button type="button" key={name} aria-controls="stage-detail" aria-pressed={index === i} aria-label={`${name}, ${data.stages[i].title}`} onClick={() => select(i)}>
            <small>0{i + 1}</small>
            {name}
          </button>
        ))}
      </div>
      <small className="mapNote">
        Sizes, distances and speeds are illustrative. Maps adapted from <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> under{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </small>
    </div>
  );
}
