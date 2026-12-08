// Refresh public default-branch history only. Keep the previous snapshot if any request fails.
import { readFile, writeFile } from 'node:fs/promises';
const file = new URL('../src/constants/journey.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const { projects } = JSON.parse(
  await readFile(new URL('./portfolio.json', file), 'utf8'),
);
for (const { id, repo } of projects) {
  if (!repo) continue;
  let url =
    'https://api.github.com/repos' +
    new URL(repo).pathname +
    '/commits?per_page=100';
  const commits = [];
  while (url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(id + ' GitHub HTTP ' + response.status);
    for (const { sha, commit } of await response.json())
      commits.push({ sha, time: Date.parse(commit.committer.date) });
    url = response.headers.get('link')?.match(/<([^>]+)>; rel="next"/)?.[1];
  }
  commits.sort((a, b) => a.time - b.time);
  const stamp = (c) => new Date(c.time).toISOString().replace('.000Z', 'Z');
  const latest = commits.at(-1);
  Object.assign(data.projects[id], {
    first: stamp(commits[0]),
    last: stamp(latest),
    sha: latest.sha,
  });
  console.log(id, commits.length, stamp(commits[0]), stamp(latest), latest.sha);
}
await writeFile(file, JSON.stringify(data, null, 2) + '\n');
