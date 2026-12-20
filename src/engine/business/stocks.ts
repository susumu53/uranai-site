import {
  ELEMENT_SECTORS,
  STOCK_CATALOG,
  TEN_GOD_STOCK_THEMES,
  type CoreTenGod,
  type ElementSectorInfo,
  type StockCatalogItem,
  type StockMarket,
} from '../../data/stockCatalog';
import { getKaku81, type LuckRank } from '../../data/kaku81';
import { ELEMENTS, generates, type Element } from '../shichu/constants';
import type { ShichuResult } from '../shichu/calculator';
import { strokesToElement } from '../seimei/calculator';
import { analyzeCharacters, type KanjiMode } from '../seimei/strokes';
import {
  BIZ_TRUST_NUMBERS,
  WEALTH_LUCK_NUMBERS,
  analyzeBusinessName,
  calculateBusinessFortune,
  type BusinessNameResult,
} from './calculator';

export type StockMatchTier = 'S' | 'A' | 'B' | 'C';

export interface StockScoreBreakdown {
  sectorElement: number; // 0..24
  hiddenStars: number; // 0..22
  companyName: number; // 0..22
  nameElementHarmony: number; // 0..14
  codeNumerology: number; // 0..10
  timingAndStyle: number; // 0..8
}

// 財運吉数の中でも特に事業・蓄財の中核とされる特選吉数
const CORE_WEALTH_NUMBERS = new Set([15, 16, 23, 24, 29, 31, 32, 33, 39, 45, 52, 65]);
const CURATED_STOCK_CODES = new Set(STOCK_CATALOG.map((s) => s.code));

export interface HiddenTenGodStockProfile {
  star: CoreTenGod;
  places: string[];
  isMainStar: boolean;
  themeTitle: string;
  preferredTrait: string;
  description: string;
}

export interface EvaluatedStock extends StockCatalogItem {
  nameStrokes: number;
  nameRank: LuckRank;
  nameElement: Element;
  isWealthLuckNumber: boolean;
  codeNumerologySum: number;
  codeRank: LuckRank;
  codeElement: Element;
  matchedHiddenStars: Array<{ star: CoreTenGod; isMainStar: boolean }>;
  matchScore: number; // 15..98
  matchTier: StockMatchTier;
  scoreBreakdown: StockScoreBreakdown;
  matchTag: '財の五行◎' | '補完五行○' | '通常';
  matchReason: string;
}

export interface InvestmentStyleProfile {
  title: string;
  approach: string;
  holdingHorizon: string;
  timingAdvice: string;
}

export interface StockCompatibilityResult {
  totalUniverseCount: number;
  marketCounts: Record<StockMarket, number>;
  wealthElement: Element;
  wealthSector: ElementSectorInfo;
  supportElement: Element;
  supportSector: ElementSectorInfo;
  hiddenTenGodProfiles: HiddenTenGodStockProfile[];
  investmentStyle: InvestmentStyleProfile;
  recommendedStocks: EvaluatedStock[];
  combinedTopStocks: EvaluatedStock[];
  hiddenStarStocks: EvaluatedStock[];
  wealthSectorStocks: EvaluatedStock[];
  supportSectorStocks: EvaluatedStock[];
  allStocks: EvaluatedStock[];
}

export interface CustomStockEvaluation extends BusinessNameResult {
  compatibilityMark: '◎ 強相性' | '○ 良相性' | '△ 堅実確認';
  comment: string;
}

function clamp(n: number): number {
  return Math.max(15, Math.min(98, Math.round(n)));
}

function scoreToTier(score: number): StockMatchTier {
  if (score >= 82) return 'S';
  if (score >= 72) return 'A';
  if (score >= 60) return 'B';
  return 'C';
}

const NAME_RANK_POINTS: Readonly<Record<LuckRank, number>> = {
  大吉: 11,
  中吉: 8,
  吉: 5,
  半吉: 2,
  凶: -2,
  大凶: -5,
};

const CODE_RANK_POINTS: Readonly<Record<LuckRank, number>> = {
  大吉: 4,
  中吉: 3,
  吉: 2,
  半吉: 1,
  凶: 0,
  大凶: 0,
};

/**
 * 上位層から厳選されたおすすめ銘柄を抽出する（既定: 12〜30件）
 */
