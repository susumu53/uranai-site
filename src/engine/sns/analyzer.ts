import { SNS_DELIMITERS } from '../../data/charStrokes';
import { getKaku81, type Kaku81Entry, type LuckRank } from '../../data/kaku81';
import { ELEMENT_INFO, generates, type Element } from '../shichu/constants';
import type { ShichuResult } from '../shichu/calculator';
import { strokesToElement } from '../seimei/calculator';
import {
  analyzeCharacters,
  type AnalyzedChar,
  type KanjiMode,
} from '../seimei/strokes';

export interface SnsAnalyzeOptions {
  mode: KanjiMode;
  includeSymbols: boolean;
  overrides?: Readonly<Record<number, number>>;
}

export interface SnsMetrics {
  buzz: number; // 発信・拡散運
  fans: number; // ファン・人縁運
  business: number; // 収益・活動運
  stability: number; // 炎上回避・安定運
}

export interface SnsDelimitedGrids {
  partA: string;
  partB: string;
  impression: { label: string; strokes: number; kaku: Kaku81Entry };
  interpersonal: { label: string; strokes: number; kaku: Kaku81Entry };
  talent: { label: string; strokes: number; kaku: Kaku81Entry };
  environment: { label: string; strokes: number; kaku: Kaku81Entry };
  total: { label: string; strokes: number; kaku: Kaku81Entry };
}

export interface SnsShichuSynergy {
  matchedWeakElement: boolean;
  supportsWeakElement: boolean;
  targetElement: Element;
  nameElement: Element;
  badge: string;
  message: string;
}

export interface SnsAnalysisResult {
  name: string;
  mode: 'single' | 'delimited';
  chars: AnalyzedChar[];
  hasUnknownChars: boolean;
  totalStrokes: number;
  totalKaku: Kaku81Entry;
  headKaku: Kaku81Entry;
  tailKaku: Kaku81Entry;
  delimitedGrids: SnsDelimitedGrids | null;
  primaryElement: Element;
  snsMetrics: SnsMetrics;
  overallScore: number;
  overallRank: LuckRank;
  shichuSynergy: SnsShichuSynergy | null;
  summary: string;
}

// SNS特化の画数ボーナスセット
const BUZZ_NUMS = new Set([1, 3, 13, 21, 23, 29, 32, 33, 39, 52, 68]);
const FAN_NUMS = new Set([3, 5, 6, 11, 13, 15, 16, 24, 31, 32, 35, 45, 47, 63, 67]);
const BIZ_NUMS = new Set([1, 8, 15, 16, 18, 21, 23, 24, 29, 31, 33, 37, 39, 41, 45, 48, 52, 65, 67, 68]);
const STABLE_NUMS = new Set([5, 6, 8, 11, 15, 16, 25, 31, 35, 37, 38, 41, 45, 47, 48, 58, 61, 63, 65, 73, 75, 81]);
const FLAME_RISK_NUMS = new Set([4, 9, 10, 14, 19, 20, 26, 27, 28, 34, 44, 54, 64, 66, 69, 76, 79]);

function clamp(n: number): number {
  return Math.max(15, Math.min(99, Math.round(n)));
}

function splitDelimited(name: string): { partA: string; partB: string; splitIdx: number } | null {
  const chars = Array.from(name);
  const firstDelim = chars.findIndex((c, i) => i > 0 && i < chars.length - 1 && SNS_DELIMITERS.has(c));
  if (firstDelim === -1) return null;

  const partA = chars.slice(0, firstDelim).join('').trim();
  const partB = chars.slice(firstDelim + 1).join('').trim();
  if (!partA || !partB) return null;
  return { partA, partB, splitIdx: firstDelim };
}

