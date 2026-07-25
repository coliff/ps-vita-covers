const { execFileSync } = require("child_process");
const path = require("path");

const root = path.join(__dirname, "..");
let renamed = 0;

function git(args) {
  return execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function gitMv(from, to) {
  git(["mv", "-f", from, to]);
}

// Use git's index paths — Windows readdir casing is unreliable for this
const tracked = git(["ls-files", "-z", "covers/"])
  .split("\0")
  .filter(Boolean);

for (const from of tracked) {
  const name = path.posix.basename(from);
  const lower = name.toLowerCase();
  if (name === lower) continue;

  const to = path.posix.join("covers", lower);
  const tmp = path.posix.join("covers", `.__tmp_${lower}`);

  // Two-step git mv so case-only renames are tracked on Windows
  gitMv(from, tmp);
  gitMv(tmp, to);
  console.log(`${name} -> ${lower}`);
  renamed++;
}

console.log(renamed ? `Renamed ${renamed} file(s).` : "All filenames already lowercase.");
