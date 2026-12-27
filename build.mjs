import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const outputPath = resolve(process.argv[2] ?? 'dist/index.html');
const bundle = await build({
  entryPoints: ['main.js'],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'eof',
  format: 'iife'
});
const [template, css, libraryLicense, portrait, studio, serif, serifItalic, sans, serifLicense, sansLicense] = await Promise.all([
  readFile('index.html', 'utf8'),
  readFile('styles.css', 'utf8'),
  readFile('node_modules/three/LICENSE', 'utf8'),
  readFile('assets/editorial-portrait.jpg'),
  readFile('assets/studio-concept.jpg'),
  readFile('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2'),
  readFile('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'),
  readFile('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'),
  readFile('node_modules/@fontsource/instrument-serif/LICENSE', 'utf8'),
  readFile('node_modules/@fontsource-variable/manrope/LICENSE', 'utf8')
]);
function dataUrl(bytes, mime) {
  return `data:${mime};base64,${bytes.toString('base64')}`;
}
const fonts = [
  ['Instrument Serif', 'normal', '400', serif],
  ['Instrument Serif', 'italic', '400', serifItalic],
  ['Manrope Variable', 'normal', '200 800', sans]
].map(([family, style, weight, bytes]) =>
  `@font-face { font-family: "${family}"; font-style: ${style}; font-weight: ${weight}; font-display: swap; src: url("${dataUrl(bytes, 'font/woff2')}") format("woff2"); }`
).join('\n');
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const licenses = [libraryLicense, serifLicense, sansLicense].join('\n').replace(/[ \t]+$/gm, '');
const html = template
  .replace('/* INLINE_STYLES */', () => fonts + '\n' + css)
  .replace('/* INLINE_SCRIPT */', () => script)
  .replace('<!-- PORTRAIT_ASSET -->', () => dataUrl(portrait, 'image/jpeg'))
  .replace('<!-- STUDIO_ASSET -->', () => dataUrl(studio, 'image/jpeg'))
  .replace('</html>', () => `<!-- Third-party licenses\n${licenses}-->\n</html>`);
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, html);
