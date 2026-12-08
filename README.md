# Sambhav Yadav

A personal portfolio built with the Next.js Pages Router, React, Sass and React Three Fiber.

## Run locally

Use Node 22.12+ or Node 24 and npm. Run `npm ci`, then `npm run dev`. For a production check, run `npm run lint`, `npm run build`, and `npm start`. With the server running, use `node scripts/check.mjs http://localhost:3000`.

Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin before a deployment build to generate the sitemap, absolute preview URLs and canonical metadata. Review the outstanding npm security advisories before public hosting. This repository still uses the inherited Next.js 14 dependency line.

## Editing

- Edit verified content in `src/constants/portfolio.json`. The public contact information, portrait and resume are intentionally downloadable. Never put private project links or credentials here.
- The desktop hero shares a sticky stage across five chapters. Click the body to play or stop the introduction without a dialog. The robot plays Sambhav’s own voice from `public/media/sambhav-introduction.mp3`. Set `recording` in `src/constants/journey.json` to the public audio path (for example `/media/introduction.mp3`) to play the original recording. A null value uses browser speech. The eyes lead to Work. Both controls also work with the static illustration when WebGL or motion is unavailable.
- Edit the introduction, eight learning stages, slide captions and commit snapshots in `src/constants/journey.json`. Run `node scripts/refresh-history.mjs` to refresh public GitHub default-branch dates in UTC. Review and commit the result. The site never queries GitHub at runtime.
- The 1440 x 900 WebP captures in `public/project-previews` show Cyber Sakhi (home, threat cases, login), Petro Forge (home, model, simulation modules) and Campus Ninja (home, notes, skills). Keep filenames in slide order, starting at zero.
- With the production server running, use `node scripts/check-interactions.cjs http://localhost:3000` for browser checks. Install Edge or set `BROWSER_CHANNEL` to an installed Playwright Chromium channel. The test substitutes a speech recorder to verify wording and cancellation. Check audible playback separately. Run `python scripts/check_resume.py` with pypdf installed to verify the approved PDF.
- The sound control synthesizes a quiet chord locally. The optional slicing game loads only when opened.
- About keeps the original profile portrait. Skills uses the transparent cutout from the first supplied suit photo. To reproduce it locally, run `node scripts/portrait.cjs "path/to/photo_2026-12-08_22-28-35.jpg"`. The source ends before both shoes are visible. The matte fades that edge and preserves the photographed pose.
- The learning map uses Three.js and locally stored Solar System Scope maps. See `public/textures/CREDITS.txt`. Planet sizes, orbits and speeds are illustrative. The same eight controls work with the rendered overview when WebGL is unavailable.
- Run `node scripts/check-solar.cjs http://localhost:3000` against the production server to check the tags, portrait, planetary picking and responsive fallbacks.
- For the resume, edit the shared data and `scripts/resume.py`. With ReportLab, Pillow and Poppler installed, run `python scripts/resume.py` from the repository. Commit the regenerated PDF, its WebP rendering and the synchronized text overlay JSON together. The viewer opens the rendered page for browser compatibility and offers the original PDF inline and as a download.

## Introduction video

The approved facts are assembled into a roughly one-minute English script in the `script` field of `src/constants/portfolio.json`. Visitors can read it in About. The thumbnail is `public/media/intro.webp`. No generated talking-head video is included.

1. Select an authorized photo-avatar provider. Check its current price, likeness consent requirements, data retention, deletion and training terms before sharing the portrait. Obtain approval for the upload and any charge.
2. In the provider's talking-photo workflow, use `public/media/sambhav-original.jpg`. Frame the face and shoulders without stretching the photograph. Complete the provider's identity and consent steps.
3. Paste the script. Choose a licensed English voice or record your own narration. Aim for 135–145 words per minute. Preview the pronunciation of Sambhav, ADGIPS, Sakhi and Petro Forge. Check lip synchronization and facial motion before exporting.
4. Export a landscape H.264 MP4 with AAC audio and corrected English WebVTT captions. Save them as `public/videos/sambhav-intro.mp4` and `public/videos/sambhav-intro.vtt`.
5. Set `video` and `captions` in the profile JSON to the corresponding paths beginning with `/videos/`. Rebuild. Test playback, captions, seeking, fullscreen and phone layout. The player loads media only after a click. Keep both values null until the files are ready.

## Attribution

This is built on the open-source portfolio template by **Evangelos Giatsidis**.

> Original portfolio design and development by Evangelos Giatsidis — [giats.me](https://giats.me)

Retain the upstream attribution and [MIT license](LICENSE). [Upstream repository](https://github.com/Giats2498/giats-portfolio).
