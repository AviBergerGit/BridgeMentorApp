// Standalone build: bundles src/ into one index.html (localStorage shim replaces @instinct/files).
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
await esbuild.build({
  entryPoints: [path.join(src, 'main.tsx')], bundle: true, minify: true, outdir: path.join(root, 'out'), format: 'iife',
  alias: { '@instinct/files': path.join(src, 'shim-files.ts') }, nodePaths: [path.join(root, 'node_modules')],
  loader: { '.js': 'jsx', '.json': 'json', '.png': 'dataurl', '.svg': 'dataurl' }, jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, target: ['es2019'],
});
const js = fs.readFileSync(path.join(root, 'out/main.js'), 'utf8').replace(/<\/script/g, '<\\/script');
const cssPath = path.join(root, 'out/main.css');
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
fs.writeFileSync(path.join(root, 'index.html'), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>BRIDGE-MENTOR</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
