// Optional local browser check (not run in CI): serves out/ and drives headless Chrome over the DevTools protocol.
// Usage: npm run build && npm run browser-check -- <screenshot-dir>
// Needs Google Chrome; pdfinfo and pdftotext for the print checks. Do not run two browser checks at once.
import http from "node:http";
import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync, mkdtempSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { QUESTIONS, CAVEAT, allAnswerSets, buildRoadmap, roadmapText } from "../lib/roadmap.mjs";
import { KEY } from "../lib/store.mjs";

if (!process.argv[2]) { console.error("Pass a screenshot output directory."); process.exit(2); }
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const CONFIG = JSON.parse(readFileSync("lib/series-config.json", "utf8"));
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9366;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain" };
const root = join(process.cwd(), "out");
const server = http.createServer((req, res) => {
  const p = normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  let file = join(root, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" }); res.end(readFileSync(file));
}).listen(0);
const BASE = `http://localhost:${server.address().port}/`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try { await fetch(`http://localhost:${PORT}/json`); console.error(`Port ${PORT} is in use: another browser check is running.`); process.exit(2); } catch { /* free */ }
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, "--no-first-run", "--user-data-dir=" + mkdtempSync(join(tmpdir(), "g16-chrome-")), "about:blank"], { stdio: "ignore" });
process.on("exit", () => chrome.kill());
let tab;
for (let i = 0; i < 50 && !tab; i++) { try { tab = (await (await fetch(`http://localhost:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch { await sleep(200); } }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const pageErrors = []; const urls = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.method === "Runtime.exceptionThrown") pageErrors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") pageErrors.push(d.params.args.map((a) => a.value || a.description).join(" "));
  if (d.method === "Network.requestWillBeSent") urls.push(d.params.request.url);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails)); return r.result.result.value; };
const open = async (url = BASE) => { await send("Page.navigate", { url: "about:blank" }); await sleep(100); await send("Page.navigate", { url }); await sleep(800); };
const openFresh = async () => { await open(); await ev("localStorage.clear()"); await open(); };
const size = (w, h, mobile = w < 800) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile });
const shot = async (name, full = false) => {
  if (full) await ev("window.scrollTo(0,0)");
  await sleep(900);
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full });
  writeFileSync(join(out, name + ".png"), Buffer.from(r.result.data, "base64"));
};
let fails = 0, passes = 0;
const check = (ok, msg) => { console.log((ok ? "ok   " : "FAIL ") + msg); ok ? passes++ : fails++; };
const pick = (q, v) => ev(`document.querySelector('input[name="q-${q}"][value="${v}"]').parentElement.click()`);
const answerAll = async (a) => { for (const q of QUESTIONS) await pick(q.id, a[q.id]); await sleep(100); };
const clickText = (t) => ev(`[...document.querySelectorAll("button")].find(b => b.textContent.trim() === ${JSON.stringify(t)}).click()`);
const has = (sel) => ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const text = (sel) => ev(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? ""`);
const key = async (k, code, vk, t) => { await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: vk, text: t }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk }); await sleep(120); };

const NOHSCROLL = `document.documentElement.scrollWidth <= window.innerWidth`;
// Every link (inline ones too), button and choice label. The skip link is off screen until focused.
const SMALLTAPS = `[...document.querySelectorAll("a, button, textarea, .chip span")].filter(e => !e.classList.contains("skip-link") && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map(e => (e.textContent || e.tagName).trim().slice(0, 30) + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height))`;
const EXAMPLE = { scope: "team", stage: "trying", task: "writing", data: "internal", time: "medium", concern: "trust" };

await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
await size(375, 812); await openFresh();
check(pageErrors.length === 0, "no page errors on load " + JSON.stringify(pageErrors));
check(await ev(`document.title.includes("AI Adoption Roadmap 30-60-90")`), "title");
check(await ev(`(() => { const p = document.getElementById("caveat"); return !!p.getClientRects().length && p.textContent === ${JSON.stringify(CAVEAT)}; })()`), "caveat is visible before answering, both lines");
check(await ev(`document.querySelector(".site-footer").textContent.includes(${JSON.stringify(CONFIG.disclaimer)})`), "footer shows the disclaimer constant");
check(await ev(`document.querySelector(".site-footer .badge").textContent === "Gift 16" && [...document.querySelectorAll(".site-footer a")].some(a => a.textContent === "All the gifts" && a.href === ${JSON.stringify(CONFIG.hubUrl)}) && !!document.querySelector(".site-footer a[href*='opensource.org']")`), "footer: Gift 16 badge, hub link, MIT link");
check(await ev(`[...document.querySelectorAll(".site-footer a")].every(a => a.target === "_blank" && a.rel.includes("noopener"))`), "footer links open in a new tab");
check(await ev(`document.querySelector('meta[property="og:image"]').content === "https://gift-16-ai-adoption-roadmap.vercel.app/og/og.png"`), "OG image tag uses the planned host");
check(await ev(`fetch("/og/og.png").then(r => r.ok)`), "OG image is served");
check(await ev(`getComputedStyle(document.documentElement).colorScheme === "light"`), "color-scheme light");

// Unfinished answers
await clickText("Build my roadmap"); await sleep(150);
check((await text(".issue")) === "Answer question 1 to build the roadmap." && await ev(`document.activeElement.name === "q-scope"`) && !(await has(".result")), "building with no answers says which question and focuses it");
await pick("scope", "me"); await pick("stage", "new"); await clickText("Build my roadmap"); await sleep(150);
check((await text(".issue")).includes("question 3") && (await text("#progress")) === "2 of 6 answered", "partly answered: names question 3 and counts 2 of 6");

// Layout and "the roadmap is on screen" at each width
for (const [w, h] of [[320, 568], [375, 667], [414, 896], [768, 1024], [1280, 800]]) {
  await size(w, h); await openFresh();
  check(await ev(NOHSCROLL), `${w}px: no horizontal scroll before answering`);
  await shot(`w${w}-start`);
  check(await ev(`[...document.querySelectorAll(".hero h1 .nowrap")].every((e) => e.getClientRects().length === 1) && document.querySelector(".hero h1").textContent === "AI Adoption Roadmap 30-60-90"`), `${w}px: the title keeps 30-60-90 on one line`);
  await answerAll(EXAMPLE);
  check(!(await has(".result")), `${w}px: nothing is built until the button is pressed`);
  await clickText("Build my roadmap"); await sleep(1500);
  const pos = await ev(`(() => { const h = document.getElementById("roadmap-title").getBoundingClientRect(); const f = document.querySelector(".first").getBoundingClientRect(); return { h: Math.round(h.top), bottom: Math.round(h.bottom), f: Math.round(f.top), vh: innerHeight }; })()`);
  check(pos.h >= 0 && pos.bottom <= pos.vh && pos.f < pos.vh - 60, `${w}px: roadmap heading and first step are on screen after building ${JSON.stringify(pos)}`);
  check(await ev(`document.activeElement.id === "roadmap-title"`), `${w}px: focus moves to the roadmap heading`);
  await shot(`w${w}-built-viewport`);
  check(await ev(NOHSCROLL), `${w}px: no horizontal scroll with a roadmap`);
  const small = await ev(SMALLTAPS); check(small.length === 0, `${w}px: touch targets at least 44px ${JSON.stringify(small)}`);
  if (w >= 768) check(await ev(`document.querySelector(".actions .btn").getBoundingClientRect().width < document.querySelector(".result").getBoundingClientRect().width / 2`), `${w}px: action buttons sit in a row, not stretched`);
  await shot(`w${w}-full`, true);
}

// The plan on screen matches the engine and follows the answers
await size(375, 812); await openFresh(); await answerAll(EXAMPLE); await clickText("Build my roadmap"); await sleep(300);
const onScreen = () => ev(`[...document.querySelectorAll(".phase .actions-list li")].map(li => li.textContent)`);
const engine = (a) => buildRoadmap(a).phases.flatMap((p) => p.actions);
check(JSON.stringify(await onScreen()) === JSON.stringify(engine(EXAMPLE)), "screen shows the engine's actions");
await pick("data", "sensitive"); await sleep(200);
check(JSON.stringify(await onScreen()) === JSON.stringify(engine({ ...EXAMPLE, data: "sensitive" })), "changing an answer updates the roadmap at once");

// Persistence
await open(); await sleep(200);
check(JSON.stringify(await onScreen()) === JSON.stringify(engine({ ...EXAMPLE, data: "sensitive" })) && await ev(`scrollY === 0`), "answers and roadmap return after a reload, without jumping the page");

// Copy
await send("Emulation.setFocusEmulationEnabled", { enabled: true });
await send("Browser.grantPermissions", { origin: new URL(BASE).origin, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
await clickText("Copy as text"); await sleep(300);
check((await ev(`navigator.clipboard.readText()`)) === roadmapText(buildRoadmap({ ...EXAMPLE, data: "sensitive" })) && (await text(".status")).startsWith("Roadmap copied"), "Copy as text puts the roadmap and caveat on the clipboard");
await ev(`navigator.clipboard.writeText = () => Promise.reject(new Error("no"))`); await clickText("Copy as text"); await sleep(200);
check((await ev(`document.querySelector(".fallback")?.value ?? ""`)).includes(CAVEAT), "when copying is blocked, the text is shown to copy by hand");
check(await ev(NOHSCROLL), "fallback text box fits the screen");

// Change answers and Start over
await clickText("Change answers"); await sleep(1200);
check(await ev(`document.activeElement.name === "q-scope" && Math.abs(document.getElementById("questions").getBoundingClientRect().top) < 80`), "Change answers returns to the questions");
await clickText("Start over"); await sleep(150);
check(await has("[role=alertdialog]") && await has(".result"), "Start over asks first");
await clickText("Keep them"); await sleep(100);
check(!(await has("[role=alertdialog]")) && await has(".result"), "Keep them leaves the roadmap");
check(await ev(`document.activeElement.textContent === "Start over"`), "focus returns to Start over");
check(await ev(`[".issue", ".status"].every(s => getComputedStyle(document.querySelector(s)).display !== "none")`), "empty live regions are not display:none");
await clickText("Start over"); await sleep(150); await clickText("Clear my answers"); await sleep(400);
check(!(await has(".result")) && (await ev(`localStorage.getItem(${JSON.stringify(KEY)}) === null && !document.querySelector('input:checked')`)), "Clear my answers removes the roadmap and the saved data");
await open();
check((await text("#progress")) === "0 of 6 answered", "nothing comes back after a reload");

// Damaged and blocked storage
for (const bad of ["{x", "null", '{"v":1,"answers":{"scope":"zzz"},"built":true}']) {
  await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(bad)})`); await open();
  check(!(await has(".result")) && (await text("#progress")) === "0 of 6 answered", "damaged saved data is ignored: " + bad.slice(0, 20));
}
const blocker = await send("Page.addScriptToEvaluateOnNewDocument", { source: `Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });` });
await open(); await answerAll(EXAMPLE); await clickText("Build my roadmap"); await sleep(300);
check(await has(".result") && (await text("#questions")).includes("Saving is turned off") && pageErrors.length === 0, "with storage blocked the app works and says saving is off " + JSON.stringify(pageErrors));
await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: blocker.result.identifier });

// Keyboard only
await openFresh();
await ev(`document.querySelector('input[name="q-scope"]').focus()`);
for (let i = 0; i < QUESTIONS.length; i++) { await key(" ", "Space", 32, " "); if (i === 0) { await key("ArrowRight", "ArrowRight", 39); check(await ev(`document.querySelector('input[name="q-scope"]:checked').value === "team"`), "arrow keys move between options"); check(await ev(`getComputedStyle(document.querySelector('input:focus-visible + span')).outlineStyle !== "none"`), "focused option has a visible focus ring"); } await key("Tab", "Tab", 9); }
check(await ev(`document.activeElement.textContent === "Build my roadmap"`), "Tab reaches the button after question 6");
await key("Enter", "Enter", 13, "\r"); await sleep(1200);
check(await has(".result") && await ev(`document.activeElement.id === "roadmap-title"`), "a full keyboard pass builds the roadmap");

// Reduced motion
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); await open(); await sleep(200);
check(await ev(`document.getAnimations().filter(a => a.playState === "running").length === 0 && [...document.querySelectorAll(".mark-stop, .phase")].every(e => getComputedStyle(e).opacity === "1")`), "reduced motion: nothing animates and all is visible");
await send("Emulation.setEmulatedMedia", { features: [] });

// Print
await size(1100, 900); await openFresh(); await answerAll(EXAMPLE); await clickText("Build my roadmap"); await sleep(300);
await send("Emulation.setEmulatedMedia", { media: "print" }); await sleep(200);
check(await ev(`[".planner", ".site-header", ".site-footer", ".hero", "#caveat", ".share"].every(s => !document.querySelector(s).getClientRects().length) && !!document.querySelector(".print-sheet").getClientRects().length`), "print media shows only the sheet");
await send("Emulation.setEmulatedMedia", { media: "" });
const tools = spawnSync("which", ["pdfinfo"]).status === 0 && spawnSync("which", ["pdftotext"]).status === 0;
check(tools, "pdfinfo and pdftotext are installed");
const PAPER = { a4: [8.27, 11.69], letter: [8.5, 11] };
async function pdf(name, paper) {
  const [paperWidth, paperHeight] = PAPER[paper];
  const r = await send("Page.printToPDF", { paperWidth, paperHeight, printBackground: false, preferCSSPageSize: false });
  const file = join(out, `${name}-${paper}.pdf`);
  writeFileSync(file, Buffer.from(r.result.data, "base64"));
  const info = spawnSync("pdfinfo", [file]).stdout.toString();
  return { file, pages: Number(/Pages:\s+(\d+)/.exec(info)?.[1]), text: spawnSync("pdftotext", ["-layout", file, "-"]).stdout.toString().replace(/\s+/g, " ") };
}
const show = async (a) => { await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(JSON.stringify({ v: 1, answers: a, built: true }))})`); await open(); };
const byLength = allAnswerSets().map((a) => ({ a, n: roadmapText(buildRoadmap(a)).length })).sort((x, y) => y.n - x.n);
const cases = [["example", EXAMPLE], ["shortest", byLength.at(-1).a], ...byLength.slice(0, 12).map((x, i) => [`longest${i + 1}`, x.a])];
// Also the longest plan for each single option.
for (const q of QUESTIONS) for (const o of q.options) cases.push([`long-${q.id}-${o.id}`, byLength.find((x) => x.a[q.id] === o.id).a]);
const pageCounts = { a4: new Set(), letter: new Set() };
for (const [name, a] of cases) {
  await show(a);
  for (const paper of ["a4", "letter"]) {
    const p = await pdf(name, paper);
    pageCounts[paper].add(p.pages);
    const plan = buildRoadmap(a);
    const ok = p.pages === 1 && p.text.includes("starting point, not advice") && p.text.includes("template to adapt, not a prescription") && plan.phases.every((ph) => p.text.includes(ph.range)) && p.text.includes("Questions for day 90") && p.text.includes(CONFIG.disclaimer) && !p.text.includes("Build my roadmap") && !p.text.includes("Skip to content");
    if (!ok || name === "example" || name === "longest1") check(ok, `${name} ${paper}: ${p.pages} page(s), caveat, three phases and disclaimer, no screen controls`);
  }
}
check([...pageCounts.a4].join() === "1" && [...pageCounts.letter].join() === "1", `${cases.length} plans printed: A4 pages {${[...pageCounts.a4]}}, Letter pages {${[...pageCounts.letter]}}`);
await openFresh();
for (const paper of ["a4", "letter"]) { const p = await pdf("unbuilt", paper); check(p.pages === 1 && p.text.includes("Answer the six questions") && p.text.includes("starting point, not advice"), `unbuilt ${paper}: ${p.pages} page with a note and the caveat`); }
for (const n of ["example", "longest1"]) for (const paper of ["a4", "letter"]) spawnSync("pdftoppm", ["-png", "-r", "80", "-singlefile", join(out, `${n}-${paper}.pdf`), join(out, `print-${n}-${paper}`)]);

const external = urls.filter((u) => /^https?:/.test(u) && !u.startsWith(BASE));
check(external.length === 0, "all requests are same-origin " + JSON.stringify(external.slice(0, 5)));
check(pageErrors.length === 0, "no page errors at the end " + JSON.stringify(pageErrors));
console.log(`${passes} passed, ${fails} failed. Output: ${out}`);
server.close();
process.exit(fails ? 1 : 0);
