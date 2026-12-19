import {
  SNS_PREFIXES,
  SNS_SUFFIXES,
  ARRANGE_MODIFIERS,
  type SnsGenre,
  type SnsVibe,
  type SnsGoal,
} from '../../data/snsVocab';
import { getKaku81, type LuckRank } from '../../data/kaku81';
import type { Element } from '../shichu/constants';
import type { KanjiMode } from '../seimei/strokes';
import { analyzeSnsName } from './analyzer';

export interface SnsArrangementSuggestion {
  name: string;
  totalStrokes: number;
  rank: LuckRank;
  title: string;
  element: Element;
  reason: string;
  patternLabel: string;
}

export interface SnsGenerateCriteria {
  genre: SnsGenre;
  vibe: SnsVibe;
  goal: SnsGoal;
  targetElement?: Element | null;
  mode: KanjiMode;
  includeSymbols: boolean;
  seed?: number;
  count?: number;
}

export interface SnsNameCandidate {
  name: string;
  reading: string;
  totalStrokes: number;
  rank: LuckRank;
  title: string;
  element: Element;
  matchesTargetElement: boolean;
  reason: string;
}

function hiraToKata(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

function kataToHira(str: string): string {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

// よく使うベース名のひらがな⇔漢字候補（表記ゆれアレンジ用）
const SCRIPT_EQUIVALENTS: Readonly<Record<string, readonly string[]>> = {
  さくら: ['桜', '咲良', 'サクラ'],
  つき: ['月', 'ツキ'],
  ほし: ['星', 'ホシ'],
  そら: ['空', '宙', 'Sora'],
  あおい: ['葵', '蒼', 'Aoi'],
  はる: ['陽', '春', 'Haru'],
  なつ: ['夏', '菜月'],
  あき: ['秋', '晶'],
  ふゆ: ['冬', 'ユキ'],
  くろ: ['黒', 'クロ', 'Kuro'],
  しろ: ['白', 'シロ', 'Shiro'],
  ねこ: ['猫', 'ネコ'],
  ゆめ: ['夢', 'ユメ'],
  ひかり: ['光', 'ヒカリ'],
  かぜ: ['風', 'カゼ'],
  うみ: ['海', 'ウミ'],
  もり: ['森', 'モリ'],
  はな: ['花', '華', 'ハナ'],
  みどり: ['翠', '緑', 'ミドリ'],
  あかり: ['灯', '明', 'アカリ'],
  なぎ: ['凪', 'ナギ', 'Nagi'],
  りん: ['凛', '鈴', 'Rin'],
  るな: ['ルナ', '月', 'Lune'],
};

export function suggestArrangements(
  rawBase: string,
  options: {
    mode: KanjiMode;
    includeSymbols: boolean;
    targetElement?: Element | null;
    maxCount?: number;
  }
): SnsArrangementSuggestion[] {
  const base = rawBase.trim();
  if (!base) return [];
  const maxCount = options.maxCount ?? 10;

  const variants = new Set<string>([base]);
  const kata = hiraToKata(base);
  const hira = kataToHira(base);
  if (kata !== base) variants.add(kata);
  if (hira !== base) variants.add(hira);

  const lower = base.toLowerCase();
  if (lower !== base) variants.add(lower);
  const titled = base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
  if (/^[A-Za-z]/.test(base) && titled !== base) variants.add(titled);

  for (const alt of SCRIPT_EQUIVALENTS[hira] ?? []) {
    variants.add(alt);
  }

  const seen = new Set<string>();
  const greatPool: SnsArrangementSuggestion[] = [];
  const goodPool: SnsArrangementSuggestion[] = [];

  const evaluate = (candidate: string, patternLabel: string, reasonBase: string) => {
    const trimmed = candidate.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);

    const analysis = analyzeSnsName(trimmed, {
      mode: options.mode,
      includeSymbols: options.includeSymbols,
    });
    if (analysis.hasUnknownChars || analysis.totalStrokes <= 0) return;

    const kaku = getKaku81(analysis.totalStrokes);
    if (kaku.rank !== '大吉' && kaku.rank !== '中吉') return;

    const targetHit =
      options.targetElement && analysis.primaryElement === options.targetElement;

    const entry: SnsArrangementSuggestion = {
      name: trimmed,
      totalStrokes: analysis.totalStrokes,
      rank: kaku.rank,
      title: kaku.title,
      element: analysis.primaryElement,
      patternLabel,
      reason: `${reasonBase}／${analysis.totalStrokes}画（${kaku.rank}・${kaku.title}）${
        targetHit ? `・不足五行「${options.targetElement}」一致` : ''
      }`,
    };

    if (kaku.rank === '大吉') {
      greatPool.push(entry);
    } else {
      goodPool.push(entry);
    }
  };

  // 1. 表記変換単体
  for (const v of variants) {
    if (v !== base) {
      evaluate(v, '表記アレンジ', `「${base}」の表記を変えて吉数へ調整`);
    }
  }

  // 2. 接尾・接頭・区切り・装飾アレンジ
  for (const v of variants) {
    for (const mod of ARRANGE_MODIFIERS) {
      if (mod.type === 'suffix') {
        evaluate(`${v}${mod.text}`, `語尾に「${mod.text}」`, `${mod.label}を添えて調和`);
        // 記号ありモードかつ短めの文字は区切り付きも試す
        if (/^[A-Za-z]/.test(mod.text) && !/^[A-Za-z]/.test(v)) {
          evaluate(`${v} ${mod.text}`, `「${mod.text}」を添える`, `${mod.label}で印象を整える`);
        }
      } else if (mod.type === 'prefix') {
        evaluate(`${mod.text}${v}`, `頭に「${mod.text}」`, `${mod.label}`);
      } else if (mod.type === 'delim' && options.includeSymbols) {
        if (Array.from(v).length >= 2) {
          const arr = Array.from(v);
          const mid = Math.ceil(arr.length / 2);
          evaluate(
            `${arr.slice(0, mid).join('')}${mod.text}${arr.slice(mid).join('')}`,
            `「${mod.text}」で区切る`,
            `${mod.label}で画数を整える`
          );
        }
      } else if (mod.type === 'wrap' && options.includeSymbols) {
        evaluate(`${v}${mod.text}`, `末尾に「${mod.text}」`, `${mod.label}`);
      }
    }
  }

  // 不足五行一致を優先してソート
  const sorter = (a: SnsArrangementSuggestion, b: SnsArrangementSuggestion) => {
    const aHit = options.targetElement && a.element === options.targetElement ? 1 : 0;
    const bHit = options.targetElement && b.element === options.targetElement ? 1 : 0;
    if (aHit !== bHit) return bHit - aHit;
    return a.name.length - b.name.length;
  };

  greatPool.sort(sorter);
  goodPool.sort(sorter);

  return [...greatPool, ...goodPool].slice(0, maxCount);
}

// 決定論的疑似乱数（再生成ボタンで seed を変えて別の組み合わせを表示）
function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed * 1103515245 + 12345) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const GOAL_PREFERRED_NUMS: Readonly<Record<SnsGoal, ReadonlySet<number>>> = {
  popular: new Set([3, 13, 21, 23, 31, 32, 33, 39, 45]),
  revenue: new Set([15, 16, 21, 23, 24, 29, 31, 39, 41, 47, 52]),
  creative: new Set([1, 3, 11, 13, 23, 31, 35, 41, 47, 52, 68]),
  stability: new Set([5, 6, 11, 15, 16, 31, 35, 37, 41, 45, 48, 63, 65]),
};

