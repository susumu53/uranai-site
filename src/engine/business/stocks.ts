import {
  ELEMENT_SECTORS,
  STOCK_CATALOG,
  type ElementSectorInfo,
  type StockCatalogItem,
} from '../../data/stockCatalog';
import { ELEMENTS, generates, type Element } from '../shichu/constants';
import type { ShichuResult } from '../shichu/calculator';
import type { KanjiMode } from '../seimei/strokes';
import type { LuckRank } from '../../data/kaku81';
import {
  analyzeBusinessName,
  calculateBusinessFortune,
  type BusinessNameResult,
} from './calculator';

export interface EvaluatedStock extends StockCatalogItem {
  nameStrokes: number;
  nameRank: LuckRank;
  nameElement: Element;
  isWealthLuckNumber: boolean;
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
  wealthElement: Element;
  wealthSector: ElementSectorInfo;
  supportElement: Element;
  supportSector: ElementSectorInfo;
  investmentStyle: InvestmentStyleProfile;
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

export function calculateStockCompatibility(
  shichu: ShichuResult,
  kanjiMode: KanjiMode
): StockCompatibilityResult {
  const biz = calculateBusinessFortune(shichu, null);
  const wealthElement = biz.wealthElement;
  const supportElement = getSupportElement(shichu, wealthElement);
  const currentStance = biz.yearlyPlan[0]?.stance ?? '種まき・企画期';

  const evaluated: EvaluatedStock[] = STOCK_CATALOG.map((stock) => {
    const nameEval = analyzeBusinessName(stock.strokeName, kanjiMode, shichu);
    const isWealthElem = stock.element === wealthElement;
    const isSupportElem = stock.element === supportElement;
    const matchTag: EvaluatedStock['matchTag'] = isWealthElem
      ? '財の五行◎'
      : isSupportElem
      ? '補完五行○'
      : '通常';

    const matchScore = clamp(
      52 +
        (isWealthElem ? 22 : isSupportElem ? 15 : 4) +
        (nameEval.isWealthLuckNumber ? 14 : 4) +
        (nameEval.totalKaku.rank === '大吉' ? 8 : nameEval.totalKaku.rank === '中吉' ? 5 : 0)
    );

    const matchReason = isWealthElem
      ? `あなたの「財の五行（${wealthElement}）」と同じセクター。社名「${stock.strokeName}」は${nameEval.totalStrokes}画（${nameEval.totalKaku.rank}）。`
      : isSupportElem
      ? `命式の調和を補う「${supportElement}」セクター。社名「${stock.strokeName}」は${nameEval.totalStrokes}画（${nameEval.totalKaku.rank}）。`
      : `社名「${stock.strokeName}」は${nameEval.totalStrokes}画（${nameEval.totalKaku.rank}・${nameEval.totalKaku.title}）。`;

    return {
      ...stock,
      nameStrokes: nameEval.totalStrokes,
      nameRank: nameEval.totalKaku.rank,
      nameElement: nameEval.primaryElement,
      isWealthLuckNumber: nameEval.isWealthLuckNumber,
      matchScore,
      matchTag,
      matchReason,
    };
  });

  const byScore = (a: EvaluatedStock, b: EvaluatedStock) => b.matchScore - a.matchScore;

  return {
    wealthElement,
    wealthSector: ELEMENT_SECTORS[wealthElement],
    supportElement,
    supportSector: ELEMENT_SECTORS[supportElement],
    investmentStyle: getInvestmentStyle(biz.archetype.id, currentStance),
    wealthSectorStocks: evaluated.filter((s) => s.element === wealthElement).sort(byScore),
    supportSectorStocks: evaluated.filter((s) => s.element === supportElement).sort(byScore),
    allStocks: [...evaluated].sort(byScore),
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
