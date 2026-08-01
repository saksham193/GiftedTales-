import fs from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const root = process.cwd();
const sourceDir = path.join(root, "assets", "theme-sources");
const outputDir = path.join(root, "public", "themes");

const themes = [
  {
    id: "classic",
    crop: "bottom",
    thumbnail: "bottom",
  },
  {
    id: "galaxy",
    crop: "center",
    thumbnail: "center",
  },
  {
    id: "emerald",
    crop: "bottom",
    thumbnail: "bottom",
  },
  {
    id: "frost",
    crop: "bottom",
    thumbnail: "bottom",
  },
  {
    id: "midnight",
    crop: "center",
    thumbnail: "center",
  },
  {
    id: "party",
    crop: "bottom",
    thumbnail: "bottom",
  },
  {
    id: "floating-hearts",
    crop: "center",
    thumbnail: "center",
  },
  {
    id: "neon-hearts",
    crop: "center",
    thumbnail: "center",
  },
  {
    id: "sparkle-hearts",
    crop: "bottom",
    thumbnail: "bottom",
  },
  {
    id: "two-hearts",
    crop: "center",
    thumbnail: "center",
  },
];

async function createDesktopCover(source, theme) {
  return sharp(source)
    .resize(1920, 1080, {
      fit: "cover",
      position: theme.crop,
    })
    .modulate({ brightness: 0.86, saturation: 1.08 })
    .webp({ quality: 84 })
    .toBuffer();
}

async function prepareTheme(theme) {
  const source = path.join(sourceDir, `${theme.id}.png`);
  const targetDir = path.join(outputDir, theme.id);

  await fs.mkdir(targetDir, { recursive: true });

  await sharp(source)
    .resize(1080, 1920, { fit: "cover", position: "center" })
    .webp({ quality: 84 })
    .toFile(path.join(targetDir, "mobile.webp"));

  const desktop = await createDesktopCover(source, theme);

  await fs.writeFile(path.join(targetDir, "desktop.webp"), desktop);

  await sharp(source)
    .resize(480, 300, { fit: "cover", position: theme.thumbnail })
    .webp({ quality: 82 })
    .toFile(path.join(targetDir, "thumbnail.webp"));
}

for (const theme of themes) {
  await prepareTheme(theme);
  console.log(`Prepared ${theme.id}`);
}
