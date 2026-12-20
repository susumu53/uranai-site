import {
  ELEMENT_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
  generates,
  type EarthlyBranch,
  type Element,
  type HeavenlyStem,
  type TenGod,
  type TwelveStage,
} from '../shichu/constants';
import type { DayMasterStrength, ShichuResult } from '../shichu/calculator';
import type { SeimeiResult } from '../seimei/calculator';
import type { KanjiMode } from '../seimei/strokes';
import type { Kaku81Entry, LuckRank } from '../../data/kaku81';
import { analyzeSnsName } from '../sns/analyzer';

export type BusinessStance =
  | '拡大・攻め期'
  | '収益回収期'
  | '種まき・企画期'
  | '守り・基盤整備';

export interface BusinessArchetype {
  id: string;
  title: string;
  tagline: string;
  revenueModel: string;
  suitableFields: string[];
  strength: string;
  pitfall: string;
}

export interface BusinessYearlyPlan {
  year: number;
  age: number;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  element: Element;
  tenGod: TenGod;
  twelveStage: TwelveStage;
  isKuubou: boolean;
  isCurrentYear: boolean;
  stance: BusinessStance;
  action: string;
}

export interface BusinessFortuneResult {
  overallScore: number;
  overallRank: LuckRank;
  dayMasterStrength: DayMasterStrength;
  wealthElement: Element;
  wealthElementInfo: (typeof ELEMENT_INFO)[Element];
  weakElement: Element;
  weakElementInfo: (typeof ELEMENT_INFO)[Element];
  archetype: BusinessArchetype;
  metrics: {
    earning: number; // 稼ぐ力（収入運）
    saving: number; // 築く力（蓄財運）
    leadership: number; // 事業・独立運
    network: number; // 人脈・信用運
  };
  currentDayunBusiness: {
    label: string;
    stem: HeavenlyStem;
    branch: EarthlyBranch;
    tenGod: TenGod;
    twelveStage: TwelveStage;
    summary: string;
  } | null;
  yearlyPlan: BusinessYearlyPlan[];
  seimeiBusinessSummary: string | null;
  wealthActions: string[];
}

export interface BusinessNameResult {
  name: string;
  totalStrokes: number;
  totalKaku: Kaku81Entry;
  primaryElement: Element;
  isWealthLuckNumber: boolean;
  matchesWealthElement: boolean;
  matchesWeakElement: boolean;
  metrics: {
    attraction: number; // 集客・認知運
    revenue: number; // 収益・成約運
    trust: number; // 信用・ブランド運
    continuity: number; // 継続・安定運
  };
  overallScore: number;
  overallRank: LuckRank;
  summary: string;
}

// ビジネス・屋号・財運で特に珍重される吉数セット
export const WEALTH_LUCK_NUMBERS = new Set([
  1, 5, 6, 11, 13, 15, 16, 18, 21, 23, 24, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47, 48, 52, 63,
  65, 67, 68, 81,
]);
const BIZ_LEADERSHIP_NUMBERS = new Set([1, 11, 16, 21, 23, 29, 31, 33, 37, 39, 41, 48, 68, 81]);
export const BIZ_TRUST_NUMBERS = new Set([5, 6, 8, 15, 16, 24, 25, 31, 35, 37, 41, 45, 47, 48, 61, 63, 65]);

function clamp(n: number, min = 15, max = 98): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function scoreToRank(score: number): LuckRank {
  if (score >= 86) return '大吉';
  if (score >= 76) return '中吉';
  if (score >= 66) return '吉';
  if (score >= 52) return '半吉';
  if (score >= 34) return '凶';
  return '大凶';
}

// 四柱推命の正統原則「我剋者為財（自分が剋す五行が財星）」
export function getWealthElement(dayElement: Element): Element {
  const map: Record<Element, Element> = {
    木: '土',
    火: '金',
    土: '水',
    金: '木',
    水: '火',
  };
  return map[dayElement];
}

