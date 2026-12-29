// Joins src/ and the font into one index.html. Run: node build.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const src = f => r(new URL('./src/' + f, import.meta.url), 'utf8');
const font = r(new URL('./assets/fonts/atkinson-hyperlegible-next-latin.woff2', import.meta.url)).toString('base64');
const parts = { FONT: font, CSS: src('styles.css'), DATA: src('data.js'), APP: src('app.js') };
const html = src('template.html').replace(/\{\{(\w+)\}\}/g, (_, k) => parts[k]);
w(new URL('./index.html', import.meta.url), html);
console.log('index.html', Math.round(html.length / 1024) + ' KB');