export function generateSnsNames(criteria: SnsGenerateCriteria): SnsNameCandidate[] {
  const {
    genre,
    vibe,
    goal,
    targetElement = null,
    mode,
    includeSymbols,
    seed = 1,
    count = 8,
  } = criteria;

  const preferredNums = GOAL_PREFERRED_NUMS[goal];

  // 条件に合うパーツを優先順位付きで抽出（不足時は全語彙から補完して必ず大吉候補を返す）
  const scorePrefix = (p: (typeof SNS_PREFIXES)[number]) => {
    let s = 0;
    if (p.genres.includes(genre)) s += 3;
    if (p.vibes.includes(vibe)) s += 4;
    if (targetElement && p.element === targetElement) s += 5;
    return s;
  };
  const scoreSuffix = (p: (typeof SNS_SUFFIXES)[number]) => {
    let s = 0;
    if (p.genres.includes(genre)) s += 3;
    if (p.vibes.includes(vibe)) s += 4;
    if (targetElement && p.element === targetElement) s += 3;
    return s;
  };

  const prefixes = [...SNS_PREFIXES].sort((a, b) => scorePrefix(b) - scorePrefix(a));
  const suffixes = [...SNS_SUFFIXES].sort((a, b) => scoreSuffix(b) - scoreSuffix(a));

  const topPrefixes = seededShuffle(prefixes.slice(0, 24), seed);
  const topSuffixes = seededShuffle(suffixes.slice(0, 24), seed + 7);
  const allPrefixes = [...topPrefixes, ...seededShuffle(prefixes.slice(24), seed + 13)];
  const allSuffixes = [...topSuffixes, ...seededShuffle(suffixes.slice(24), seed + 19)];

  const seen = new Set<string>();
  const scored: Array<{ priority: number; candidate: SnsNameCandidate }> = [];

  const tryCandidate = (
    name: string,
    reading: string,
    meaningText: string,
    prefixScore: number,
    suffixScore: number,
    vocabElement: Element
  ) => {
    if (seen.has(name)) return;
    seen.add(name);

    const analysis = analyzeSnsName(name, { mode, includeSymbols });
    if (analysis.hasUnknownChars || analysis.totalStrokes <= 0) return;

    const kaku = getKaku81(analysis.totalStrokes);
    // ゼロからの命名では必ず「大吉」のみ採用
    if (kaku.rank !== '大吉') return;

    const matchesTargetElement = Boolean(
      targetElement && (analysis.primaryElement === targetElement || vocabElement === targetElement)
    );
    const goalBonus = preferredNums.has(kaku.number) ? 6 : 0;
    const elemBonus = targetElement && analysis.primaryElement === targetElement ? 10 : matchesTargetElement ? 5 : 0;

    scored.push({
      priority: prefixScore + suffixScore + goalBonus + elemBonus,
      candidate: {
        name,
        reading,
        totalStrokes: analysis.totalStrokes,
        rank: kaku.rank,
        title: kaku.title,
        element: analysis.primaryElement,
        matchesTargetElement,
        reason: `${meaningText}。総画${analysis.totalStrokes}画（大吉・${kaku.title}）で${
          matchesTargetElement && targetElement
            ? `不足五行「${targetElement}」も整う`
            : `「${analysis.primaryElement}」の気が宿る`
        }良名です。`,
      },
    });
  };

  // まずは相性の良い組み合わせを探索
  for (let i = 0; i < Math.min(28, allPrefixes.length); i++) {
    const p = allPrefixes[i];
    const pIsLatin = /^[A-Za-z]+$/.test(p.text);
    for (let j = 0; j < Math.min(28, allSuffixes.length); j++) {
      const sf = allSuffixes[j];
      const sIsLatin = /^[A-Za-z]+$/.test(sf.text);

      // 不自然な文字種結合（英字＋和風漢字1文字など）を避ける
      if (pIsLatin && !sIsLatin && !['ログ', 'ラボ', 'ノート', 'アトリエ', 'ちゃんねる'].includes(sf.text)) {
        continue;
      }

      const sep = pIsLatin && sIsLatin ? ' ' : pIsLatin ? ' ' : '';
      const name = `${p.text}${sep}${sf.text}`;
      tryCandidate(
        name,
        `${p.reading}${sf.reading}`,
        `「${p.meaning}」×「${sf.meaning}」`,
        scorePrefix(p),
        scoreSuffix(sf),
        p.element
      );
      if (scored.length >= count * 6) break;
    }
    if (scored.length >= count * 6) break;
  }

  // 万一候補が少ない場合は単名でも大吉を採用
  if (scored.length < count) {
    for (const p of allPrefixes) {
      tryCandidate(p.text, p.reading, `「${p.meaning}」`, scorePrefix(p), 2, p.element);
      if (scored.length >= count * 2) break;
    }
  }

  scored.sort((a, b) => b.priority - a.priority);

  // 同じ頭パーツばかりにならないよう多様性を確保
  const finalResults: SnsNameCandidate[] = [];
  const usedPrefix = new Map<string, number>();

  for (const item of scored) {
    const head = item.candidate.name.slice(0, 2);
    const prevCount = usedPrefix.get(head) ?? 0;
    if (prevCount >= 1 && finalResults.length < count) continue;
    finalResults.push(item.candidate);
    usedPrefix.set(head, prevCount + 1);
    if (finalResults.length >= count) break;
  }

  if (finalResults.length < count) {
    for (const item of scored) {
      if (!finalResults.some((c) => c.name === item.candidate.name)) {
        finalResults.push(item.candidate);
        if (finalResults.length >= count) break;
      }
    }
  }

  return finalResults;
}