export function selectRecommendedStocks(
  sortedStocks: readonly EvaluatedStock[],
  options?: { minCount?: number; maxCount?: number }
): EvaluatedStock[] {
  const minCount = options?.minCount ?? 12;
  const maxCount = options?.maxCount ?? 30;
  if (sortedStocks.length === 0) return [];

  const topScore = sortedStocks[0].matchScore;
  const cutoff = Math.max(76, topScore - 6);
  const elite = sortedStocks.filter((s) => s.matchScore >= cutoff);

  if (elite.length < minCount) {
    return sortedStocks.slice(0, Math.min(minCount, sortedStocks.length));
  }
  if (elite.length > maxCount) {
    return elite.slice(0, maxCount);
  }
  return elite;
}

function getInvestmentStyle(
  archetypeId: string,
  currentStance: string
): InvestmentStyleProfile {
  let base: Omit<InvestmentStyleProfile, 'timingAdvice'> = {
    title: '王道分散・長期積立バランス型',
    approach: '生活基盤となる大型優良企業と成長セクターを組み合わせ、時間を味方に育てるスタイル。',
    holdingHorizon: '中長期（3〜10年以上）',
  };

  switch (archetypeId) {
    case 'shokusho-seizai':
      base = {
        title: 'トレンド察知・応援＆IP成長株型',
        approach: '商品やサービスの魅力を肌で感じられるエンタメ・消費・クリエイティブ関連に注目しやすいタイプ。',
        holdingHorizon: '中期（1〜5年）',
      };
      break;
    case 'seizai-stock':
      base = {
        title: '堅実インカム・高配当＆連続増配型',
        approach: '配当や優待など目に見える安定キャッシュフローを重視し、コツコツ株数を積み上げる王道派。',
        holdingHorizon: '長期（5〜15年以上）',
      };
      break;
    case 'henzai-network':
      base = {
        title: '循環機動・テーマ分散＆グローバル型',
        approach: '景気や為替、世界トレンドの波を読みながら、商社・物流・テックなど複数セクターを回すタイプ。',
        holdingHorizon: '短〜中期（数ヶ月〜3年）',
      };
      break;
    case 'kansei-brand':
      base = {
        title: '財務重視・大型ブルーチップ型',
        approach: '業界首位のブランド力・財務の健全性・ガバナンスを基準に、安心して持てる優良企業を選ぶ堅実派。',
        holdingHorizon: '長期（5年以上）',
      };
      break;
    case 'insei-knowledge':
      base = {
        title: '探究リサーチ・独自技術＆ディープテック型',
        approach: '決算書や事業構造・技術優位性を深く調べ、市場がまだ評価しきれていない本質価値を探す研究派。',
        holdingHorizon: '中長期（3〜10年）',
      };
      break;
    case 'higo-owner':
      base = {
        title: '信念集中・オーナー企業＆開拓型',
        approach: '明確なビジョンを持つ企業や自分の判断軸に合う少数精鋭のポートフォリオを好む独立タイプ。',
        holdingHorizon: '中期（2〜7年）',
      };
      break;
  }

  let timingAdvice = '';
  if (currentStance === '守り・基盤整備') {
    timingAdvice = '今年は空亡（充電期）にあたるため、大きな一括購入や信用取引は控え、現金比率の確保・少額積立・企業研究に充てるのが吉です。';
  } else if (currentStance === '収益回収期') {
    timingAdvice = '今年は財星が巡る回収期。保有資産のリバランスや配当・利益の確定ルール点検に向く一年です。';
  } else if (currentStance === '拡大・攻め期') {
    timingAdvice = '今年は前向きな追い風が吹く時期。ご自身の許容リスクの範囲で、関心のある業種を少額から調べ始めるのに好機です。';
  } else {
    timingAdvice = '今年は種まき・学習に適した準備年。気になる企業の事業内容や決算を読み込み、次の上昇波へ備えましょう。';
  }

  return { ...base, timingAdvice };
}

function getSupportElement(shichu: ShichuResult, wealthElement: Element): Element {
  if (shichu.primaryWeakElement !== wealthElement) {
    return shichu.primaryWeakElement;
  }
  const altWeak = shichu.weakElements.find((e) => e !== wealthElement);
  if (altWeak) return altWeak;
  return ELEMENTS.find((e) => generates(e, wealthElement)) ?? '土';
}

