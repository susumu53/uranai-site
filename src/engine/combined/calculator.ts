import { ELEMENT_INFO, type Element } from '../shichu/constants';
import type { ShichuResult } from '../shichu/calculator';
import type { SeimeiResult } from '../seimei/calculator';
import type { LuckRank } from '../../data/kaku81';

export interface CombinedResult {
  overallScore: number;
  overallRank: LuckRank;
  headline: string;
  innateSummary: string;
  acquiredSummary: string;
  synergySummary: string;
  nameComplementsWeakElement: boolean;
  recommendedElement: Element;
  recommendedColor: string;
  recommendedDirection: string;
  actionItems: string[];
}

function scoreToRank(score: number): LuckRank {
  if (score >= 86) return '大吉';
  if (score >= 76) return '中吉';
  if (score >= 66) return '吉';
  if (score >= 52) return '半吉';
  if (score >= 34) return '凶';
  return '大凶';
}

export function calculateCombined(
  shichu: ShichuResult,
  seimei: SeimeiResult
): CombinedResult {
  const weakElement = shichu.primaryWeakElement;
  const weakInfo = ELEMENT_INFO[weakElement];
  const nameComplements = seimei.dominantElements.includes(weakElement);

  const elementBalanceSpread =
    Math.max(...Object.values(shichu.elementCounts)) -
    Math.min(...Object.values(shichu.elementCounts));
  const shichuHarmonyScore = Math.max(58, Math.min(92, 88 - elementBalanceSpread * 5));

  const synergyBonus = nameComplements ? 8 : 0;
  const overallScore = Math.min(
    99,
    Math.round(shichuHarmonyScore * 0.45 + seimei.overallScore * 0.55 + synergyBonus)
  );
  const overallRank = scoreToRank(overallScore);

  const headline = nameComplements
    ? `「${shichu.dayMasterProfile.symbol}」の先天運を、お名前の「${weakElement}」の気が力強く補う好調和`
    : `「${shichu.dayMasterProfile.symbol}」の気質と、お名前「${seimei.fiveGrids.soukaku.strokes}画・${seimei.fiveGrids.soukaku.kaku.rank}」が織りなす固有の運勢`;

  const innateSummary = `生まれ持った日干は「${shichu.dayPillar.stem}（${shichu.dayMasterProfile.symbol}）」、中心星は「${shichu.mainStar}（${shichu.mainStarInfo.short}）」です。命式では「${shichu.strongElements.join('・')}」が充実し、「${weakElement}」を補うと全体の気が美しく循環します。`;

  const acquiredSummary = `お名前は人格「${seimei.fiveGrids.jinkaku.strokes}画（${seimei.fiveGrids.jinkaku.kaku.rank}）」・総格「${seimei.fiveGrids.soukaku.strokes}画（${seimei.fiveGrids.soukaku.kaku.rank}）」・三才配置「${seimei.sansai.label}（${seimei.sansai.harmony}）」。${seimei.fiveGrids.jinkaku.kaku.summary}`;

  const synergySummary = nameComplements
    ? `先天運で不足気味の「${weakElement}（${weakInfo.keywords}）」を、お名前の五格の五行（${seimei.dominantElements.join('・')}）が自然と補完しています。生まれ持った才能が社会的な運気と噛み合いやすい、非常に恵まれた結びつきです。`
    : `先天運で補いたい「${weakElement}（${weakInfo.keywords}）」は、お名前の主要五行（${seimei.dominantElements.join('・')}）とは別の要素にあります。日常の装いや「SNS活動名・ビジネスネーム」に「${weakElement}」の要素と大吉画数を取り入れることで、先天・後天の調和がさらに研ぎ澄まされます。`;

  const currentYearNenun = shichu.nenun[0];
  const actionItems = [
    `補うべき開運五行「${weakElement}」の気（${weakInfo.luckyColor}・${weakInfo.direction}の方角）を暮らしや仕事道具に取り入れる。`,
    `今年の年運は「${currentYearNenun.stem}${currentYearNenun.branch}（${currentYearNenun.tenGod}）」。${currentYearNenun.isKuubou ? '空亡年にあたるため、焦って大きく広げるより学びと基盤づくりを優先すると吉。' : '持ち前の「' + shichu.mainStar + '」と掛け合わせて着実に前進すると実り豊かな一年に。'}`,
    nameComplements
      ? `お名前がすでに不足五行を補っているため、ご自身の名前に誇りを持ち、発信や活動名でも芯となる響きを活かすとさらに運気が広がります。`
      : `「SNS命名・鑑定」タブで不足五行「${weakElement}」と大吉画数を兼ね備えた活動名を選ぶと、対人運・発展運を効果的に後押しできます。`,
    weakInfo.advice,
  ];

  return {
    overallScore,
    overallRank,
    headline,
    innateSummary,
    acquiredSummary,
    synergySummary,
    nameComplementsWeakElement: nameComplements,
    recommendedElement: weakElement,
    recommendedColor: weakInfo.luckyColor,
    recommendedDirection: weakInfo.direction,
    actionItems,
  };
}
