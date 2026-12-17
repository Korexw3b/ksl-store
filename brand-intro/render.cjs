// Renders index.html to an MP4, frame by frame: node render.cjs [out.mp4] [fps]
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
const out = process.argv[2] || "ksl-brand-intro.mp4";
const fps = Number(process.argv[3] || 30), duration = 25;
const page_url = pathToFileURL(path.join(__dirname, "index.html")).href + "?capture";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(page_url);
await page.evaluate(() => window.ready);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.resolve(__dirname, out)],
  { stdio: ["pipe", "inherit", "inherit"] });
const total = Math.round(duration * fps);
for (let i = 0; i < total; i++) {
  await page.evaluate((t) => window.renderAt(t), i / fps);
  const buf = await page.screenshot({ type: "png" });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 150 === 0) console.log(`frame ${i}/${total}`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log("wrote", out);
})();