function extractHiddenTenGodProfiles(shichu: ShichuResult): HiddenTenGodStockProfile[] {
  const pillars = [
    shichu.monthPillar, // 中心星を先頭に配置
    shichu.dayPillar,
    shichu.yearPillar,
    shichu.hourPillar,
  ].filter((p): p is NonNullable<typeof p> => p !== null);

  const map = new Map<CoreTenGod, { places: string[]; isMainStar: boolean }>();

  for (const p of pillars) {
    const star = p.hiddenTenGod;
    if (star === '日主') continue;
    const isMain = p.label === '月柱';
    const placeLabel = isMain ? '月柱（中心星）' : p.label;
    const existing = map.get(star);
    if (existing) {
      existing.places.push(placeLabel);
      if (isMain) existing.isMainStar = true;
    } else {
      map.set(star, { places: [placeLabel], isMainStar: isMain });
    }
  }

  return Array.from(map.entries())
    .map(([star, info]) => {
      const theme = TEN_GOD_STOCK_THEMES[star];
      return {
        star,
        places: info.places,
        isMainStar: info.isMainStar,
        themeTitle: theme.themeTitle,
        preferredTrait: theme.preferredTrait,
        description: theme.description,
      };
    })
    .sort((a, b) => Number(b.isMainStar) - Number(a.isMainStar));
}

