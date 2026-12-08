import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = new URL(process.argv[2] || 'http://localhost:3000');
const profile = JSON.parse(readFileSync('src/constants/portfolio.json'));
const journey = JSON.parse(readFileSync('src/constants/journey.json'));
assert.equal(journey.stages.length, 8);
const pages = new Map();
const links = [];
for (const path of [
  '/',
  '/about',
  '/projects',
  ...profile.projects.map((p) => '/projects/' + p.id),
]) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert(
    !/Your Name|hello@example|example\.com|Project One|yourhandle/.test(html),
    path,
  );
  assert(html.includes(profile.email) && html.includes(profile.resumeUrl));
  pages.set(path, html);
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g))
    links.push(new URL(href, new URL(path, base)));
}
for (const link of links) {
  if (link.origin !== base.origin) continue;
  if (
    link.pathname === profile.resumeUrl ||
    link.pathname.startsWith('/project-previews/')
  )
    continue;
  assert(pages.has(link.pathname), link.href);
  if (link.hash)
    assert(
      pages.get(link.pathname).includes('id="' + link.hash.slice(1) + '"'),
      link.href,
    );
}
for (const [i, item] of profile.projects.entries()) {
  const response = await fetch(new URL('/projects/project-' + (i + 1), base), {
    redirect: 'manual',
  });
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), '/projects/' + item.id);
  const html = pages.get('/projects/' + item.id);
  assert(html.includes(item.url));
  if (item.repo) assert(html.includes(item.repo));
}
for (const path of [
  profile.portrait,
  journey.recording,
  '/media/orbits.webp',
  '/media/sambhav-standing.webp',
  '/media/intro.webp',
  '/media/robot.svg',
  '/resume/page.webp',
  ...profile.projects.flatMap(({ id }) =>
    journey.projects[id].slides.map(
      (_, i) => '/project-previews/' + id + '-' + i + '.webp',
    ),
  ),
  profile.video,
  profile.captions,
].filter(Boolean)) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
}
const pdf = await fetch(new URL(profile.resumeUrl, base));
assert.match(pdf.headers.get('content-type'), /application\/pdf/);
assert.deepEqual(
  Buffer.from(await pdf.arrayBuffer()),
  readFileSync('public' + profile.resumeUrl),
);
assert.equal((await fetch(new URL('/missing-page', base))).status, 404);
console.log(
  'Passed',
  pages.size,
  'pages,',
  links.length,
  'link occurrences, legacy redirects, media, PDF bytes and 404.',
);
