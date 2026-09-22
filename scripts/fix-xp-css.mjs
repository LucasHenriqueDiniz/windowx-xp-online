import { readFileSync, writeFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const cssPath = resolve("node_modules/xp.css/dist/XP.css");
const brokenSelector =
  "&:disabled,&:disabled+label{color:grey;text-shadow:1px 1px 0 #fff}";
const replacements = [
  [
    "progress:not([value]):before,progress:not([value]):before:not([value]){box-shadow:inset 0 0 1px 0 #686868}",
    "progress:not([value]):before{box-shadow:inset 0 0 1px 0 #686868}",
  ],
  [
    "progress:not([value]):before:not([value]){-moz-box-shadow:inset 0 0 1px 0 #686868;-webkit-box-shadow:inset 0 0 1px 0 #686868}",
    "",
  ],
  [
    "progress:not([value]):after,progress:not([value]):after:not([value]){animation:sliding 2s linear 0s infinite}",
    "progress:not([value]):after{animation:sliding 2s linear 0s infinite}",
  ],
  [
    "progress:not([value]):after:not([value]){background:repeating-linear-gradient(90deg,transparent 0,transparent 8px,#fff 0,#fff 10px,transparent 0,transparent 18px,#fff 0,#fff 20px,transparent 0,transparent 28px,#fff 0,#fff),linear-gradient(180deg,#acedad 0,#7be47d 14%,#4cda50 28%,#2ed330 42%,#42d845 57%,#76e275 71%,#8fe791 85%,#fff)}",
    "",
  ],
  [
    "progress:not([value])::-webkit-progress-bar:not([value]){animation:sliding 2s linear 0s infinite;background:repeating-linear-gradient(90deg,transparent 0,transparent 8px,#fff 0,#fff 10px,transparent 0,transparent 18px,#fff 0,#fff 20px,transparent 0,transparent 28px,#fff 0,#fff),linear-gradient(180deg,#acedad 0,#7be47d 14%,#4cda50 28%,#2ed330 42%,#42d845 57%,#76e275 71%,#8fe791 85%,#fff)}",
    "",
  ],
  [
    "progress:not([value])::-moz-progress-bar:not([value]){animation:sliding 2s linear 0s infinite;background:repeating-linear-gradient(90deg,transparent 0,transparent 8px,#fff 0,#fff 10px,transparent 0,transparent 18px,#fff 0,#fff 20px,transparent 0,transparent 28px,#fff 0,#fff),linear-gradient(180deg,#acedad 0,#7be47d 14%,#4cda50 28%,#2ed330 42%,#42d845 57%,#76e275 71%,#8fe791 85%,#fff)}",
    "",
  ],
];

if (!existsSync(cssPath)) {
  process.exit(0);
}

let css = readFileSync(cssPath, "utf8");
let changed = false;

if (css.includes(brokenSelector)) {
  css = css.split(brokenSelector).join("");
  changed = true;
}

for (const [from, to] of replacements) {
  if (!css.includes(from)) continue;
  css = css.split(from).join(to);
  changed = true;
}

if (!changed) {
  process.exit(0);
}

writeFileSync(cssPath, css, "utf8");
console.log("Sanitized xp.css for Next/Turbopack compatibility.");