export function calculateStockCompatibility(
  shichu: ShichuResult,
  kanjiMode: KanjiMode,
  universe: readonly StockCatalogItem[] = STOCK_CATALOG
): StockCompatibilityResult {
  const biz = calculateBusinessFortune(shichu, null);
  const dayElement = shichu.dayMasterProfile.element;
  const wealthElement = biz.wealthElement;
  const supportElement = getSupportElement(shichu, wealthElement);
  const currentDayun = shichu.dayun?.periods.find((d) => d.isCurrent) ?? null;
  const currentNenun = biz.yearlyPlan.find((y) => y.isCurrentYear) ?? biz.yearlyPlan[0] ?? null;
  const currentStance = currentNenun?.stance ?? '種まき・企画期';
  const archetypeId = biz.archetype.id;
  const hiddenTenGodProfiles = extractHiddenTenGodProfiles(shichu);

  const marketCounts: Record<StockMarket, number> = {
    プライム: 0,
    スタンダード: 0,
    グロース: 0,
  };

  const evaluated: EvaluatedStock[] = universe.map((stock) => {
    const market: StockMarket = stock.market ?? 'プライム';
    const sizeRank = stock.sizeRank ?? 1;
    marketCounts[market] += 1;

    // 3,696社高速スコアリングのため、文字画数→81数霊→五行を直接計算
    const chars = analyzeCharacters(stock.strokeName, {
      mode: kanjiMode,
      includeSymbols: false,
    });
    const strokeValues = chars.filter((c) => c.strokes > 0).map((c) => c.strokes);
    const nameStrokes = Math.max(1, strokeValues.reduce((s, v) => s + v, 0));
    const totalKaku = getKaku81(nameStrokes);
    const nameElement = strokesToElement(nameStrokes);
    const isWealthLuckNumber = WEALTH_LUCK_NUMBERS.has(totalKaku.number);

    const isWealthElem = stock.element === wealthElement;
    const isSupportElem = stock.element === supportElement;
    const matchTag: EvaluatedStock['matchTag'] = isWealthElem
      ? '財の五行◎'
      : isSupportElem
      ? '補完五行○'
      : '通常';

    const matchedHiddenStars = hiddenTenGodProfiles
      .filter((p) => stock.matchingTenGods.includes(p.star))
      .map((p) => ({ star: p.star, isMainStar: p.isMainStar }));

    const hasMainStarMatch = matchedHiddenStars.some((m) => m.isMainStar);
    const otherStarCount = matchedHiddenStars.filter((m) => !m.isMainStar).length;

    // ① 業種五行 × 命式バランス（0〜24点）
    let sectorElementScore = isWealthElem
      ? 24
      : isSupportElem
      ? 17
      : generates(stock.element, dayElement)
      ? 10
      : generates(stock.element, wealthElement)
      ? 8
      : stock.element === dayElement
      ? 5
      : 0;
    if (shichu.strongElements.includes(stock.element) && !isWealthElem) {
      sectorElementScore = Math.max(0, sectorElementScore - 4);
    }

    // ② 蔵干通変星 × 業種DNA（0〜22点）
    const hiddenStarsScore = Math.min(22, (hasMainStarMatch ? 16 : 0) + otherStarCount * 6);

    // ③ 社名81数霊 × 財運・信用吉数 × 陰陽配列（0〜22点）
    const rankPt = NAME_RANK_POINTS[totalKaku.rank];
    const luckBonus = CORE_WEALTH_NUMBERS.has(totalKaku.number)
      ? 6
      : isWealthLuckNumber || BIZ_TRUST_NUMBERS.has(totalKaku.number)
      ? 3
      : 0;
    const oddCount = strokeValues.filter((v) => v % 2 === 1).length;
    const evenCount = strokeValues.length - oddCount;
    const yinyangPt =
      oddCount > 0 && evenCount > 0 ? (Math.abs(oddCount - evenCount) <= 1 ? 5 : 3) : 0;
    const companyNameScore = Math.min(22, Math.max(0, rankPt + luckBonus + yinyangPt));

    // ④ 社名五行 × 財・補完五行 × 業種調和（0〜14点）
    const userNameHarmony =
      nameElement === wealthElement
        ? 8
        : nameElement === supportElement
        ? 6
        : generates(nameElement, wealthElement)
        ? 4
        : generates(wealthElement, nameElement)
        ? 2
        : 0;
    const sectorNameHarmony =
      nameElement === stock.element
        ? 6
        : generates(nameElement, stock.element)
        ? 5
        : generates(stock.element, nameElement)
        ? 2
        : 0;
    const nameElementHarmonyScore = userNameHarmony + sectorNameHarmony;

    // ⑤ 証券コード数霊 × 五行（0〜10点）
    const codeDigitSum = [...stock.code].reduce((sum, ch) => {
      const d = Number.parseInt(ch, 10);
      return Number.isNaN(d) ? sum : sum + d;
    }, 0);
    const codeNumerologySum = Math.max(1, codeDigitSum);
    const codeKaku = getKaku81(codeNumerologySum);
    const codeElement = strokesToElement(codeNumerologySum);
    const codeNumerologyScore =
      CODE_RANK_POINTS[codeKaku.rank] +
      (codeElement === wealthElement
        ? 4
        : codeElement === supportElement
        ? 3
        : generates(codeElement, wealthElement)
        ? 1
        : 0) +
      (CORE_WEALTH_NUMBERS.has(codeKaku.number) ? 2 : 0);

    // ⑥ 時運（現在の大運・今年の年運）× 投資スタイル共鳴（0〜8点）
    const dayunBonus =
      currentDayun &&
      ((currentDayun.tenGod !== '日主' &&
        stock.matchingTenGods.includes(currentDayun.tenGod)) ||
        stock.element === currentDayun.element)
        ? 3
        : 0;
    const nenunBonus =
      currentNenun &&
      ((currentNenun.tenGod !== '日主' &&
        stock.matchingTenGods.includes(currentNenun.tenGod)) ||
        stock.element === currentNenun.element)
        ? 2
        : 0;
    let styleBonus = 1;
    if (archetypeId === 'kansei-brand' || archetypeId === 'seizai-stock') {
      styleBonus = market === 'プライム' && sizeRank >= 5 ? 3 : market === 'プライム' ? 2 : 0;
    } else if (
      archetypeId === 'higo-owner' ||
      archetypeId === 'shokusho-seizai' ||
      archetypeId === 'insei-knowledge'
    ) {
      styleBonus = market === 'グロース' || sizeRank <= 3 ? 3 : 1;
    } else {
      styleBonus = sizeRank >= 4 || market === 'グロース' ? 2 : 1;
    }
    const timingAndStyleScore = dayunBonus + nenunBonus + styleBonus;

    const scoreBreakdown: StockScoreBreakdown = {
      sectorElement: sectorElementScore,
      hiddenStars: hiddenStarsScore,
      companyName: companyNameScore,
      nameElementHarmony: nameElementHarmonyScore,
      codeNumerology: codeNumerologyScore,
      timingAndStyle: timingAndStyleScore,
    };

    const matchScore = clamp(
      sectorElementScore +
        hiddenStarsScore +
        companyNameScore +
        nameElementHarmonyScore +
        codeNumerologyScore +
        timingAndStyleScore
    );
    const matchTier = scoreToTier(matchScore);

    const reasonParts: string[] = [];
    if (hasMainStarMatch) {
      const main = matchedHiddenStars.find((m) => m.isMainStar)!;
      reasonParts.push(
        `中心星「${main.star}」の${TEN_GOD_STOCK_THEMES[main.star].themeTitle}に合致`
      );
    } else if (matchedHiddenStars.length > 0) {
      reasonParts.push(
        `蔵干通変星「${matchedHiddenStars.map((m) => m.star).join('・')}」と好相性`
      );
    }
    if (isWealthElem) {
      reasonParts.push(`「財の五行（${wealthElement}）」一致`);
    } else if (isSupportElem) {
      reasonParts.push(`「補完五行（${supportElement}）」一致`);
    }
    reasonParts.push(`社名${nameStrokes}画（${totalKaku.rank}・${nameElement}）`);
    reasonParts.push(`コード数霊${codeNumerologySum}（${codeKaku.rank}・${codeElement}）`);

    const individualizedSummary = CURATED_STOCK_CODES.has(stock.code)
      ? stock.summary
      : `${market}${stock.sizeLabel ? `（${stock.sizeLabel}）` : ''}・${stock.sector}。社名「${stock.name}」は${nameStrokes}画・${totalKaku.title}（${totalKaku.rank}）、コード数霊${codeNumerologySum}（${codeKaku.rank}）。`;

    return {
      ...stock,
      summary: individualizedSummary,
      market,
      nameStrokes,
      nameRank: totalKaku.rank,
      nameElement,
      isWealthLuckNumber,
      codeNumerologySum,
      codeRank: codeKaku.rank,
      codeElement,
      matchedHiddenStars,
      matchScore,
      matchTier,
      scoreBreakdown,
      matchTag,
      matchReason: `${reasonParts.join('。')}。`,
    };
  });

  // 同点時は 業種五行＋蔵干 → 規模 → 証券コード順 で一貫整列
  const byScoreThenSize = (a: EvaluatedStock, b: EvaluatedStock) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    const coreDiff =
      b.scoreBreakdown.sectorElement +
      b.scoreBreakdown.hiddenStars -
      (a.scoreBreakdown.sectorElement + a.scoreBreakdown.hiddenStars);
    if (coreDiff !== 0) return coreDiff;
    const sizeDiff = (b.sizeRank ?? 1) - (a.sizeRank ?? 1);
    if (sizeDiff !== 0) return sizeDiff;
    return a.code.localeCompare(b.code);
  };

  const allSorted = [...evaluated].sort(byScoreThenSize);
  const recommendedStocks = selectRecommendedStocks(allSorted);

  return {
    totalUniverseCount: universe.length,
    marketCounts,
    wealthElement,
    wealthSector: ELEMENT_SECTORS[wealthElement],
    supportElement,
    supportSector: ELEMENT_SECTORS[supportElement],
    hiddenTenGodProfiles,
    investmentStyle: getInvestmentStyle(archetypeId, currentStance),
    recommendedStocks,
    combinedTopStocks: allSorted.slice(0, 12),
    hiddenStarStocks: allSorted.filter((s) => s.matchedHiddenStars.length > 0).slice(0, 12),
    wealthSectorStocks: evaluated.filter((s) => s.element === wealthElement).sort(byScoreThenSize),
    supportSectorStocks: evaluated.filter((s) => s.element === supportElement).sort(byScoreThenSize),
    allStocks: allSorted,
  };
}

