#!/usr/bin/env node
import { readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const ssrEntry = pathToFileURL(resolve(rootDir, 'dist-ssr/entry-ssr.js')).href;
const { renderHome, renderDocs } = await import(ssrEntry);

const pages = [
  { file: resolve(rootDir, 'dist/index.html'), html: renderHome() },
  { file: resolve(rootDir, 'dist/docs/index.html'), html: renderDocs() },
];

for (const page of pages) {
  const template = await readFile(page.file, 'utf8');
  if (!template.includes('<!--app-html-->')) {
    throw new Error(`Missing <!--app-html--> placeholder in ${page.file}`);
  }
  await writeFile(page.file, template.replace('<!--app-html-->', page.html), 'utf8');
}

await rm(resolve(rootDir, 'dist-ssr'), { recursive: true, force: true });
console.log('SSG prerender complete: dist/index.html & dist/docs/index.html');
