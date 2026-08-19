const fs = require("fs");
const path = require("path");
const { Image } = require("node-webpmux");

const root = path.join(__dirname, "..");
const coversDir = path.join(root, "covers");

async function stripFile(filePath) {
  const img = new Image();
  await img.load(filePath);

  const ext = img.data.extended;
  // Some files set the hasEXIF/hasICCP/hasXMP flag without a matching chunk;
  // check the raw data directly instead of the (fragile) getters.
  const hadMetadata = Boolean(
    ext && (ext.hasEXIF || ext.hasICCP || ext.hasXMP),
  );
  if (!hadMetadata) return false;

  delete img.data.exif;
  delete img.data.iccp;
  delete img.data.xmp;
  ext.hasEXIF = false;
  ext.hasICCP = false;
  ext.hasXMP = false;

  // Only the container's metadata chunks change; VP8/VP8L pixel data is untouched.
  await img.save(filePath, { exif: false, iccp: false, xmp: false });
  return true;
}

async function main() {
  await Image.initLib();

  const files = fs
    .readdirSync(coversDir)
    .filter((name) => path.extname(name).toLowerCase() === ".webp");

  let stripped = 0;
  const failed = [];
  for (const name of files) {
    const filePath = path.join(coversDir, name);
    const before = fs.statSync(filePath).size;
    try {
      const changed = await stripFile(filePath);
      if (changed) {
        const after = fs.statSync(filePath).size;
        stripped++;
        console.log(`stripped: ${name} (${before} -> ${after} bytes)`);
      }
    } catch (err) {
      failed.push(name);
      console.error(`failed: ${name}: ${err.message}`);
    }
  }

  console.log(
    `\nDone. Stripped metadata from ${stripped}/${files.length} files.`,
  );
  if (failed.length) {
    console.log(`Failed on ${failed.length} file(s): ${failed.join(", ")}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
