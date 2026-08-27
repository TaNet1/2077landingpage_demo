// Regenerate assets/logos/manifest.json from whatever images are in assets/logos/.
// The live site reads the folder directly on a dev server (npx serve), but static
// hosts (GitHub Pages, Netlify…) don't expose directory listings — so run this
// after adding a logo, before deploying, to refresh the fallback list:
//
//     node gen-logos.mjs
//
// assets/logos/ holds the web copies; the source PNGs stay in logo_cloud/.
import { readdirSync, writeFileSync } from 'node:fs';

const DIR = 'assets/logos';
const files = readdirSync(DIR)
  .filter((f) => /\.(png|jpe?g|webp|svg|gif)$/i.test(f))
  .sort();

writeFileSync(`${DIR}/manifest.json`, JSON.stringify(files, null, 2) + '\n');
console.log(`Wrote ${DIR}/manifest.json with ${files.length} logo(s).`);
