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
  WEALTH_LUCK_NUMBERS,
  analyzeBusinessName,
  calculateBusinessFortune,
  type BusinessNameResult,
} from './calculator';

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
  matchedHiddenStars: Array<{ star: CoreTenGod; isMainStar: boolean }>;
  matchScore: number; // 15..98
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
  const wealthElement = biz.wealthElement;
  const supportElement = getSupportElement(shichu, wealthElement);
  const currentStance = biz.yearlyPlan[0]?.stance ?? '種まき・企画期';
  const hiddenTenGodProfiles = extractHiddenTenGodProfiles(shichu);

  const marketCounts: Record<StockMarket, number> = {
    プライム: 0,
    スタンダード: 0,
    グロース: 0,
  };

  const evaluated: EvaluatedStock[] = universe.map((stock) => {
    const market: StockMarket = stock.market ?? 'プライム';
    marketCounts[market] += 1;

    // 3,696社高速スコアリングのため、文字画数→81数霊→五行を直接計算
    const chars = analyzeCharacters(stock.strokeName, {
      mode: kanjiMode,
      includeSymbols: false,
    });
    const nameStrokes = Math.max(1, chars.reduce((s, c) => s + c.strokes, 0));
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
    const hiddenStarBonus =
      (hasMainStarMatch ? 18 : 0) + Math.min(16, otherStarCount * 9);

    const matchScore = clamp(
      44 +
        hiddenStarBonus +
        (isWealthElem ? 16 : isSupportElem ? 10 : 0) +
        (isWealthLuckNumber ? 10 : 2) +
        (totalKaku.rank === '大吉' ? 6 : totalKaku.rank === '中吉' ? 4 : 0)
    );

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
    reasonParts.push(`社名${nameStrokes}画（${totalKaku.rank}）`);

    return {
      ...stock,
      market,
      nameStrokes,
      nameRank: totalKaku.rank,
      nameElement,
      isWealthLuckNumber,
      matchedHiddenStars,
      matchScore,
      matchTag,
      matchReason: `${reasonParts.join('。')}。`,
    };
  });

  // 同点時は TOPIX 規模・代表企業が見やすく上位に並ぶよう sizeRank 降順で整列
  const byScoreThenSize = (a: EvaluatedStock, b: EvaluatedStock) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (b.sizeRank ?? 1) - (a.sizeRank ?? 1);
  };

  const allSorted = [...evaluated].sort(byScoreThenSize);

  return {
    totalUniverseCount: universe.length,
    marketCounts,
    wealthElement,
    wealthSector: ELEMENT_SECTORS[wealthElement],
    supportElement,
    supportSector: ELEMENT_SECTORS[supportElement],
    hiddenTenGodProfiles,
    investmentStyle: getInvestmentStyle(biz.archetype.id, currentStance),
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
