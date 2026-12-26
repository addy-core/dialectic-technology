// End-to-end checks. Needs `npm run build:static` (out/) and `npm run build` (dist/).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { serve } from "./serve.mjs";

let failed = 0;
const ok = (name, pass, extra = "") => { if (!pass) failed++; console.log(`${pass ? "pass" : "FAIL"}  ${name}${extra !== "" ? `  (${extra})` : ""}`); };
const gl = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const server = await serve("out", 4320);
const base = "http://127.0.0.1:4320/";

{ // Without 3D, at every width.
  const b = await chromium.launch({ args: ["--disable-3d-apis"] });
  for (const w of [320, 390, 768, 1024, 1440, 1920]) {
    const p = await b.newPage({ viewport: { width: w, height: 860 } });
    const errors = []; p.on("pageerror", (e) => errors.push(e.message)); p.on("response", (r) => r.status() >= 400 && !r.url().includes("favicon") && errors.push(r.url()));
    await p.goto(base, { waitUntil: "networkidle" });
    let sideways = false;
    for (const t of ["files", "bonus", "valuation", "corrections"]) { await p.click(`#tab-${t}`); sideways ||= await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); }
    ok(`${w}px: no sideways scroll on any tab`, !sideways);
    await p.evaluate(() => document.getElementById("security").scrollIntoView()); await p.waitForTimeout(500);
    ok(`${w}px: still pictures load, no canvas, no errors`, errors.length === 0 && (await p.locator("canvas").count()) === 0 && await p.evaluate(() => [...document.querySelectorAll(".hero3d img")].every((i) => i.naturalWidth > 0)), errors[0] ?? "");
    const small = await p.evaluate(() => [...document.querySelectorAll("button, a.btn:not(.skip), input:not([tabindex='-1']), select, textarea, nav a")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44).map((e) => e.textContent || e.id));
    ok(`${w}px: controls at least 44px high`, small.length === 0, small.join(","));
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(base, { waitUntil: "networkidle" });
  await p.keyboard.press("Tab");
  ok("first Tab reaches the skip link", (await p.evaluate(() => document.activeElement.textContent)) === "Skip to content");
  await p.keyboard.press("Enter");
  ok("skip link moves focus to main", (await p.evaluate(() => document.activeElement.id)) === "main");
  ok("one h1, a heading per section", (await p.locator("h1").count()) === 1 && (await p.locator("main h2").count()) === 9);
  await p.focus("#tab-files"); await p.keyboard.press("ArrowRight");
  ok("arrow keys move between screens", (await p.evaluate(() => document.activeElement.id)) === "tab-bonus" && await p.locator("#panel-bonus").isVisible() && !(await p.locator("#panel-files").isVisible()));
  await p.click("#contact button[type=submit]");
  ok("empty form shows errors and focuses the first", (await p.evaluate(() => document.activeElement.id)) === "enquiry-name" && (await p.locator("#contact [aria-invalid=true]").count()) === 3);
  await p.fill("#enquiry-name", "Test Person"); await p.fill("#enquiry-email", "test@example.com"); await p.fill("#enquiry-message", "A test message, long enough.");
  await p.click("#contact button[type=submit]"); await p.waitForTimeout(300);
  ok("static copy says plainly it was not sent", (await p.locator("#contact [role=status]").innerText()).startsWith("Not sent"));
  ok("typed words are kept", (await p.inputValue("#enquiry-message")).startsWith("A test"));
  await b.close();
}

{ // With 3D.
  const b = await chromium.launch({ args: gl });
  const calm = await (await b.newContext({ reducedMotion: "reduce" })).newPage(); await calm.goto(base, { waitUntil: "networkidle" });
  ok("reduced motion keeps the still picture", (await calm.locator("canvas").count()) === 0);
  const plain = await (await b.newContext({ javaScriptEnabled: false })).newPage(); await plain.goto(base);
  ok("without JavaScript every product screen is shown", await plain.locator("#panel-corrections").isVisible() && await plain.locator("#panel-files").isVisible());
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } });
  const errors = []; p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(base + "?step"); await p.waitForFunction(() => window.__draw, null, { timeout: 60000 });
  ok("the model replaces the picture", (await p.locator("#hero3d[data-live] canvas").count()) === 1);
  const one = await p.evaluate(() => window.__draw(40)); await p.mouse.move(1050, 600);
  ok("the model follows the mouse", (await p.evaluate(() => window.__draw(40))) !== one);
  ok("no errors with 3D on", errors.length === 0, errors[0] ?? "");
  await p.evaluate(() => document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()); await p.waitForTimeout(600);
  ok("losing the graphics context brings the picture back", (await p.locator("canvas").count()) === 0 && await p.locator("#hero3d img").isVisible());
  await b.close();
}
server.close();

{ // Contact endpoint, against a stand-in mailbox.
  const got = []; const box = createServer((q, r) => { let d = ""; q.on("data", (x) => (d += x)); q.on("end", () => { got.push(JSON.parse(d)); r.end("ok"); }); }).listen(4322);
  const start = async (port, env) => {
    const s = spawn("node", ["dist/server/entry.mjs"], { env: { ...process.env, ...env, PORT: String(port), HOST: "localhost" }, stdio: "ignore", detached: true });
    for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
    return { post: (body, h = {}) => fetch(`http://localhost:${port}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json", Origin: `http://localhost:${port}`, ...h }, body: typeof body === "string" ? body : JSON.stringify(body) }), stop: () => process.kill(-s.pid) };
  };
  const good = { name: "Test\r\nBcc: x", email: "test@example.com", firm: "", topic: "Something else", message: "A long enough message." };
  const s = await start(4321, { CONTACT_WEBHOOK_URL: "http://127.0.0.1:4322/" });
  const head = await fetch("http://localhost:4321/");
  ok("security headers are set", !!head.headers.get("content-security-policy") && head.headers.get("x-content-type-options") === "nosniff");
  ok("other sites cannot post", (await s.post(good, { Origin: "https://evil.example" })).status === 403);
  ok("broken JSON refused", (await s.post("{")).status === 400);
  ok("bad fields refused", (await s.post({ ...good, email: "no" })).status === 422);
  ok("oversized body refused", (await s.post({ ...good, message: "x".repeat(30000) })).status === 413);
  ok("bot field accepted silently, not delivered", (await s.post({ ...good, website: "x" })).status === 200 && got.length === 0);
  ok("good enquiry delivered", (await s.post(good)).status === 200 && got.length === 1 && !/[\r\n]/.test(got[0].name));
  const codes = []; for (let i = 0; i < 6; i++) codes.push((await s.post(good)).status);
  ok("repeated sending is limited", codes.at(-1) === 429, codes.join(" "));
  const b = await chromium.launch({ args: ["--disable-3d-apis"] }); const p = await b.newPage(); const csp = [];
  p.on("console", (m) => /Content Security/.test(m.text()) && csp.push(m.text()));
  p.on("pageerror", (e) => csp.push(e.message));
  await p.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  ok("page runs under its own security policy", csp.length === 0, csp[0] ?? "");
  await b.close(); s.stop();
  const n = await start(4323, { CONTACT_WEBHOOK_URL: "", RESEND_API_KEY: "" });
  ok("unconfigured mailbox is reported, not hidden", (await n.post(good)).status === 503);
  n.stop(); box.close();
}
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
