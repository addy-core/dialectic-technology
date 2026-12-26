// Draws public/stills/hero.webp from the 3D scene. Run after `npm run build:static`, then build again.
import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { serve } from "./serve.mjs";
const server = await serve("out", 4310);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log(e.message)); page.on("console", (m) => m.type() === "error" && console.log(m.text()));
await page.goto("http://127.0.0.1:4310/?step");
await page.waitForFunction(() => window.__draw, null, { timeout: 60000 });
await page.waitForTimeout(500);
const url = await page.evaluate(() => window.__draw(70));
await writeFile("public/stills/hero.webp", Buffer.from(url.split(",")[1], "base64"));
await browser.close(); server.close();
