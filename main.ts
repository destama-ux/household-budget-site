// KasRumah — a household budget site, handed in as a make.fun entry (Node 22, standard library only).
//
// The site itself is the app/ folder next to this file: plain static files (index.html, CSS, ES modules)
// that a browser opens directly, with every figure held in its own data file — nothing is fetched over
// the network. This program's only job is the hand-in: copy app/ and screenshots/ into the output
// directory and write dossier.json there, the summary the judge reads, built by the vendored make.fun
// frontend library. vendor/makefun-frontend.ts stays exactly as the kit shipped it, because the scorer
// requires dossier.json to be byte for byte what its own copy of that library writes.
//
// Run it the way the grader does, or locally with an output directory of your choice:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Preview the site itself with:  node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The site and its screenshots travel with the entry. Copy app/ first and screenshots/ second,
// so the dossier written below outlines exactly the files the judge will open.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier, under the scorer's own caps (reference/gate.json): at most 4 screenshots of at most
// 256 KiB each, at most 993 files and 16 MiB under app/, and the text budget that shapes the outline.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
