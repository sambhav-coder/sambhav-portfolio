# Sambhav Yadav

A personal portfolio built with the Next.js Pages Router, React, Sass and React Three Fiber.

## Run locally

Use Node 22.12+ or Node 24 and npm. Run `npm ci`, then `npm run dev`. For a production check, run `npm run lint`, `npm run build`, and `npm start`. With the server running, use `node scripts/check.mjs http://localhost:3000`.

Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin before a deployment build to generate the sitemap, absolute preview URLs and canonical metadata. Review the outstanding npm security advisories before public hosting. This repository still uses the inherited Next.js 14 dependency line.

## Editing

- Edit verified content in `src/constants/portfolio.json`. The public contact information, portrait and resume are intentionally downloadable. Never put private project links or credentials here.
- The homepage uses native scrolling. The five desktop chapters share a sticky stage. Reduced motion uses the static robot illustration. The animated character lives in `src/components/portfolio/Robot.jsx`. Replace Character with a rigged GLB component inside the same canvas, normalize its height to about 4.5 scene units and map its clips to the existing progress input.
- Project covers are original illustrations. The overview pages distinguish project technology from personal skills. Legacy numbered URLs redirect to their matching entries.
- The sound control synthesizes a quiet chord locally. The optional slicing game loads only when opened.
- The standalone portrait is the sole photo used. The original JPEG and optimized WebP are in `public/media`. The social card and introduction thumbnail use that same portrait.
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
