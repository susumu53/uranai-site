import {
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
  STEM_INFO,
  BRANCH_INFO,
  HIDDEN_STEMS,
  ELEMENTS,
  ELEMENT_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
  getTwelveStage,
  getTenGod,
  getEmptyBranches,
  generates,
  type Element,
  type HeavenlyStem,
  type EarthlyBranch,
  type TenGod,
  type TwelveStage,
} from './constants';
import { getAllJieAroundYear, getRisshunJst, jstToUtcMs } from './solarTerms';

export type Gender = 'male' | 'female' | 'unknown';

export interface ShichuInput {
  year: number;
  month: number;
  day: number;
  hour?: number | null;
  minute?: number | null;
  gender?: Gender;
  referenceYear?: number;
  referenceDate?: { year: number; month: number; day: number };
}

export interface Pillar {
  label: '年柱' | '月柱' | '日柱' | '時柱';
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  stemElement: Element;
  branchElement: Element;
  stemReading: string;
  branchReading: string;
  hiddenStems: readonly HeavenlyStem[];
  mainHiddenStem: HeavenlyStem;
  tenGod: TenGod;
  hiddenTenGod: TenGod;
  twelveStage: TwelveStage;
}

export interface DaYunPeriod {
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  element: Element;
  tenGod: TenGod;
  twelveStage: TwelveStage;
  isCurrent: boolean;
}

export interface NenUnItem {
  year: number;
  age: number;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  element: Element;
  tenGod: TenGod;
  twelveStage: TwelveStage;
  isKuubou: boolean;
  isCurrentYear: boolean;
}

export type DayMasterStrengthLevel = '身旺' | '中和' | '身弱';

export interface DayMasterStrength {
  level: DayMasterStrengthLevel;
  score: number; // 0..100
  gotSeason: boolean; // 得令（月支が比劫・印星）
  label: string;
  summary: string;
  businessAdvice: string;
}

export interface ShichuResult {
  input: ShichuInput;
  threePillarMode: boolean;
  yearPillar: Pillar;
  monthPillar: Pillar;
  dayPillar: Pillar;
  hourPillar: Pillar | null;
  solarYear: number;
  jieName: string;
  emptyBranches: [EarthlyBranch, EarthlyBranch];
  elementCounts: Record<Element, number>;
  elementRatios: Record<Element, number>;
  strongElements: Element[];
  weakElements: Element[];
  primaryWeakElement: Element;
  dayMasterProfile: (typeof STEM_INFO)[HeavenlyStem];
  dayMasterStrength: DayMasterStrength;
  mainStar: TenGod;
  mainStarInfo: (typeof TEN_GOD_INFO)[TenGod];
  currentAge: number;
  dayun: {
    direction: 'forward' | 'backward';
    directionLabel: string;
    startAge: number;
    isBeforeStartAge: boolean;
    periods: DaYunPeriod[];
  } | null;
  nenun: NenUnItem[];
  summaries: {
    personality: string;
    work: string;
    love: string;
    luckAdvice: string;
  };
}

// 1900-01-01 は 甲戌 (六十干支インデックス 10)
const REF_DAY_UTC_MS = Date.UTC(1900, 0, 1);
const REF_SEXAGENARY_IDX = 10;

function positiveMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function getYearPillarIndex(solarYear: number): number {
  // 1984年が甲子(0)
  return positiveMod(solarYear - 1984, 60);
}

// 五虎遁元法：年干から寅月（monthIndex=0）の天干インデックスを算出
function getFirstMonthStemIndex(yearStemIdx: number): number {
  return positiveMod((yearStemIdx % 5) * 2 + 2, 10);
}

// 五鼠遁元法：日干から子時（hourIdx=0）の天干インデックスを算出
function getFirstHourStemIndex(dayStemIdx: number): number {
  return positiveMod((dayStemIdx % 5) * 2, 10);
}

function hourToBranchIndex(hour: number, minute: number): { branchIdx: number; nextDayOffset: number } {
  const totalMin = hour * 60 + minute;
  // 23:00以降はその日の早子時扱いではなく、翌日の子時（伝統的厳密解釈では23:00切替）
  if (totalMin >= 23 * 60) {
    return { branchIdx: 0, nextDayOffset: 1 };
  }
  return { branchIdx: Math.floor((totalMin + 60) / 120) % 12, nextDayOffset: 0 };
}

