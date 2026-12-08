const fs = require('fs');
const { spawnSync } = require('child_process');
if (!process.env.NEXT_PUBLIC_SITE_URL) {
  fs.writeFileSync('public/robots.txt', 'User-agent: *\nAllow: /\n');
  console.log('Set NEXT_PUBLIC_SITE_URL to generate absolute sitemap URLs.');
} else {
  const result = spawnSync(process.execPath, [require('path').resolve('node_modules/next-sitemap/bin/next-sitemap.mjs')], { stdio: 'inherit' });
  process.exitCode = result.status ?? 1;
}
