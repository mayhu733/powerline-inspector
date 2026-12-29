# Line inspection prototype

A clickable phone prototype for powerline technicians: urgent jobs first, checks, findings with pictures, messages, and full use with no signal.

Open `index.html` in a browser. On a computer, controls beside the phone turn the signal off and simulate a manager's changes.

- People, places, phone numbers and job details are samples. Sending is simulated.
- Rules, check items and safe distances come from the public sources in [research/RESEARCH.md](research/RESEARCH.md). Do not use this for real field work.

## Change it

Edit the files in `src/`, then run `node build.mjs`. It joins them and the font into `index.html`. To put changes online, run `vercel deploy --prod`. Vercel runs the same build and serves only that page.

| File | What it holds |
|---|---|
| `src/data.js` | Sample jobs, people, messages, checks |
| `src/app.js` | Screens, saving, sending, offline behavior |
| `src/styles.css` | Look |

Font: Atkinson Hyperlegible Next, SIL Open Font License (`assets/fonts/OFL.txt`). Icons: Lucide, ISC License.