function countTenGods(shichu: ShichuResult): Record<Exclude<TenGod, '日主'>, number> {
  const counts: Record<Exclude<TenGod, '日主'>, number> = {
    比肩: 0,
    劫財: 0,
    食神: 0,
    傷官: 0,
    偏財: 0,
    正財: 0,
    偏官: 0,
    正官: 0,
    偏印: 0,
    印綬: 0,
  };
  const pillars = [
    shichu.yearPillar,
    shichu.monthPillar,
    shichu.dayPillar,
    shichu.hourPillar,
  ].filter((p): p is NonNullable<typeof p> => p !== null);

  for (const p of pillars) {
    if (p.tenGod !== '日主') counts[p.tenGod] += 1;
    // 月柱の蔵干（中心星）は影響力が大きいため重みを付ける
    if (p.hiddenTenGod !== '日主') {
      counts[p.hiddenTenGod] += p.label === '月柱' ? 1.5 : 1;
    }
  }
  return counts;
}

function selectArchetype(
  counts: Record<Exclude<TenGod, '日主'>, number>,
  mainStar: TenGod
): BusinessArchetype {
  const shokusho = counts.食神 + counts.傷官;
  const zaisei = counts.偏財 + counts.正財;
  const kansei = counts.偏官 + counts.正官;
  const insei = counts.偏印 + counts.印綬;
  const higo = counts.比肩 + counts.劫財;

  if (shokusho >= 1.5 && (zaisei >= 1 || mainStar === '食神' || mainStar === '傷官')) {
    return {
      id: 'shokusho-seizai',
      title: '食傷生財・クリエイティブ収益型',
      tagline: '表現力と企画センスがそのまま収益へ変わる才能型',
      revenueModel: '自社コンテンツ・作品・発信・講座・商品企画など「生み出した価値」の継続販売',
      suitableFields: ['創作・デザイン', 'SNS発信・メディア', '商品企画・ブランディング', '講座・スクール'],
      strength: '楽しみながら独自の価値を作れるため、無理のない集客と熱心なファン化が得意です。',
      pitfall: 'こだわり過ぎて発売や請求が遅れやすい点。価格設定と締切ルールを仕組み化すると飛躍します。',
    };
  }
  if (mainStar === '正財' || (counts.正財 > counts.偏財 && counts.正財 >= 1.5)) {
    return {
      id: 'seizai-stock',
      title: '正財堅実・ストック資産形成型',
      tagline: '信用と継続収入をコツコツ積み上げる王道の蓄財型',
      revenueModel: '月額課金・リピート顧客・長期契約・積立投資など安定したキャッシュフロー設計',
      suitableFields: ['会計・財務・管理', 'サブスク・会員制事業', '不動産・資産運用', '堅実な実店舗・EC'],
      strength: '顧客からの信頼が厚く、一度築いた売上基盤を長く守り育てることができます。',
      pitfall: '慎重すぎて好機を見送りやすい点。少額のテスト投資枠をあらかじめ設けておくと伸びます。',
    };
  }
  if (mainStar === '偏財' || (counts.偏財 >= counts.正財 && zaisei >= 1.5)) {
    return {
      id: 'henzai-network',
      title: '偏財循環・人脈＆ビジネス展開型',
      tagline: '人・情報・お金を大きく回して機会を掴む商才型',
      revenueModel: '紹介・代理店・コラボ企画・物販・複数事業ポートフォリオによる回転型収益',
      suitableFields: ['営業・プロデュース', 'イベント・コミュニティ', '物販・貿易・流通', 'マーケティング'],
      strength: '初対面でも懐へ入る愛嬌と嗅覚で、次々と新しい案件や協業パートナーを引き寄せます。',
      pitfall: '交際費や広げすぎた案件で利益率が下がりやすい点。主力収益源と経費管理の線引きが鍵です。',
    };
  }
  if (kansei >= shokusho && kansei >= insei && kansei >= higo) {
    return {
      id: 'kansei-brand',
      title: '官星正統・組織＆ブランド信頼型',
      tagline: '責任感・品格・実績で大きな取引を任される信頼型',
      revenueModel: '法人向け契約・役職・士業/認定ブランド・チーム牽引型の高単価ビジネス',
      suitableFields: ['マネジメント・法人営業', '法務・労務・士業', 'プロジェクト統括', '高品位サービス'],
      strength: '納期・品質・約束をきっちり守るため、法人や目上からの紹介・昇進・大型案件に強いです。',
      pitfall: '完璧主義で抱え込みやすい点。権限委譲と仕組み化を進めることで収入の上限が外れます。',
    };
  }
  if (insei >= higo && insei >= zaisei) {
    return {
      id: 'insei-knowledge',
      title: '印星知性・専門コンサル＆知識収益型',
      tagline: '深い知識と独自の洞察力を高単価の価値に変える知性型',
      revenueModel: 'コンサルティング・鑑定/助言・専門執筆・資格/教育・リサーチ＆IT開発',
      suitableFields: ['コンサル・アドバイザー', '占い・カウンセリング', '研究・執筆・編集', 'IT・データ分析'],
      strength: '複雑な問題を整理し分かりやすく導く力に秀で、学び続けるほど報酬単価が上昇します。',
      pitfall: 'インプットばかり増え発信や販売が後回しになりやすい点。アウトプット先に学ぶ習慣が吉です。',
    };
  }
  return {
    id: 'higo-owner',
    title: '比劫独立・オーナー＆自力開拓型',
    tagline: '自らの旗印を立て、専門性と決断力で道を切り開く独立型',
    revenueModel: '独立開業・個人ブランド・プロフェッショナル契約・自社オーナー経営',
    suitableFields: ['起業・フリーランス', '専門技術・職人職', 'パーソナル事業', '新規事業立ち上げ'],
    strength: '周囲に流されず信念を貫く馬力があり、自分の名前で戦う環境ほど稼ぐ力が覚醒します。',
    pitfall: 'すべてを一人で背負うと成長が頭打ちになりやすい点。信頼できる右腕・外注パートナーの活用が鍵。',
  };
}