export function analyzeSnsName(
  rawName: string,
  options: SnsAnalyzeOptions,
  shichu?: ShichuResult | null
): SnsAnalysisResult {
  const name = rawName.trim();
  const chars = analyzeCharacters(name, {
    mode: options.mode,
    includeSymbols: options.includeSymbols,
    overrides: options.overrides,
  });

  const hasUnknownChars = chars.some((c) => c.isUnknown);
  const totalStrokes = chars.reduce((sum, c) => sum + c.strokes, 0);
  const totalKaku = getKaku81(totalStrokes || 1);

  const nonZeroChars = chars.filter((c) => c.strokes > 0);
  const headStroke = nonZeroChars.length > 0 ? nonZeroChars[0].strokes : 1;
  const tailStroke = nonZeroChars.length > 0 ? nonZeroChars[nonZeroChars.length - 1].strokes : 1;
  const headKaku = getKaku81(headStroke);
  const tailKaku = getKaku81(tailStroke);

  // 区切り名の場合、二部構成の五格相当を算出
  let delimitedGrids: SnsDelimitedGrids | null = null;
  const split = splitDelimited(name);
  if (split) {
    const partAChars = chars.slice(0, split.splitIdx);
    const partBChars = chars.slice(split.splitIdx + 1);
    const aSum = partAChars.reduce((s, c) => s + c.strokes, 0);
    const bSum = partBChars.reduce((s, c) => s + c.strokes, 0);
    const aLast = [...partAChars].reverse().find((c) => c.strokes > 0)?.strokes ?? 0;
    const bFirst = partBChars.find((c) => c.strokes > 0)?.strokes ?? 0;
    const jin = aLast + bFirst || totalStrokes;
    const gai = Math.max(2, totalStrokes - jin + (partAChars.length === 1 ? 1 : 0));

    delimitedGrids = {
      partA: split.partA,
      partB: split.partB,
      impression: { label: '印象運（前半）', strokes: aSum, kaku: getKaku81(aSum || 1) },
      interpersonal: { label: '対人運（接点）', strokes: jin, kaku: getKaku81(jin || 1) },
      talent: { label: '才能運（後半）', strokes: bSum, kaku: getKaku81(bSum || 1) },
      environment: { label: '環境運（広がり）', strokes: gai, kaku: getKaku81(gai || 1) },
      total: { label: '総運（アカウント運）', strokes: totalStrokes, kaku: totalKaku },
    };
  }

  const n = totalKaku.number;
  const base = totalKaku.score;

  const buzz = clamp(base * 0.72 + (BUZZ_NUMS.has(n) ? 26 : 6) + (delimitedGrids ? delimitedGrids.interpersonal.kaku.score * 0.08 : headKaku.score * 0.08));
  const fans = clamp(base * 0.72 + (FAN_NUMS.has(n) ? 25 : 8) + (delimitedGrids ? delimitedGrids.environment.kaku.score * 0.08 : tailKaku.score * 0.08));
  const business = clamp(base * 0.74 + (BIZ_NUMS.has(n) ? 24 : 5) + (totalStrokes >= 13 && totalStrokes <= 39 ? 5 : 0));
  const stability = clamp(
    base * 0.72 +
      (STABLE_NUMS.has(n) ? 26 : 10) -
      (FLAME_RISK_NUMS.has(n) ? 18 : 0)
  );

  const primaryElement = strokesToElement(totalStrokes || 1);

  let shichuSynergy: SnsShichuSynergy | null = null;
  if (shichu) {
    const target = shichu.primaryWeakElement;
    const matched = primaryElement === target;
    const supports = generates(primaryElement, target);
    const targetInfo = ELEMENT_INFO[target];

    shichuSynergy = {
      matchedWeakElement: matched,
      supportsWeakElement: supports,
      targetElement: target,
      nameElement: primaryElement,
      badge: matched
        ? `不足五行「${target}」を直接補完◎`
        : supports
        ? `不足五行「${target}」を相生支援○`
        : `主五行「${primaryElement}」`,
      message: matched
        ? `四柱推命で補いたい「${target}（${targetInfo.keywords}）」の気とピタリ一致。活動名を使うほどに先天運のバランスが美しく整います。`
        : supports
        ? `このSNS名の気「${primaryElement}」は、あなたの不足五行「${target}」を生み出す相生の関係。穏やかに運気を後押ししてくれます。`
        : `このSNS名は「${primaryElement}」の気を帯びています。もし四柱推命のバランスも強く補いたい場合は、「${target}」の画数（一の位が${target === '木' ? '1・2' : target === '火' ? '3・4' : target === '土' ? '5・6' : target === '金' ? '7・8' : '9・0'}）や文字を採り入れるのもおすすめです。`,
    };
  }

  const overallScore = clamp(
    totalKaku.score * 0.6 +
      ((buzz + fans + business + stability) / 4) * 0.4 +
      (shichuSynergy?.matchedWeakElement ? 4 : shichuSynergy?.supportsWeakElement ? 2 : 0)
  );

  const overallRank: LuckRank =
    overallScore >= 86
      ? '大吉'
      : overallScore >= 76
      ? '中吉'
      : overallScore >= 66
      ? '吉'
      : overallScore >= 52
      ? '半吉'
      : overallScore >= 34
      ? '凶'
      : '大凶';

  const summary = `「${name || '（未入力）'}」の総画は ${totalStrokes}画（${totalKaku.rank}・${totalKaku.title}）、主な五行は「${primaryElement}」です。${totalKaku.snsAdvice}`;

  return {
    name,
    mode: delimitedGrids ? 'delimited' : 'single',
    chars,
    hasUnknownChars,
    totalStrokes,
    totalKaku,
    headKaku,
    tailKaku,
    delimitedGrids,
    primaryElement,
    snsMetrics: { buzz, fans, business, stability },
    overallScore,
    overallRank,
    shichuSynergy,
    summary,
  };
}
