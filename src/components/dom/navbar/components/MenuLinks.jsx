import { useRouter } from 'next/router';
import menuLinks from '../constants/menuLinks';
import styles from '../styles/index.module.scss';

export default function MenuLinks({ mobile = false, open = false, current, navigate }) {
  const { pathname } = useRouter();
  const anchors = {
    Home: '#main',
    About: '#about',
    Universe: '#universe',
    Work: '#work',
    Journey: '#journey',
    Contact: '#contact',
  };
  return (
    <nav aria-label="Main" id={mobile ? 'mobile-nav' : undefined} className={mobile ? styles.mobile : styles.links} hidden={mobile && !open}>
      {menuLinks.map(({ title, href }) => (
        <a key={title} className="nav-link" href={pathname === '/' ? anchors[title] : href} aria-current={current === title ? 'location' : undefined} onClick={navigate}>
          {title}
        </a>
      ))}
    </nav>
  );
}
