import Link from 'next/link';
import menuLinks from '../constants/menuLinks';
import styles from '../styles/index.module.scss';

export default function MenuLinks({ mobile = false, open = false, current, navigate }) {
  return (
    <nav aria-label="Main" id={mobile ? 'mobile-nav' : undefined} className={mobile ? styles.mobile : styles.links} hidden={mobile && !open}>
      {menuLinks.map(({ title, href }) => (
        <Link key={title} className="nav-link" href={href} scroll={false} aria-current={current === title ? 'location' : undefined} onClick={(event) => navigate(event, href)}>
          {title}
        </Link>
      ))}
    </nav>
  );
}
