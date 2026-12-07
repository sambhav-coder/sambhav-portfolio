import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useStore } from '@src/store';
import profile from '@src/constants/profile';
import MenuLinks from './components/MenuLinks';
import styles from './styles/index.module.scss';

function Navbar() {
  const router = useRouter();
  const lenis = useStore((state) => state.lenis);
  const loading = useStore((state) => state.isLoading);
  const [panel, setPanel] = useState(null);
  const [section, setSection] = useState('');
  const root = useRef(null);
  const menu = useRef(null);
  const resume = useRef(null);
  const path = router.asPath.split('#')[0];
  const hash = router.asPath.split('#')[1];
  const page = path === '/about' ? 'About' : 'Home';
  const routeLabel = path.startsWith('/projects') ? 'Work' : page;
  const pendingSection = { journey: 'Journey', contact: 'Contact' }[hash];
  const current = loading ? pendingSection || routeLabel : section || routeLabel;

  const move = useCallback(
    (id) => {
      const target = document.getElementById(id || 'mainContainer');
      if (!target || !lenis) return;
      const offset = -root.current.getBoundingClientRect().bottom - 16;
      const destination = id === 'contact' ? 'bottom' : target;
      lenis.scrollTo(id ? destination : 0, { offset: id === 'journey' ? offset : 0, force: true, immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches, duration: 0.85 });
      target.focus({ preventScroll: true });
    },
    [lenis],
  );

  useEffect(() => {
    if (loading || !lenis) return undefined;
    const main = document.querySelector('main');
    let previous;
    const update = () => {
      let active = '';
      const journey = document.getElementById('journey');
      const contact = document.getElementById('contact');
      const nearEnd = main.scrollTop + main.clientHeight >= main.scrollHeight - 3;
      if (nearEnd || contact?.getBoundingClientRect().top < main.clientHeight * 0.5) active = 'Contact';
      else if (journey && journey.getBoundingClientRect().top <= main.clientHeight * 0.5) active = 'Journey';
      if (active !== previous) {
        previous = active;
        setSection(active);
      }
    };
    update();
    main.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      main.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [loading, lenis, path]);

  useEffect(() => {
    setPanel(null);
    if (loading || !lenis || !router.isReady) return undefined;
    // Wait for the incoming page and its scroll measurements after a route transition.
    const frame = requestAnimationFrame(() => {
      if (hash === 'journey' || hash === 'contact') move(hash);
      else if (!hash) lenis.scrollTo(0, { immediate: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, path, loading, lenis, router.isReady, move]);

  useEffect(() => {
    if (!panel) return undefined;
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setPanel(null);
    };
    const escape = (event) => {
      if (event.key === 'Escape') {
        setPanel(null);
        (panel === 'menu' ? menu : resume).current?.focus();
      }
    };
    const resize = () => {
      if (panel === 'menu' && !menu.current?.offsetWidth) setPanel(null);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('resize', resize);
    };
  }, [panel]);

  const navigate = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setPanel(null);
    const destination = href.startsWith('#') ? path + href : href;
    if (destination === router.asPath) {
      event.preventDefault();
      move(hash);
    }
  };

  return (
    <header id="site-nav" ref={root} className={styles.root} data-theme="dark">
      <div className={styles.bar}>
        <Link className={styles.brand} href="/" scroll={false} onClick={(event) => navigate(event, '/')} aria-label={`${profile.name} home`}>
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
            <path d="M1 24 12 5h6L7 24zm9 0L21 5h6L16 24zm9 0 7-12 4 12z" />
          </svg>
          {profile.name}
        </Link>
        <MenuLinks current={current} navigate={navigate} />
        <div className={styles.actions}>
          <div className={styles.resume}>
            {profile.resumeUrl ? (
              <a className="ui-button" href={profile.resumeUrl}>
                Resume <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <button ref={resume} type="button" className="ui-button" aria-expanded={panel === 'resume'} aria-controls="resume-info" onClick={() => setPanel(panel === 'resume' ? null : 'resume')}>
                Resume <span aria-hidden="true">ⓘ</span>
              </button>
            )}
          </div>
          <button
            ref={menu}
            className={styles.toggle}
            type="button"
            aria-label={panel === 'menu' ? 'Close menu' : 'Open menu'}
            aria-expanded={panel === 'menu'}
            aria-controls="mobile-nav"
            onClick={() => setPanel(panel === 'menu' ? null : 'menu')}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d={panel === 'menu' ? 'M5 5l14 14M19 5 5 19' : 'M2 8h20M2 16h20'} />
            </svg>
          </button>
        </div>
      </div>
      <MenuLinks mobile open={panel === 'menu'} current={current} navigate={navigate} />
      <div id="resume-info" className={styles.notice} hidden={panel !== 'resume'} role="status">
        {panel === 'resume' && 'The resume PDF is not available yet.'}
      </div>
    </header>
  );
}
export default Navbar;
