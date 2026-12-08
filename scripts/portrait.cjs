// Local matte for photo_2026-12-08_23-53-25.jpg. The outline was traced on
// a 1.6x view of the 250 x 700 region starting at (380, 430).
const sharp = require('sharp');
const outline = `M145 114 L141 103 140 92 136 80 136 73 144 68 146 52
 L151 41 156 36 161 38 166 33 176 31 184 35 189 33 195 38
 L204 35 213 35 220 38 230 45 238 55 240 68 246 80 244 106
 Q249 124 237 138 L234 144 236 157 241 157 247 164 254 162 264 180
 Q298 192 326 199 Q340 201 347 236 Q362 273 357 315
 Q364 375 356 396 L333 460 310 498 317 583 276 581
 Q269 631 263 690 Q258 732 262 789 Q259 842 245 897
 L223 1001 219 1028 Q242 1044 223 1071 L222 1078
 Q216 1085 175 1082 Q99 1095 72 1073 Q52 1057 69 1033
 Q74 1023 113 1026 L116 1019 Q106 992 104 949
 L97 891 92 832 84 785 77 722 69 624 68 568 48 568
 Q38 531 53 480 L59 448 63 420 76 376 83 347 98 315
 Q115 252 155 217 L153 199 171 184 161 162 152 147 148 132 Z`;

async function main() {
  const raw = await sharp(process.argv[2])
    .rotate()
    .png()
    .toBuffer({ resolveWithObject: true });
  if (raw.info.width !== 960 || raw.info.height !== 1280)
    throw Error('Expected the 960 x 1280 source photo');
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1280"><path transform="translate(380 430) scale(.625)" fill="white" d="${outline}"/></svg>`,
  );
  const matte = await sharp(mask).blur(0.85).png().toBuffer();
  const cut = await sharp(raw.data)
    .composite([{ input: matte, blend: 'dest-in' }])
    .png()
    .toBuffer();
  await sharp(cut)
    .extract({ left: 316, top: 430, width: 380, height: 700 })
    .webp({ quality: 96, alphaQuality: 98 })
    .toFile('public/media/sambhav-standing.webp');
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
