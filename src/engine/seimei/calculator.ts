import { getKaku81, type Kaku81Entry, type LuckRank } from '../../data/kaku81';
import {
  ELEMENT_INFO,
  generates,
  controls,
  type Element,
} from '../shichu/constants';
import {
  analyzeCharacters,
  type AnalyzedChar,
  type KanjiMode,
} from './strokes';

export interface SeimeiInput {
  surname: string;
  givenName: string;
  mode: KanjiMode;
  surnameOverrides?: Readonly<Record<number, number>>;
  givenOverrides?: Readonly<Record<number, number>>;
}

export interface GridResult {
  key: 'tenkaku' | 'jinkaku' | 'chikaku' | 'gaikaku' | 'soukaku';
  label: string;
  meaning: string;
  strokes: number;
  reisuApplied: boolean;
  kaku: Kaku81Entry;
}

export interface SansaiResult {
  tenElement: Element;
  jinElement: Element;
  chiElement: Element;
  label: string;
  harmony: '大吉' | '吉' | '半吉' | '注意';
  description: string;
}

export interface SeimeiResult {
  surname: string;
  givenName: string;
  mode: KanjiMode;
  surnameChars: AnalyzedChar[];
  givenChars: AnalyzedChar[];
  hasUnknownChars: boolean;
  fiveGrids: {
    tenkaku: GridResult;
    jinkaku: GridResult;
    chikaku: GridResult;
    gaikaku: GridResult;
    soukaku: GridResult;
  };
  sansai: SansaiResult;
  overallScore: number;
  overallRank: LuckRank;
  dominantElements: Element[];
  summary: string;
}

// 一の位から五行を導出（1,2=木 / 3,4=火 / 5,6=土 / 7,8=金 / 9,0=水）
export function strokesToElement(strokes: number): Element {
  const digit = Math.abs(Math.floor(strokes)) % 10;
  if (digit === 1 || digit === 2) return '木';
  if (digit === 3 || digit === 4) return '火';
  if (digit === 5 || digit === 6) return '土';
  if (digit === 7 || digit === 8) return '金';
  return '水';
}

function evaluatePair(a: Element, b: Element): number {
  if (a === b) return 1;
  if (generates(a, b) || generates(b, a)) return 2;
  if (controls(a, b) || controls(b, a)) return -1;
  return 0;
}

function evaluateSansai(ten: Element, jin: Element, chi: Element): SansaiResult {
  const upper = evaluatePair(ten, jin);
  const lower = evaluatePair(jin, chi);
  const total = upper + lower;
  const label = `${ten}・${jin}・${chi}`;

  if (total >= 3) {
    return {
      tenElement: ten,
      jinElement: jin,
      chiElement: chi,
      label,
      harmony: '大吉',
      description: `天・人・地（${label}）が美しく生じ合う理想の三才配置です。成功運・基礎運ともに健やかで、周囲の支援と自身の努力が自然に実を結びます。`,
    };
  }
  if (total >= 1) {
    return {
      tenElement: ten,
      jinElement: jin,
      chiElement: chi,
      label,
      harmony: '吉',
      description: `三才配置（${label}）の調和が良好です。多少の課題があっても立て直す力があり、自分の持ち味を活かしながら安定した発展を遂げられます。`,
    };
  }
  if (total >= -1) {
    return {
      tenElement: ten,
      jinElement: jin,
      chiElement: chi,
      label,
      harmony: '半吉',
      description: `三才配置（${label}）には相生と相剋が交錯しています。焦って結果を急ぐより、自分の強みを活かせる環境選びと丁寧な人間関係づくりが鍵となります。`,
    };
  }
  return {
    tenElement: ten,
    jinElement: jin,
    chiElement: chi,
    label,
    harmony: '注意',
    description: `三才配置（${label}）は互いに引き合い衝突しやすい配置です。日頃からラッキーカラーやSNS名などで調和を促す五行（${ELEMENT_INFO[jin].keywords}）を意識すると運勢が整います。`,
  };
}

function scoreToRank(score: number): LuckRank {
  if (score >= 86) return '大吉';
  if (score >= 76) return '中吉';
  if (score >= 66) return '吉';
  if (score >= 52) return '半吉';
  if (score >= 34) return '凶';
  return '大凶';
}

