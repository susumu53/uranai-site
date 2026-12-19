import kanjiData from '../../data/kanjiStrokes.json';
import { KYUJITAI_STROKES } from '../../data/kyujitaiStrokes';
import {
  HIRAGANA_STROKES,
  KATAKANA_STROKES,
  ALNUM_STROKES,
  SYMBOL_STROKES,
} from '../../data/charStrokes';

export type KanjiMode = 'shinjitai' | 'kyujitai';

export type CharSource =
  | 'kanji'
  | 'kyujitai'
  | 'kana'
  | 'alnum'
  | 'symbol'
  | 'space'
  | 'override'
  | 'unknown';

export type CharCategory =
  | 'kanji'
  | 'hiragana'
  | 'katakana'
  | 'alnum'
  | 'symbol'
  | 'space'
  | 'unknown';

export interface AnalyzedChar {
  index: number;
  char: string;
  strokes: number;
  baseStrokes: number;
  source: CharSource;
  category: CharCategory;
  isUnknown: boolean;
  isOverridden: boolean;
  hasKyujitaiDiff: boolean;
}

export interface AnalyzeOptions {
  mode: KanjiMode;
  includeSymbols?: boolean;
  overrides?: Readonly<Record<number, number>>;
}

// Build fast lookup Map once at module load
const KANJI_STROKE_MAP = new Map<string, number>();
for (const [strokeStr, chars] of Object.entries(kanjiData.byStrokes)) {
  const count = Number(strokeStr);
  for (const ch of chars) {
    KANJI_STROKE_MAP.set(ch, count);
  }
}

// Normalize fullwidth ASCII letters/digits to halfwidth
function normalizeAlnum(ch: string): string {
  const code = ch.codePointAt(0);
  if (code !== undefined && code >= 0xff01 && code <= 0xff5e) {
    return String.fromCodePoint(code - 0xfee0);
  }
  return ch;
}

export function lookupBaseStroke(
  ch: string,
  mode: KanjiMode,
  includeSymbols: boolean
): {
  strokes: number;
  source: CharSource;
  category: CharCategory;
  isUnknown: boolean;
  hasKyujitaiDiff: boolean;
} {
  if (ch === ' ' || ch === '　' || ch === '\t' || ch === '\n') {
    return {
      strokes: 0,
      source: 'space',
      category: 'space',
      isUnknown: false,
      hasKyujitaiDiff: false,
    };
  }

  // Hiragana
  if (ch in HIRAGANA_STROKES) {
    return {
      strokes: HIRAGANA_STROKES[ch],
      source: 'kana',
      category: 'hiragana',
      isUnknown: false,
      hasKyujitaiDiff: false,
    };
  }

  // Katakana
  if (ch in KATAKANA_STROKES) {
    return {
      strokes: KATAKANA_STROKES[ch],
      source: 'kana',
      category: 'katakana',
      isUnknown: false,
      hasKyujitaiDiff: false,
    };
  }

  // ASCII alphanumeric (including fullwidth forms)
  const norm = normalizeAlnum(ch);
  if (norm in ALNUM_STROKES) {
    return {
      strokes: ALNUM_STROKES[norm],
      source: 'alnum',
      category: 'alnum',
      isUnknown: false,
      hasKyujitaiDiff: false,
    };
  }

  // Kanji (with kyujitai override check)
  const shin = KANJI_STROKE_MAP.get(ch);
  const kyu = KYUJITAI_STROKES[ch];
  const hasKyujitaiDiff = shin !== undefined && kyu !== undefined && shin !== kyu;

  if (mode === 'kyujitai' && kyu !== undefined) {
    return {
      strokes: kyu,
      source: hasKyujitaiDiff || shin === undefined ? 'kyujitai' : 'kanji',
      category: 'kanji',
      isUnknown: false,
      hasKyujitaiDiff,
    };
  }

  if (shin !== undefined) {
    return {
      strokes: shin,
      source: 'kanji',
      category: 'kanji',
      isUnknown: false,
      hasKyujitaiDiff,
    };
  }

  // SNS Symbols
  if (ch in SYMBOL_STROKES || norm in SYMBOL_STROKES) {
    const symStroke = SYMBOL_STROKES[ch] ?? SYMBOL_STROKES[norm];
    return {
      strokes: includeSymbols ? symStroke : 0,
      source: 'symbol',
      category: 'symbol',
      isUnknown: false,
      hasKyujitaiDiff: false,
    };
  }

  // Iteration mark 々 (same as previous kanji handled in caller when possible)
  if (ch === '々') {
    return {
      strokes: 3,
      source: 'kanji',
      category: 'kanji',
      isUnknown: false,
      hasKyujitaiDiff: false,
    };
  }

  // Unknown character (e.g. rare variant, surrogate emoji, exotic symbol)
  return {
    strokes: 0,
    source: 'unknown',
    category: 'unknown',
    isUnknown: true,
    hasKyujitaiDiff: false,
  };
}

export function analyzeCharacters(
  text: string,
  options: AnalyzeOptions
): AnalyzedChar[] {
  const { mode, includeSymbols = false, overrides = {} } = options;
  const chars = Array.from(text);
  const result: AnalyzedChar[] = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    let info = lookupBaseStroke(ch, mode, includeSymbols);

    // 々 copies the previous character's base stroke count when preceded by a kanji
    if (ch === '々' && i > 0 && result[i - 1].category === 'kanji' && !result[i - 1].isUnknown) {
      info = {
        ...info,
        strokes: result[i - 1].baseStrokes,
      };
    }

    const overrideVal = overrides[i];
    const hasOverride =
      typeof overrideVal === 'number' && Number.isFinite(overrideVal) && overrideVal >= 0;

    result.push({
      index: i,
      char: ch,
      strokes: hasOverride ? Math.floor(overrideVal) : info.strokes,
      baseStrokes: info.strokes,
      source: hasOverride ? 'override' : info.source,
      category: info.category,
      isUnknown: hasOverride ? false : info.isUnknown,
      isOverridden: hasOverride,
      hasKyujitaiDiff: info.hasKyujitaiDiff,
    });
  }

  return result;
}
