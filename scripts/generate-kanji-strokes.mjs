// Generates compact kanji stroke count dictionary from @johnmorrisdotca/bushu (KANJIDIC2 / EDRDG, CC BY-SA 4.0).
// Run: npm run gen:kanji
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KANJI_STROKES } from '@johnmorrisdotca/bushu/strokes';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../src/data/kanjiStrokes.json');

const byStrokes = {};
for (const [count, chars] of Object.entries(KANJI_STROKES.byStrokes)) {
  byStrokes[count] = chars;
}

// Common Japanese name variants / old-form characters outside strict JIS X 0208
const supplemental = {
  '髙': 11,
  '﨑': 12,
  '邊': 19,
  '邉': 19,
  '凜': 15,
  '堯': 12,
  '遙': 12,
  '栁': 9,
  '濵': 18,
  '齋': 17,
  '齊': 14,
  '德': 15,
  '惠': 12,
  '廣': 15,
  '澤': 17,
  '櫻': 21,
  '國': 11,
  '實': 14,
  '壽': 14,
  '靜': 16,
  '鐵': 21,
  '傳': 13,
  '豐': 18,
  '寶': 20,
  '萬': 15,
  '滿': 15,
  '彌': 17,
  '龍': 16,
  '靈': 24,
  '禮': 18,
  '戀': 23,
  '榮': 14,
  '繪': 19,
  '應': 17,
  '樂': 15,
  '氣': 10,
  '黑': 12,
  '數': 15,
  '學': 16,
  '眞': 10,
  '亞': 8,
  '圓': 13,
  '會': 13,
  '觀': 25,
  '關': 19,
  '藝': 21,
  '權': 22,
  '縣': 16,
  '嚴': 20,
  '體': 23,
  '點': 17,
  '嶋': 14,
  '嶌': 14,
  '祐': 10,
  '琢': 11,
  '晴': 12,
  '緒': 14,
};

// Build lookup set to avoid duplicate insertion
const existing = new Set();
for (const chars of Object.values(byStrokes)) {
  for (const ch of chars) {
    existing.add(ch);
  }
}

let added = 0;
for (const [ch, count] of Object.entries(supplemental)) {
  if (!existing.has(ch)) {
    const key = String(count);
    byStrokes[key] = (byStrokes[key] ?? '') + ch;
    existing.add(ch);
    added++;
  }
}

const payload = {
  _license:
    'Derived from KANJIDIC2 (Electronic Dictionary Research and Development Group, EDRDG), CC BY-SA 4.0: https://www.edrdg.org/edrdg/licence.html',
  _source: KANJI_STROKES.source,
  byStrokes,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(payload), 'utf8');
console.log(
  `Generated ${outPath}: ${existing.size} kanji total (${added} supplemental name variants added).`
);
