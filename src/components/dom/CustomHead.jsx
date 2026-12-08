import Head from 'next/head';
import { useRouter } from 'next/router';
import p from '@src/constants/profile';

export default function CustomHead({ title, description = p.description }) {
  const path = useRouter().asPath.split(/[?#]/)[0];
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || '';
  const label = title ? `${title} | ${p.name}` : `${p.name} | Computer Science & Mobile Development`;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    email: p.email,
    telephone: p.phone,
    description: p.description,
    sameAs: [p.github, p.linkedin],
    image: origin + p.portrait,
  };
  return (
    <Head>
      <title>{label}</title>
      <meta name="description" content={description} />
      <meta name="author" content={p.name} />
      <meta name="theme-color" content="#090810" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={label} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${origin}/og.png`} />
      <meta name="twitter:card" content="summary_large_image" />
      {origin && <link rel="canonical" href={origin + path} />}
      <link rel="icon" href="/mark.svg" />
      <link rel="manifest" href="/site.webmanifest" />
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
    </Head>
  );
}
