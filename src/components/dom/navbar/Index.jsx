import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { Glass } from '@samasante/liquid-glass';
import profile from '@src/constants/profile';
import Resume from '@src/components/portfolio/Resume';
import Sound from '@src/components/portfolio/Sound';
import MenuLinks from './components/MenuLinks';
import styles from './styles/index.module.scss';

export default function Navbar() {
  const { asPath } = useRouter();
  const path = asPath.split('#')[0];
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState(false);
  const [current, setCurrent] = useState('Home');
  const root = useRef(null);
  const toggle = useRef(null);
  useEffect(() => {
    setOpen(false);
    let previous;
    const update = () => {
      let active = 'Home';
      if (path.startsWith('/projects')) active = 'Work';
      if (path === '/about') active = 'About';
      document.querySelectorAll('[data-nav]').forEach((el) => {
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.45) active = el.dataset.nav;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) active = 'Contact';
      if (previous !== active) {
        previous = active;
        setCurrent(active);
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [asPath, path]);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false);
    };
    const close = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  const hide = () => setOpen(false);
  return (
    <>
      <header id="site-nav" ref={root} className={styles.root} data-theme="dark">
        <Glass className={styles.bar} style={{ display: 'flex' }}>
          <a className={styles.brand} href="/" onClick={hide} aria-label="Sambhav Yadav home">
            <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
              <path d="M1 24 12 5h6L7 24zm9 0L21 5h6L16 24zm9 0 7-12 4 12z" />
            </svg>
            {profile.name}
          </a>
          <MenuLinks current={current} navigate={hide} />
          <div className={styles.actions}>
            <Sound />
            <div className={styles.resume}>
              <button
                className="ui-button"
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  hide();
                  setViewer(true);
                }}
              >
                Resume <span aria-hidden="true">↗</span>
              </button>
            </div>
            <button type="button" ref={toggle} className={styles.toggle} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
              {open ? '×' : '☰'}
            </button>
          </div>
        </Glass>
        <MenuLinks mobile open={open} current={current} navigate={hide} />
      </header>
      {viewer && <Resume close={() => setViewer(false)} />}
    </>
  );
}