export function evaluateCustomStockName(
  companyName: string,
  kanjiMode: KanjiMode,
  shichu: ShichuResult
): CustomStockEvaluation {
  const base = analyzeBusinessName(companyName, kanjiMode, shichu);
  let compatibilityMark: CustomStockEvaluation['compatibilityMark'] = '△ 堅実確認';
  if (
    (base.matchesWealthElement || base.matchesWeakElement) &&
    (base.isWealthLuckNumber || base.overallScore >= 75)
  ) {
    compatibilityMark = '◎ 強相性';
  } else if (
    base.matchesWealthElement ||
    base.matchesWeakElement ||
    base.isWealthLuckNumber ||
    base.overallScore >= 72
  ) {
    compatibilityMark = '○ 良相性';
  }

  const comment =
    compatibilityMark === '◎ 強相性'
      ? `社名「${base.name}」の画数と五行が、あなたの金運・命式バランスととても好相性です（※実際の投資判断は業績・株価指標・リスク許容度をご確認ください）。`
      : compatibilityMark === '○ 良相性'
      ? `社名「${base.name}」には財運吉数または補完五行の追い風があります。中長期で事業内容や財務を調べてみる候補として相性が良さそうです。`
      : `占術上の相性は標準的（堅実確認）です。ブランドや事業内容をしっかり理解し、分散と余剰資金の範囲で向き合うと安心です。`;

  return {
    ...base,
    compatibilityMark,
    comment,
  };
}