function getYearlyBusinessPlan(
  n: ShichuResult['nenun'][number],
  wealthElement: Element,
  weakElement: Element
): BusinessYearlyPlan {
  let stance: BusinessStance = '種まき・企画期';
  let action = '';

  if (n.isKuubou) {
    stance = '守り・基盤整備';
    action = `空亡年にあたるため、大きな借入・見切り発車の新規事業・高額契約は慎重に。固定費や契約の見直し、業務マニュアル整備、資格・知識のインプットに徹すると次の発展期に大きく実ります。`;
  } else if (n.tenGod === '正財' || n.tenGod === '偏財' || n.element === wealthElement) {
    stance = '収益回収期';
    action = `財星または財の五行（${wealthElement}）が巡る金運上昇年。これまでの信用や発信を商品・契約・価格改定でしっかり売上へ結びつけ、収益の一部を堅実な貯蓄・運用へ回すと資産が厚くなります。`;
  } else if (
    n.tenGod === '食神' ||
    n.tenGod === '正官' ||
    n.tenGod === '偏官' ||
    n.twelveStage === '建禄' ||
    n.twelveStage === '帝旺' ||
    n.twelveStage === '長生'
  ) {
    stance = '拡大・攻め期';
    action = `追い風が吹く拡大の年。「${n.tenGod}（${TEN_GOD_INFO[n.tenGod].short}）」を活かし、新規顧客開拓・コラボ・新サービス発表・昇進/独立チャレンジなど前向きな投資と発信を進めると成果が伸びます。`;
  } else {
    stance = '種まき・企画期';
    action = `「${n.tenGod}（${TEN_GOD_INFO[n.tenGod].short}）」を軸に、次なる収益の柱を設計する準備年。${
      n.element === weakElement
        ? `不足五行「${weakElement}」が巡る追い風もあるため、`
        : ''
    }試作・学び・良質な人脈づくりへ丁寧に種を蒔きましょう。`;
  }

  return {
    year: n.year,
    age: n.age,
    stem: n.stem,
    branch: n.branch,
    element: n.element,
    tenGod: n.tenGod,
    twelveStage: n.twelveStage,
    isKuubou: n.isKuubou,
    isCurrentYear: n.isCurrentYear,
    stance,
    action,
  };
}