export function calculateSeimei(input: SeimeiInput): SeimeiResult {
  const cleanSurname = input.surname.trim();
  const cleanGiven = input.givenName.trim();

  const surnameChars = analyzeCharacters(cleanSurname, {
    mode: input.mode,
    overrides: input.surnameOverrides,
  });
  const givenChars = analyzeCharacters(cleanGiven, {
    mode: input.mode,
    overrides: input.givenOverrides,
  });

  const nonSpaceSur = surnameChars.filter((c) => c.category !== 'space');
  const nonSpaceGiven = givenChars.filter((c) => c.category !== 'space');

  const surSum = nonSpaceSur.reduce((sum, c) => sum + c.strokes, 0);
  const givenSum = nonSpaceGiven.reduce((sum, c) => sum + c.strokes, 0);

  const surReisu = nonSpaceSur.length === 1;
  const givenReisu = nonSpaceGiven.length === 1;

  const tenStrokes = surSum + (surReisu ? 1 : 0);
  const chiStrokes = givenSum + (givenReisu ? 1 : 0);
  const souStrokes = surSum + givenSum;

  const lastSurStroke = nonSpaceSur.length > 0 ? nonSpaceSur[nonSpaceSur.length - 1].strokes : 0;
  const firstGivenStroke = nonSpaceGiven.length > 0 ? nonSpaceGiven[0].strokes : 0;
  const jinStrokes = lastSurStroke + firstGivenStroke;

  const gaikakuRaw = tenStrokes + chiStrokes - jinStrokes;
  const gaikakuStrokes = Math.max(2, gaikakuRaw);
  const gaikakuReisu = surReisu || givenReisu;

  const makeGrid = (
    key: GridResult['key'],
    label: string,
    meaning: string,
    strokes: number,
    reisuApplied: boolean
  ): GridResult => ({
    key,
    label,
    meaning,
    strokes,
    reisuApplied,
    kaku: getKaku81(strokes),
  });

  const fiveGrids = {
    tenkaku: makeGrid(
      'tenkaku',
      '天格',
      '家系・祖先運（生まれ持った基盤）',
      tenStrokes,
      surReisu
    ),
    jinkaku: makeGrid(
      'jinkaku',
      '人格',
      '性格・才能・中年運（人生の核）',
      jinStrokes,
      false
    ),
    chikaku: makeGrid(
      'chikaku',
      '地格',
      '若年運・基礎運（感性と土台）',
      chiStrokes,
      givenReisu
    ),
    gaikaku: makeGrid(
      'gaikaku',
      '外格',
      '対人運・社会運（環境とご縁）',
      gaikakuStrokes,
      gaikakuReisu
    ),
    soukaku: makeGrid(
      'soukaku',
      '総格',
      '晩年運・一生の総合運',
      souStrokes,
      false
    ),
  };

  const sansai = evaluateSansai(
    strokesToElement(fiveGrids.tenkaku.strokes),
    strokesToElement(fiveGrids.jinkaku.strokes),
    strokesToElement(fiveGrids.chikaku.strokes)
  );

  // 総合スコア（人格・総格を重視した加重平均）
  const weightedScore = Math.round(
    fiveGrids.jinkaku.kaku.score * 0.32 +
      fiveGrids.soukaku.kaku.score * 0.3 +
      fiveGrids.chikaku.kaku.score * 0.16 +
      fiveGrids.gaikaku.kaku.score * 0.12 +
      (sansai.harmony === '大吉' ? 95 : sansai.harmony === '吉' ? 78 : sansai.harmony === '半吉' ? 58 : 35) * 0.1
  );

  const overallRank = scoreToRank(weightedScore);
  const dominantElements = Array.from(
    new Set([
      strokesToElement(fiveGrids.jinkaku.strokes),
      strokesToElement(fiveGrids.soukaku.strokes),
      strokesToElement(fiveGrids.chikaku.strokes),
    ])
  );

  const hasUnknownChars = [...surnameChars, ...givenChars].some((c) => c.isUnknown);
  const reisuNote =
    surReisu || givenReisu
      ? '（一文字の姓または名に伝統規則の霊数＋1を適用しています）'
      : '';

  const summary = `人格「${fiveGrids.jinkaku.strokes}画・${fiveGrids.jinkaku.kaku.rank}」、総格「${fiveGrids.soukaku.strokes}画・${fiveGrids.soukaku.kaku.rank}」、三才配置「${sansai.label}（${sansai.harmony}）」という構成です。${fiveGrids.jinkaku.kaku.summary} ${fiveGrids.soukaku.kaku.summary}${reisuNote}`;

  return {
    surname: cleanSurname,
    givenName: cleanGiven,
    mode: input.mode,
    surnameChars,
    givenChars,
    hasUnknownChars,
    fiveGrids,
    sansai,
    overallScore: weightedScore,
    overallRank,
    dominantElements,
    summary,
  };
}
