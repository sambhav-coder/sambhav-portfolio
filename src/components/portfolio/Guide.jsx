import { useEffect, useRef, useState } from 'react';
import data from '@src/constants/journey.json';
import { useStill } from './Motion';

export default function Guide({ aim }) {
  const dialog = useRef(null);
  const timer = useRef(null);
  const voice = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [beam, fire] = useState(false);
  const still = useStill();
  function cancel() {
    if (voice.current) {
      voice.current = null;
      window.speechSynthesis?.cancel();
    }
  }
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancel();
    },
    [],
  );
  function stop() {
    cancel();
    setSpeaking(false);
  }
  function introduce() {
    stop();
    if (!dialog.current.open) dialog.current.showModal();
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setUnavailable(true);
      return;
    }
    setUnavailable(false);
    const line = new SpeechSynthesisUtterance(data.introduction);
    line.lang = 'en-IN';
    const finish = () => {
      if (voice.current === line) {
        voice.current = null;
        setSpeaking(false);
      }
    };
    line.onend = finish;
    line.onerror = () => {
      if (voice.current === line) setUnavailable(true);
      finish();
    };
    voice.current = line;
    setSpeaking(true);
    try {
      window.speechSynthesis.speak(line);
    } catch {
      line.onerror();
    }
  }
  function launch(e) {
    if (timer.current) return;
    const area = e.currentTarget.closest('.orbit');
    const points = aim.current?.();
    if (points)
      points.forEach(([x, y], i) => {
        area.style.setProperty(`--x${i}`, `${x}%`);
        area.style.setProperty(`--y${i}`, `${y}%`);
      });
    else ['--x0', '--x1', '--y0', '--y1'].forEach((k) => area.style.removeProperty(k));
    const go = () => {
      const target = document.getElementById('work');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
      fire(false);
      timer.current = null;
    };
    if (still) {
      go();
      return;
    }
    fire(true);
    timer.current = setTimeout(go, 730);
  }
  return (
    <>
      <button type="button" className="botBody" aria-label="Meet Sambhav, play introduction" aria-haspopup="dialog" onClick={introduce} />
      <button type="button" className="botEyes" aria-label="Laser eyes, explore projects" onClick={launch} />
      <div className="botHints">
        <button type="button" onClick={introduce}>
          Body · Meet me
        </button>
        <button type="button" onClick={launch}>
          Eyes · Projects ↓
        </button>
      </div>
      {beam && (
        <div className="beams" aria-hidden="true">
          <i />
          <i />
        </div>
      )}
      <dialog className="hello" ref={dialog} onClose={stop} aria-label="Meet Sambhav">
        <small className="eyebrow">Meet Sambhav</small>
        <p>{data.introduction}</p>
        {unavailable && <p role="status">Speech is unavailable on this device. The full introduction is above.</p>}
        <div className="buttons">
          {speaking ? (
            <button className="ui-button" type="button" onClick={stop}>
              Stop speech
            </button>
          ) : (
            <button type="button" className="ui-button" onClick={introduce}>
              Read aloud
            </button>
          )}
          <button type="button" className="ui-button outline" onClick={() => dialog.current.close()}>
            Close introduction
          </button>
        </div>
      </dialog>
    </>
  );
}