export function calculateBusinessFortune(
  shichu: ShichuResult,
  seimei: SeimeiResult | null
): BusinessFortuneResult {
  const counts = countTenGods(shichu);
  const wealthElement = getWealthElement(shichu.dayMasterProfile.element);
  const wealthElementInfo = ELEMENT_INFO[wealthElement];
  const weakElement = shichu.primaryWeakElement;
  const weakElementInfo = ELEMENT_INFO[weakElement];

  const archetype = selectArchetype(counts, shichu.mainStar);

  // 姓名判断からのビジネス・財運ボーナス
  let seimeiWealthBonus = 0;
  let seimeiLeadBonus = 0;
  let seimeiTrustBonus = 0;
  let seimeiBusinessSummary: string | null = null;

  if (seimei) {
    const { jinkaku, soukaku, gaikaku } = seimei.fiveGrids;
    if (WEALTH_LUCK_NUMBERS.has(soukaku.kaku.number)) seimeiWealthBonus += 7;
    if (WEALTH_LUCK_NUMBERS.has(jinkaku.kaku.number)) seimeiWealthBonus += 5;
    if (BIZ_LEADERSHIP_NUMBERS.has(jinkaku.kaku.number) || BIZ_LEADERSHIP_NUMBERS.has(soukaku.kaku.number)) {
      seimeiLeadBonus += 8;
    }
    if (BIZ_TRUST_NUMBERS.has(gaikaku.kaku.number)) seimeiTrustBonus += 7;
    if (BIZ_TRUST_NUMBERS.has(soukaku.kaku.number)) seimeiTrustBonus += 5;

    seimeiBusinessSummary = `本名の総格「${soukaku.strokes}画（${soukaku.kaku.rank}）」・人格「${jinkaku.strokes}画（${jinkaku.kaku.rank}）」・外格「${gaikaku.strokes}画（${gaikaku.kaku.rank}）」から見ると、${
      WEALTH_LUCK_NUMBERS.has(soukaku.kaku.number)
        ? '長期的な蓄財・事業安定を強く後押しする財運吉数を持っています。'
        : '本名に加えて屋号・ビジネスネーム・SNS活動名に財運吉数（15・24・31・32・39画など）を取り入れると、収益化と信頼獲得をさらに後押しできます。'
    }`;
  }

  const stageBonus =
    TWELVE_STAGE_INFO[shichu.monthPillar.twelveStage].energy +
    TWELVE_STAGE_INFO[shichu.dayPillar.twelveStage].energy;

  const earning = clamp(
    54 +
      (counts.偏財 + counts.食神 + counts.傷官) * 7 +
      (counts.正財 > 0 ? 5 : 0) +
      seimeiWealthBonus
  );
  const saving = clamp(
    52 +
      counts.正財 * 11 +
      (counts.印綬 + counts.正官) * 4 +
      (counts.劫財 > 1 ? -4 : 0) +
      seimeiWealthBonus * 0.7
  );
  const leadership = clamp(
    50 +
      (counts.比肩 + counts.劫財 + counts.偏官 + counts.正官) * 6 +
      stageBonus * 1.1 +
      seimeiLeadBonus
  );
  const network = clamp(
    52 +
      (counts.偏財 + counts.食神 + counts.正官) * 7 +
      (counts.印綬 > 0 ? 4 : 0) +
      seimeiTrustBonus
  );

  const overallScore = clamp(
    earning * 0.28 + saving * 0.24 + leadership * 0.24 + network * 0.24
  );

  const currentDayun = shichu.dayun?.periods.find((p) => p.isCurrent) ?? null;
  const currentDayunBusiness = currentDayun
    ? {
        label: `${currentDayun.startAge}〜${currentDayun.endAge}歳（${currentDayun.startYear}〜${currentDayun.endYear}年頃）`,
        stem: currentDayun.stem,
        branch: currentDayun.branch,
        tenGod: currentDayun.tenGod,
        twelveStage: currentDayun.twelveStage,
        summary: `現在の10年間は「${currentDayun.tenGod}（${TEN_GOD_INFO[currentDayun.tenGod].short}）」と「${currentDayun.twelveStage}（${TWELVE_STAGE_INFO[currentDayun.twelveStage].short}）」が巡る時期です。${
          currentDayun.element === wealthElement
            ? `さらに「財の五行（${wealthElement}）」が重なるため、収入源の拡大や資産形成に非常に追い風が吹きやすい10年です。`
            : `この10年のテーマ「${TEN_GOD_INFO[currentDayun.tenGod].theme}」に沿った役割・商品づくりに集中すると、大きな信頼とリターンへ育ちます。`
        }`,
      }
    : null;

  const yearlyPlan = shichu.nenun.map((n) =>
    getYearlyBusinessPlan(n, wealthElement, weakElement)
  );

  const wealthActions = [
    `日主の勢い（${shichu.dayMasterStrength.level}）：${shichu.dayMasterStrength.businessAdvice}`,
    `財布・名刺入れ・仕事道具には、あなたの「財の五行：${wealthElement}」の色（${wealthElementInfo.luckyColor}）や吉方位（${wealthElementInfo.direction}）を意識して取り入れると金運の巡りが高まります。`,
    `命式全体の調和を整える「不足五行：${weakElement}」（${weakElementInfo.luckyColor}・${weakElementInfo.direction}）をデスク環境やプロフィールカラーに添えると、判断力と粘り強さが安定します。`,
    `あなたの勝ちパターンは「${archetype.title}」。収益モデルは「${archetype.revenueModel}」を軸に設計するのが最も無理なく利益が伸びます。`,
    `落とし穴対策：${archetype.pitfall}`,
  ];

  return {
    overallScore,
    overallRank: scoreToRank(overallScore),
    dayMasterStrength: shichu.dayMasterStrength,
    wealthElement,
    wealthElementInfo,
    weakElement,
    weakElementInfo,
    archetype,
    metrics: { earning, saving, leadership, network },
    currentDayunBusiness,
    yearlyPlan,
    seimeiBusinessSummary,
    wealthActions,
  };
}

