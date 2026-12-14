// Copie prototype/index.html dans src/prototypeHtml.ts pour que l'app l'affiche hors ligne.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../prototype/index.html', import.meta.url));
const target = fileURLToPath(new URL('../src/prototypeHtml.ts', import.meta.url));
const html = readFileSync(source, 'utf8');
writeFileSync(
  target,
  `// Fichier généré par scripts/embed-prototype.mjs : ne pas modifier à la main.\nexport const PROTOTYPE_HTML = ${JSON.stringify(html)};\n`,
);
console.log(`Prototype intégré (${html.length} caractères)`);
