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
const [template, css, libraryLicense] = await Promise.all([
  readFile('index.html', 'utf8'),
  readFile('styles.css', 'utf8'),
  readFile('node_modules/three/LICENSE', 'utf8')
]);
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = template
  .replace('/* INLINE_STYLES */', () => css)
  .replace('/* INLINE_SCRIPT */', () => script)
  .replace('</html>', () => `<!-- Three.js license\n${libraryLicense}-->\n</html>`);
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, html);
