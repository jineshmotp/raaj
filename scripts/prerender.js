// Writes the finished page into dist/index.html, so Google and link previews see the text without running any script.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { render } from '../.ssr/server.js';

const file = new URL('../dist/index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> mark');
writeFileSync(file, html.replace('<!--app-->', () => render()));
rmSync(new URL('../.ssr', import.meta.url), { recursive: true });
console.log('dist/index.html: page text written');
