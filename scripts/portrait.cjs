// Local-only matte traced on the supplied 960 x 1280 photograph.
// Run with node scripts/portrait.cjs "path/to/photo_2026-12-08_22-28-35.jpg".
const sharp = require('sharp');
const outline = `M414 424 L438 424 435 416 Q423 407 425 382 L421 354 413 346 417 338 411 333 415 327 412 321 418 314 419 301 426 293 431 281 443 276 449 268 462 266 470 261 479 264 489 260 498 264 505 262 518 268 525 268 532 276 539 281 545 294 550 303 553 313 552 327 557 338 554 365 Q561 367 555 388 L546 403 546 416 575 421 584 420 590 440 605 456 624 468 661 481 689 494 697 505 697 519 703 532 698 543 704 568 711 610 723 639 727 661 739 679 741 697 738 707 745 718 740 748 733 779 727 818 721 856 714 877 699 883 687 905 658 943 652 951 Q642 1007 622 1098 L616 1152 618 1213 625 1219 653 1219 Q677 1217 682 1230 L685 1280 520 1280 518 1245 477 1198 436 1157 435 1137 424 1086 418 1025 403 973 395 916 393 881 367 852 351 817 359 747 364 712 357 698 366 677 367 625 Q363 567 340 552 L317 543 295 528 301 520 290 499 294 488 286 465 278 456 269 434 262 419 254 398 Q251 384 257 384 L282 394 307 404 330 410 337 417 348 448 357 447 358 453 373 448 393 426 Z
M648 693 L646 708 659 751 661 802 667 789 670 726 658 713 657 697 Z`;
async function main() {
  const source = sharp(process.argv[2]).rotate();
  const raw = await source.png().toBuffer({ resolveWithObject: true });
  if (raw.info.width !== 960 || raw.info.height !== 1280)
    throw Error('Expected the original first photograph');
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1280"><defs><linearGradient id="fade" x2="0" y2="1"><stop offset=".94" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs><path fill-rule="evenodd" fill="url(#fade)" d="${outline}"/></svg>`,
  );
  const matte = await sharp(mask).blur(1.45).png().toBuffer();
  const cut = await sharp(raw.data)
    .composite([{ input: matte, blend: 'dest-in' }])
    .png()
    .toBuffer();
  await sharp(cut)
    .extract({ left: 210, top: 230, width: 570, height: 1050 })
    .webp({ quality: 94, alphaQuality: 95 })
    .toFile('public/media/sambhav-standing.webp');
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
