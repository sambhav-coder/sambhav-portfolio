import Link from 'next/link';
import { TextGenerateEffect } from '@src/components/aceternity/TextGenerateEffect';

export default function Missing() {
  return (
    <div className="case container">
      <TextGenerateEffect as="h1">Page not found</TextGenerateEffect>
      <Link className="textLink" href="/">
        Return home →
      </Link>
    </div>
  );
}