function buildPillar(
  label: Pillar['label'],
  stem: HeavenlyStem,
  branch: EarthlyBranch,
  dayStem: HeavenlyStem
): Pillar {
  const hidden = HIDDEN_STEMS[branch];
  const mainHidden = hidden[hidden.length - 1];
  return {
    label,
    stem,
    branch,
    stemElement: STEM_INFO[stem].element,
    branchElement: BRANCH_INFO[branch].element,
    stemReading: STEM_INFO[stem].reading,
    branchReading: BRANCH_INFO[branch].reading,
    hiddenStems: hidden,
    mainHiddenStem: mainHidden,
    tenGod: label === '日柱' ? '日主' : getTenGod(dayStem, stem),
    hiddenTenGod: getTenGod(dayStem, mainHidden),
    twelveStage: getTwelveStage(dayStem, branch),
  };
}

export function calculateShichu(input: ShichuInput): ShichuResult {
  const { year, month, day, hour, minute = 0, gender = 'unknown' } = input;
  const now = new Date();
  const refYear = input.referenceDate?.year ?? input.referenceYear ?? now.getFullYear();
  const refMonth = input.referenceDate?.month ?? now.getMonth() + 1;
  const refDay = input.referenceDate?.day ?? now.getDate();
  const referenceYear = refYear;
  const hasTime = typeof hour === 'number' && hour >= 0 && hour <= 23;
  const birthMinute = typeof minute === 'number' && minute >= 0 && minute <= 59 ? minute : 0;

  // 出生時刻不明時は正午（12:00）を節入り判定の代表時刻にする
  const birthUtcMs = jstToUtcMs(year, month, day, hasTime ? hour! : 12, birthMinute);

  // 年柱：立春で切替
  const risshun = getRisshunJst(year);
  const solarYear = birthUtcMs >= risshun.utcMs ? year : year - 1;
  const yearSexa = getYearPillarIndex(solarYear);
  const yearStemIdx = yearSexa % 10;
  const yearBranchIdx = yearSexa % 12;

  // 月柱：12節入りで切替
  const jieList = getAllJieAroundYear(year);
  let prevJie = jieList[0];
  let nextJie = jieList[jieList.length - 1];
  for (let i = 0; i < jieList.length; i++) {
    if (jieList[i].jst.utcMs <= birthUtcMs) {
      prevJie = jieList[i];
    } else {
      nextJie = jieList[i];
      break;
    }
  }
  const monthIdx = prevJie.monthIndex; // 0=寅月 .. 11=丑月
  const monthStemIdx = positiveMod(getFirstMonthStemIndex(yearStemIdx) + monthIdx, 10);
  const monthBranchIdx = positiveMod(2 + monthIdx, 12);

  // 日柱：1900-01-01=甲戌 基準の日数差
  let hourBranchIdx = 0;
  let nextDayOffset = 0;
  if (hasTime) {
    const hb = hourToBranchIndex(hour!, birthMinute);
    hourBranchIdx = hb.branchIdx;
    nextDayOffset = hb.nextDayOffset;
  }
  const targetDayUtcMs = Date.UTC(year, month - 1, day + nextDayOffset);
  const dayDiff = Math.round((targetDayUtcMs - REF_DAY_UTC_MS) / 86400000);
  const daySexa = positiveMod(REF_SEXAGENARY_IDX + dayDiff, 60);
  const dayStemIdx = daySexa % 10;
  const dayBranchIdx = daySexa % 12;

  const yearStem = HEAVENLY_STEMS[yearStemIdx];
  const yearBranch = EARTHLY_BRANCHES[yearBranchIdx];
  const monthStem = HEAVENLY_STEMS[monthStemIdx];
  const monthBranch = EARTHLY_BRANCHES[monthBranchIdx];
  const dayStem = HEAVENLY_STEMS[dayStemIdx];
  const dayBranch = EARTHLY_BRANCHES[dayBranchIdx];

  const yearPillar = buildPillar('年柱', yearStem, yearBranch, dayStem);
  const monthPillar = buildPillar('月柱', monthStem, monthBranch, dayStem);
  const dayPillar = buildPillar('日柱', dayStem, dayBranch, dayStem);

  let hourPillar: Pillar | null = null;
  if (hasTime) {
    const hourStemIdx = positiveMod(getFirstHourStemIndex(dayStemIdx) + hourBranchIdx, 10);
    hourPillar = buildPillar(
      '時柱',
      HEAVENLY_STEMS[hourStemIdx],
      EARTHLY_BRANCHES[hourBranchIdx],
      dayStem
    );
  }

  const activePillars = hourPillar
    ? [yearPillar, monthPillar, dayPillar, hourPillar]
    : [yearPillar, monthPillar, dayPillar];

  // 五行バランス集計（天干＋地支）
  const elementCounts: Record<Element, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const p of activePillars) {
    elementCounts[p.stemElement] += 1;
    elementCounts[p.branchElement] += 1;
  }
  const totalCount = activePillars.length * 2;
  const elementRatios: Record<Element, number> = {
    木: Math.round((elementCounts.木 / totalCount) * 100),
    火: Math.round((elementCounts.火 / totalCount) * 100),
    土: Math.round((elementCounts.土 / totalCount) * 100),
    金: Math.round((elementCounts.金 / totalCount) * 100),
    水: Math.round((elementCounts.水 / totalCount) * 100),
  };

  const maxVal = Math.max(...ELEMENTS.map((e) => elementCounts[e]));
  const minVal = Math.min(...ELEMENTS.map((e) => elementCounts[e]));
  const strongElements = ELEMENTS.filter((e) => elementCounts[e] === maxVal);
  const weakElements = ELEMENTS.filter((e) => elementCounts[e] === minVal);
  // 同率で不足五行が複数ある場合は、日干を生み助ける印星（相生）やバランスを優先
  const primaryWeakElement = weakElements[0];

  const emptyBranches = getEmptyBranches(dayStem, dayBranch);
  const dayMasterProfile = STEM_INFO[dayStem];
  const dayEl = dayMasterProfile.element;
  const isSupportEl = (el: Element) => el === dayEl || generates(el, dayEl);
  const gotSeason = isSupportEl(monthPillar.branchElement);

  let supportWeight = 0;
  let totalWeight = 0;
  for (const p of activePillars) {
    if (p.label !== '日柱') {
      totalWeight += 10;
      if (isSupportEl(p.stemElement)) supportWeight += 10;
    }
    totalWeight += 14;
    if (isSupportEl(p.branchElement)) supportWeight += 14;
  }
  const supportRatio = totalWeight > 0 ? supportWeight / totalWeight : 0.5;
  const vitalityBonus =
    dayPillar.twelveStage === '長生' ||
    dayPillar.twelveStage === '冠帯' ||
    dayPillar.twelveStage === '建禄' ||
    dayPillar.twelveStage === '帝旺'
      ? 12
      : dayPillar.twelveStage === '沐浴' ||
        dayPillar.twelveStage === '養' ||
        dayPillar.twelveStage === '胎'
      ? 6
      : dayPillar.twelveStage === '衰'
      ? 3
      : 0;
  const strengthScore = Math.max(
    0,
    Math.min(100, Math.round((gotSeason ? 30 : 0) + supportRatio * 58 + vitalityBonus))
  );
  const strengthLevel: DayMasterStrengthLevel =
    strengthScore >= 60 ? '身旺' : strengthScore <= 40 ? '身弱' : '中和';
  const dayMasterStrength: DayMasterStrength =
    strengthLevel === '身旺'
      ? {
          level: '身旺',
          score: strengthScore,
          gotSeason,
          label: '身旺（エネルギー充実・推進力型）',
          summary: `日主「${dayStem}（${dayEl}）」を助ける気（比劫・印星）が強く${gotSeason ? '、月支も味方（得令）している' : ''}ため、自分の意志で環境を切り開く力に優れます。`,
          businessAdvice:
            '身旺タイプはエネルギーを「財（収入・成果）・食傷（発信・創造）・官（社会責任）」へ外向きに流すほど財運が開けます。独立・新規挑戦・積極的な資産活用と好相性です。',
        }
      : strengthLevel === '身弱'
      ? {
          level: '身弱',
          score: strengthScore,
          gotSeason,
          label: '身弱（協調・受容・サポート活用型）',
          summary: `日主「${dayStem}（${dayEl}）」のエネルギーが繊細で、周囲の環境や人の影響を受けやすい傾向があります。無理な単独戦より、仲間・仕組み・知識（印星・比劫）を味方に付けると大きく伸びます。`,
          businessAdvice:
            '身弱タイプは一気に大きなリスクを抱えず、信頼できるパートナー・分散投資・専門資格や学びの蓄積を土台にすると財が安定します。体力・メンタルの余白管理も金運の鍵です。',
        }
      : {
          level: '中和',
          score: strengthScore,
          gotSeason,
          label: '中和（安定均衡・柔軟バランス型）',
          summary: `日主「${dayStem}（${dayEl}）」の勢いが強すぎず弱すぎず、五行のバランスが取れた扱いやすい命式です。攻めと守りを状況に応じて柔軟に切り替えられます。`,
          businessAdvice:
            '中和タイプは極端な勝負を避け、中長期の計画的な積み上げと分散バランスを保つことで安定した財運を築けます。年運の追い風に合わせてギアを上げると効果的です。',
        };

  const mainStar = monthPillar.hiddenTenGod;
  const mainStarInfo = TEN_GOD_INFO[mainStar];
  const hasHadBirthday = refMonth > month || (refMonth === month && refDay >= day);
  const currentAge = Math.max(0, refYear - year - (hasHadBirthday ? 0 : 1));

  // 大運（性別が指定されている場合：10期・約100歳まで）
  let dayun: ShichuResult['dayun'] = null;
  if (gender === 'male' || gender === 'female') {
    const yearIsYang = STEM_INFO[yearStem].polarity === '陽';
    const isForward = (yearIsYang && gender === 'male') || (!yearIsYang && gender === 'female');
    const diffDays = isForward
      ? (nextJie.jst.utcMs - birthUtcMs) / 86400000
      : (birthUtcMs - prevJie.jst.utcMs) / 86400000;
    const rawStart = Math.round(Math.max(0, diffDays) / 3);
    const startAge = Math.min(10, Math.max(1, rawStart));

    const periods: DaYunPeriod[] = [];
    for (let i = 1; i <= 10; i++) {
      const step = isForward ? i : -i;
      const s = HEAVENLY_STEMS[positiveMod(monthStemIdx + step, 10)];
      const b = EARTHLY_BRANCHES[positiveMod(monthBranchIdx + step, 12)];
      const pStart = startAge + (i - 1) * 10;
      const pEnd = pStart + 9;
      periods.push({
        startAge: pStart,
        endAge: pEnd,
        startYear: year + pStart,
        endYear: year + pEnd,
        stem: s,
        branch: b,
        element: STEM_INFO[s].element,
        tenGod: getTenGod(dayStem, s),
        twelveStage: getTwelveStage(dayStem, b),
        isCurrent: currentAge >= pStart && currentAge <= pEnd,
      });
    }

    dayun = {
      direction: isForward ? 'forward' : 'backward',
      directionLabel: isForward ? '順行' : '逆行',
      startAge,
      isBeforeStartAge: currentAge < startAge,
      periods,
    };
  }

  // 年運（基準年〜今後5年：満年齢基準）
  const nenun: NenUnItem[] = [];
  for (let offset = 0; offset <= 5; offset++) {
    const y = referenceYear + offset;
    const sexa = getYearPillarIndex(y);
    const s = HEAVENLY_STEMS[sexa % 10];
    const b = EARTHLY_BRANCHES[sexa % 12];
    nenun.push({
      year: y,
      age: Math.max(0, currentAge + offset),
      stem: s,
      branch: b,
      element: STEM_INFO[s].element,
      tenGod: getTenGod(dayStem, s),
      twelveStage: getTwelveStage(dayStem, b),
      isKuubou: emptyBranches.includes(b),
      isCurrentYear: offset === 0,
    });
  }

  const weakInfo = ELEMENT_INFO[primaryWeakElement];
  const strongNames = strongElements.join('・');
  const stageInfo = TWELVE_STAGE_INFO[dayPillar.twelveStage];

  return {
    input,
    threePillarMode: !hasTime,
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    solarYear,
    jieName: prevJie.name,
    emptyBranches,
    elementCounts,
    elementRatios,
    strongElements,
    weakElements,
    primaryWeakElement,
    dayMasterProfile,
    dayMasterStrength,
    mainStar,
    mainStarInfo,
    currentAge,
    dayun,
    nenun,
    summaries: {
      personality: `${dayMasterProfile.personality} 月支蔵干の中心星である「${mainStar}（${mainStarInfo.short}）」が加わるため、${mainStarInfo.description} また日柱の十二運「${dayPillar.twelveStage}」により、${stageInfo.description}`,
      work: `${dayMasterProfile.workStyle} 中心星「${mainStar}」のテーマである「${mainStarInfo.theme}」を活かせる環境を選ぶと、無理なく評価と成果を伸ばせます。`,
      love: `${dayMasterProfile.loveStyle} 空亡は「${emptyBranches[0]}・${emptyBranches[1]}」です。該当する年や月は焦って大きな決断を下すよりも、自分磨きや基盤づくりに充てると良縁が育ちます。`,
      luckAdvice: `命式の中では「${strongNames}」の気が充実しており、補いたい開運五行は「${primaryWeakElement}」です。ラッキーカラー（${weakInfo.luckyColor}）や方角（${weakInfo.direction}）、そして名前やSNS名で「${primaryWeakElement}」の響き・画数を意識すると全体の調和が高まります。`,
    },
  };
}
