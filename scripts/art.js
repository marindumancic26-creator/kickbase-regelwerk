import sharp from "sharp";
import { mkdirSync } from "node:fs";
const [stone, sheet, sky] = process.argv.slice(2);
mkdirSync("public/art", { recursive: true });
const save = (pic, name, q = 85) =>
  pic.webp({ quality: q }).toFile("public/art/" + name + ".webp");
for (const [name, top, height] of [
  ["arch", 0, 420],
  ["base", 1010, 244],
  ["relief", 420, 590],
]) {
  const crop = sharp(stone).extract({ left: 105, top, width: 1040, height });
  if (name === "relief") {
    const a = await crop.png().toBuffer();
    await save(
      sharp({
        create: { width: 1040, height: 1180, channels: 4, background: "#0000" },
      }).composite([
        { input: a, top: 0, left: 0 },
        { input: await sharp(a).flip().toBuffer(), top: 590, left: 0 },
      ]),
      name,
      77,
    );
  } else await save(crop, name);
}
for (let [i, name] of [
  "crest",
  "scale",
  "seal",
  "gold",
  "silver",
  "bronze",
  "coins",
  "laurel",
  "laws",
].entries()) {
  let row = Math.floor(i / 3),
    col = i % 3,
    x = [0, 416, 838, 1254],
    y = [0, 421, 843, 1254];
  let pic = sharp(sheet).extract({
    left: x[col],
    top: y[row],
    width: x[col + 1] - x[col],
    height: y[row + 1] - y[row],
  });
  await save(
    pic.resize(320, 320, { fit: "contain", background: "#0000" }),
    name,
    90,
  );
}
const crest = "public/art/crest.webp";
for (const name of ["arch", "relief", "base", "crest"]) {
  await save(
    sharp("public/art/" + name + ".webp").resize(name === "crest" ? 224 : 700),
    name + "-sm",
    name === "crest" ? 86 : 76,
  );
}
for (let size of [64, 180])
  await sharp(crest)
    .resize(size)
    .png()
    .toFile("public/art/icon" + size + ".png");
await save(sharp(sky), "olymp", 84);
await save(
  sharp(sky).resize(840, 1560, { fit: "cover", position: "top" }),
  "mobile",
  79,
);
await sharp(sky)
  .resize(1200, 630)
  .composite([{ input: await sharp(crest).resize(430).png().toBuffer() }])
  .jpeg({ quality: 88 })
  .toFile("public/art/share.jpg");
