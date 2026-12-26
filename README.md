# AI Adoption Roadmap 30-60-90 (Gift 16)

![AI Adoption Roadmap 30-60-90 preview](og/og.png)

Answer six questions and get a 30, 60 and 90 day template for bringing AI tools into everyday work, for one person, a small team or several teams. Print it or copy it, then change it to fit. Free, MIT licensed, provided as-is. This roadmap is a starting point, not advice. It is a template to adapt, not a prescription.

Part of the Playing Santa: Gifts Unwrapped series. Find every gift at the [Gifting Apps Hub](https://playing-santa-hub.vercel.app/).

Try it: [AI Adoption Roadmap 30-60-90](https://gift-16-ai-adoption-roadmap.vercel.app/)

**Your answers stay on your device.** They are saved in this browser's `localStorage` and the app sends nothing anywhere. Clearing browser data or switching device or browser removes them.

## How to use

1. Under **Six questions**, pick one answer for each: **Who is the roadmap for?**, **Where are things with AI tools today?**, **Which kind of work comes first?**, **What information will that work involve?**, **How much time each week can go to this?** and **What matters most right now?**
2. Press **Build my roadmap**. The page moves to **Your 30-60-90 roadmap**.
3. Read **First step this week**, then the three parts, **Days 1 to 30**, **Days 31 to 60** and **Days 61 to 90**, each with actions and questions to ask at the end of it.
4. Change any answer and the roadmap updates. **Change answers** jumps back to the questions.
5. Press **Print the roadmap** for a one-page sheet (A4 or Letter) with check boxes and room for your own changes, or **Copy as text** to paste it into a document and edit it.
6. Press **Start over**, then **Clear my answers**, to remove everything from this browser.

## Stack

Next.js (static export), React and TypeScript from the series template, with the shared Playing Santa tokens and footer. No backend, no database, no third-party scripts, no API keys, system fonts only. The roadmap logic is a small pure engine (`lib/roadmap.mjs`) that holds every question and every line of plan text. Six questions give 1,728 answer combinations. `lib/store.mjs` saves the answers under `ai-adoption-roadmap.answers.v1`. Print output comes from a dedicated sheet (`components/PrintSheet.tsx`). Motion uses transform and opacity only and is off under reduced motion.

## Run it

```
npm install
npm run dev -- -p 9016        # then open http://localhost:9016
npm run build                 # static export to out/
cd out && python3 -m http.server 9016   # serve the built site, then open http://localhost:9016
npm test                      # roadmap engine and storage tests (node:test, Node 20+)
npm run lint
npm run check                 # repo check: LICENSE, README, disclaimer, no third-party scripts, key scan
npm run browser-check -- <screenshot-dir>   # optional: drives headless Chrome against out/ (build first)
```

## Attributions

All graphics (road mark, Open Graph image, icons) are original inline SVG. No third-party fonts, images or code beyond the listed packages.

## License

MIT, see `LICENSE`. Hosting: Vercel (`*.vercel.app`); `vercel.json` sets a Content-Security-Policy limited to self (inline scripts are allowed because Next.js emits them).
