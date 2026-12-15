import { readFileSync, writeFileSync } from 'node:fs';

const metadata = `// ==UserScript==
// @name            X リンクカード選択
// @name:en         X Link Card Picker
// @name:ja         X リンクカード選択
// @namespace       https://x.com/
// @version         1.3.0
// @description     X の投稿で複数のリンクからカードに表示するリンクを選べます。
// @description:en  Choose which link card appears when composing an X post with multiple links.
// @description:ja  X の投稿で複数のリンクからカードに表示するリンクを選べます。
// @author          H4M4CHi-ttr
// @license         MIT
// @homepageURL     https://github.com/H4M4CHi-ttr/x-link-card-picker
// @supportURL      https://github.com/H4M4CHi-ttr/x-link-card-picker/issues
// @match           https://x.com/*
// @run-at          document-idle
// @grant           none
// @sandbox         raw
// @noframes
// ==/UserScript==

`;
const source = readFileSync(new URL('./link-card-picker.mjs', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const entry = 'export function createLinkCardPicker';
if (!source.includes(entry)) throw new Error('Missing picker factory');
const output = metadata + "(() => {\n  'use strict';\n\n" +
  source.replace(entry, 'function createLinkCardPicker') +
  "\ncreateLinkCardPicker({ provider: 'userscript' }).enable();\n})();\n";
writeFileSync(new URL('./x-link-card-picker.user.js', import.meta.url), output);
