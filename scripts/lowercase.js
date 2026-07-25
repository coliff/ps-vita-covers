const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const started = Date.now();
let renamed = 0;
let skipped = 0;

function sleep(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    /* spin */
  }
}

function git(args) {
  let lastErr;
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      return execFileSync("git", args, {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (err) {
      lastErr = err;
      const msg = String(err.stderr || err.message || "");
      if (!msg.includes("index.lock")) throw err;
      const lock = path.join(root, ".git", "index.lock");
      try {
        fs.unlinkSync(lock);
      } catch {
        // still held by another process
      }
      sleep(100 * (attempt + 1));
    }
  }
  throw lastErr;
}

function gitMv(from, to) {
  git(["mv", "-f", from, to]);
}

// Use git index paths — Windows readdir casing is unreliable for this
const tracked = git(["ls-files", "-z", "covers/"])
  .split("\0")
  .filter(Boolean);

for (const from of tracked) {
  const name = path.posix.basename(from);
  const lower = name.toLowerCase();
  if (name === lower) {
    skipped++;
    continue;
  }

  const to = path.posix.join("covers", lower);
  const tmp = path.posix.join("covers", `_tmp_${lower}`);

  // Two-step git mv so case-only renames are tracked on Windows
  gitMv(from, tmp);
  gitMv(tmp, to);
  console.log(`${name} -> ${lower}`);
  renamed++;
}

const elapsed = ((Date.now() - started) / 1000).toFixed(1);
console.log("");
console.log("Summary");
console.log(`  Checked:  ${tracked.length}`);
console.log(`  Renamed:  ${renamed}`);
console.log(`  Already:  ${skipped}`);
console.log(`  Duration: ${elapsed}s`);
