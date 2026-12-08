import Link from 'next/link';

export default function Missing() {
  return (
    <div className="case container">
      <h1>Page not found</h1>
      <Link className="textLink" href="/">
        Return home →
      </Link>
    </div>
  );
}
