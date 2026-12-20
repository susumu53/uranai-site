// Fetches official JPX TSE listed stocks (data_j.xlsx) and generates compact JSON for GitHub Pages.
// Source: Japan Exchange Group (https://www.jpx.co.jp/markets/statistics-equities/misc/01.html)
// Zero external dependencies (uses Node.js built-in zlib).
// Run: npm run gen:stocks
import { inflateRawSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../public/data/jpx-stocks.json');
const JPX_XLSX_URL =
  'https://www.jpx.co.jp/markets/statistics-equities/misc/tvdivq0000001vg2-att/data_j.xlsx';

function unzipXmlEntries(buf) {
  const entries = {};
  let i = 0;
  // Walk Central Directory first for reliable sizes (handles data-descriptor flag)
  let eocdOffset = -1;
  for (let p = buf.length - 22; p >= Math.max(0, buf.length - 65557); p--) {
    if (buf.readUInt32LE(p) === 0x06054b50) {
      eocdOffset = p;
      break;
    }
  }
  if (eocdOffset !== -1) {
    const cdCount = buf.readUInt16LE(eocdOffset + 10);
    let cdPos = buf.readUInt32LE(eocdOffset + 16);
    for (let k = 0; k < cdCount; k++) {
      if (buf.readUInt32LE(cdPos) !== 0x02014b50) break;
      const method = buf.readUInt16LE(cdPos + 10);
      const compSize = buf.readUInt32LE(cdPos + 20);
      const nameLen = buf.readUInt16LE(cdPos + 28);
      const extraLen = buf.readUInt16LE(cdPos + 30);
      const commentLen = buf.readUInt16LE(cdPos + 32);
      const localOffset = buf.readUInt32LE(cdPos + 42);
      const name = buf.subarray(cdPos + 46, cdPos + 46 + nameLen).toString('utf8');
      if (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml') {
        const lhNameLen = buf.readUInt16LE(localOffset + 26);
        const lhExtraLen = buf.readUInt16LE(localOffset + 28);
        const dataStart = localOffset + 30 + lhNameLen + lhExtraLen;
        const raw = buf.subarray(dataStart, dataStart + compSize);
        entries[name] = method === 8 ? inflateRawSync(raw).toString('utf8') : raw.toString('utf8');
      }
      cdPos += 46 + nameLen + extraLen + commentLen;
    }
  } else {
    // Fallback local-header scan
    while (i < buf.length - 30) {
      if (buf.readUInt32LE(i) === 0x04034b50) {
        const method = buf.readUInt16LE(i + 8);
        const compSize = buf.readUInt32LE(i + 18);
        const nameLen = buf.readUInt16LE(i + 26);
        const extraLen = buf.readUInt16LE(i + 28);
        const name = buf.subarray(i + 30, i + 30 + nameLen).toString('utf8');
        const start = i + 30 + nameLen + extraLen;
        if (compSize > 0 && (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml')) {
          const data = buf.subarray(start, start + compSize);
          entries[name] = method === 8 ? inflateRawSync(data).toString('utf8') : data.toString('utf8');
        }
        i = start + compSize;
      } else {
        i++;
      }
    }
  }
  return entries;
}

function unescapeXml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

const MARKET_MAP = {
  'プライム（内国株式）': 'プライム',
  'スタンダード（内国株式）': 'スタンダード',
  'グロース（内国株式）': 'グロース',
};

const markets = ['プライム', 'スタンダード', 'グロース'];

async function main() {
  console.log(`Fetching ${JPX_XLSX_URL} ...`);
  const res = await fetch(JPX_XLSX_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch JPX data_j.xlsx: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const entries = unzipXmlEntries(buf);

  const ssXml = entries['xl/sharedStrings.xml'];
  const sheetXml = entries['xl/worksheets/sheet1.xml'];
  if (!ssXml || !sheetXml) {
    throw new Error('Could not locate sharedStrings.xml or sheet1.xml inside data_j.xlsx');
  }

  const sharedStrings = [...ssXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    unescapeXml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(''))
  );

  const sectors = [];
  const sectorIdxMap = new Map();
  const sizes = [];
  const sizeIdxMap = new Map();
  const getIdx = (arr, map, value) => {
    if (!map.has(value)) {
      map.set(value, arr.length);
      arr.push(value);
    }
    return map.get(value);
  };

  let asOf = '';
  const rows = [];
  const seenCodes = new Set();

  for (const rm of sheetXml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = {};
    for (const cm of rm[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*)>([\s\S]*?)<\/c>/g)) {
      const col = cm[1];
      const attrs = cm[2];
      const body = cm[3];
      const vm = body.match(/<v>([\s\S]*?)<\/v>/);
      const val = vm ? vm[1] : '';
      cells[col] = attrs.includes('t="s"') ? sharedStrings[Number(val)] ?? '' : unescapeXml(val);
    }

    const market = MARKET_MAP[cells.D];
    if (!market) continue;

    const code = String(cells.B ?? '').trim();
    const name = String(cells.C ?? '').trim();
    const sector = String(cells.F ?? '').trim();
    const sizeRaw = String(cells.J ?? '').trim();
    const size = sizeRaw && sizeRaw !== '-' ? sizeRaw : '';

    if (!code || !name || !sector || seenCodes.has(code)) continue;
    seenCodes.add(code);

    if (!asOf && /^\d{8}$/.test(cells.A ?? '')) {
      const d = cells.A;
      asOf = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
    }

    rows.push([
      code,
      name,
      markets.indexOf(market),
      getIdx(sectors, sectorIdxMap, sector),
      getIdx(sizes, sizeIdxMap, size),
    ]);
  }

  const payload = {
    source: 'JPX 東証上場銘柄一覧 (https://www.jpx.co.jp/markets/statistics-equities/misc/01.html)',
    asOf,
    count: rows.length,
    markets,
    sectors,
    sizes,
    rows,
  };

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(payload), 'utf8');
  console.log(
    `Generated ${OUT_PATH}: ${rows.length} TSE domestic stocks (asOf=${asOf}, sectors=${sectors.length}, sizes=${sizes.length})`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