export function analyzeBusinessName(
  rawName: string,
  mode: KanjiMode,
  shichu: ShichuResult
): BusinessNameResult {
  const base = analyzeSnsName(rawName, { mode, includeSymbols: false }, shichu);
  const wealthElement = getWealthElement(shichu.dayMasterProfile.element);
  const weakElement = shichu.primaryWeakElement;
  const num = base.totalKaku.number;

  const isWealthLuckNumber = WEALTH_LUCK_NUMBERS.has(num);
  const matchesWealthElement = base.primaryElement === wealthElement;
  const matchesWeakElement = base.primaryElement === weakElement;

  const attraction = clamp(base.snsMetrics.buzz * 0.65 + base.snsMetrics.fans * 0.35);
  const revenue = clamp(
    base.snsMetrics.business * 0.72 + (isWealthLuckNumber ? 24 : 4) + (matchesWealthElement ? 4 : 0)
  );
  const trust = clamp(
    base.totalKaku.score * 0.7 + (BIZ_TRUST_NUMBERS.has(num) ? 24 : 6) + (BIZ_LEADERSHIP_NUMBERS.has(num) ? 5 : 0)
  );
  const continuity = clamp(
    base.snsMetrics.stability * 0.78 + (matchesWeakElement ? 18 : generates(base.primaryElement, weakElement) ? 10 : 4)
  );

  const overallScore = clamp(
    attraction * 0.22 + revenue * 0.32 + trust * 0.26 + continuity * 0.2
  );

  const synergyParts: string[] = [];
  if (matchesWealthElement) synergyParts.push(`「財の五行（${wealthElement}）」一致`);
  if (matchesWeakElement) synergyParts.push(`「不足五行（${weakElement}）」補完`);

  const summary = `「${base.name || '（未入力）'}」は総画 ${base.totalStrokes}画（${base.totalKaku.rank}・${base.totalKaku.title}）、主五行「${base.primaryElement}」です。${
    isWealthLuckNumber
      ? 'ビジネス・財運で高く評価される吉数で、収益化・信頼獲得に力強い追い風が期待できます。'
      : 'もし屋号や活動名の変更・新規命名を検討中であれば、下の「ビジネス向け大吉アレンジ」で財運吉数（15・24・31・32・39画など）へ整えるのもおすすめです。'
  }${synergyParts.length > 0 ? `（${synergyParts.join('・')}）` : ''}`;

  return {
    name: base.name,
    totalStrokes: base.totalStrokes,
    totalKaku: base.totalKaku,
    primaryElement: base.primaryElement,
    isWealthLuckNumber,
    matchesWealthElement,
    matchesWeakElement,
    metrics: { attraction, revenue, trust, continuity },
    overallScore,
    overallRank: scoreToRank(overallScore),
    summary,
  };
}
