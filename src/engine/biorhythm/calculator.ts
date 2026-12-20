import {
  EARTHLY_BRANCHES,
  HEAVENLY_STEMS,
  STEM_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
  generates,
  getTenGod,
  getTwelveStage,
  type EarthlyBranch,
  type Element,
  type HeavenlyStem,
  type TenGod,
  type TwelveStage,
} from '../shichu/constants';
import type { ShichuResult } from '../shichu/calculator';

export interface FortunePoint {
  id: string;
  label: string;
  shortLabel: string;
  subLabel: string;
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  element: Element;
  tenGod: TenGod;
  twelveStage: TwelveStage;
  isKuubou: boolean;
  isCurrent: boolean;
  score: number; // 15..98
  phaseLabel: '好調・追い風' | '発展・充実' | '安定・調和' | '慎重・調整' | '充電・見直し';
  advice: string;
}

export interface FortuneBiorhythmResult {
  targetYear: number;
  monthly: FortunePoint[];
  yearly: FortunePoint[];
  dayun: FortunePoint[] | null;
}

export interface BiorhythmDay {
  dateStr: string;
  monthDayLabel: string;
  daysSinceBirth: number;
  physical: number; // -100..100 (23日周期)
  emotional: number; // -100..100 (28日周期)
  intellectual: number; // -100..100 (33日周期)
  average: number;
  isReferenceDate: boolean;
  criticalAxes: Array<'身体' | '感情' | '知性'>;
  summary: string;
}

function positiveMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function getYearPillarIndex(solarYear: number): number {
  // 1984年が甲子(0)
  return positiveMod(solarYear - 1984, 60);
}

// 五虎遁元法：年干から寅月（monthIndex=0）の天干インデックスを算出
function getFirstMonthStemIndex(yearStemIdx: number): number {
  return positiveMod((yearStemIdx % 5) * 2 + 2, 10);
}

const TEN_GOD_SCORE_BONUS: Readonly<Record<TenGod, number>> = {
  日主: 6,
  食神: 12,
  正財: 11,
  正官: 11,
  印綬: 10,
  偏財: 8,
  建禄: 0,
  比肩: 6,
  偏印: 5,
  偏官: 4,
  劫財: 3,
  傷官: 3,
} as Record<TenGod, number>;

function getPhaseLabel(score: number, isKuubou: boolean): FortunePoint['phaseLabel'] {
  if (isKuubou && score < 60) return '充電・見直し';
  if (score >= 82) return '好調・追い風';
  if (score >= 68) return '発展・充実';
  if (score >= 54) return '安定・調和';
  if (score >= 42) return '慎重・調整';
  return '充電・見直し';
}

function buildAdvice(
  tenGod: TenGod,
  stage: TwelveStage,
  element: Element,
  isKuubou: boolean,
  shichu: ShichuResult
): string {
  const tg = TEN_GOD_INFO[tenGod];
  const st = TWELVE_STAGE_INFO[stage];
  const elementNote =
    element === shichu.primaryWeakElement
      ? `不足五行「${element}」が巡るため、気持ちと環境のバランスが整いやすい好機です。`
      : '';

  if (isKuubou) {
    return `空亡（充電期）にあたるため、大きな新規契約や急な方向転換は急がず、学び・整理・体調管理を優先しましょう。「${tenGod}（${tg.short}）」の力を内面を磨く方向へ使うと次の発展期に大きく活きます。${elementNote}`;
  }
  return `「${tenGod}（${tg.short}）」のテーマである「${tg.theme}」と、十二運「${stage}（${st.short}）」の勢いが重なる時期です。${elementNote}`;
}

export function calculateFortuneScore(
  shichu: ShichuResult,
  stem: HeavenlyStem,
  _branch: EarthlyBranch,
  tenGod: TenGod,
  twelveStage: TwelveStage,
  isKuubou: boolean
): number {
  const energy = TWELVE_STAGE_INFO[twelveStage].energy; // 1..12
  const tgBonus = TEN_GOD_SCORE_BONUS[tenGod] ?? 5;
  const stemElement = STEM_INFO[stem].element;
  const elemBonus =
    stemElement === shichu.primaryWeakElement
      ? 10
      : generates(stemElement, shichu.primaryWeakElement)
      ? 4
      : 0;
  const kuubouPenalty = isKuubou ? -14 : 0;

  return clamp(44 + energy * 2.1 + tgBonus + elemBonus + kuubouPenalty, 15, 98);
}

export function calculateFortuneBiorhythm(
  shichu: ShichuResult,
  options: { targetYear: number; currentYear: number; currentMonth: number }
): FortuneBiorhythmResult {
  const { targetYear, currentYear, currentMonth } = options;
  const dayStem = shichu.dayPillar.stem;
  const emptyBranches = shichu.emptyBranches;

  // 1. 月運（targetYear の1月〜12月）
  // 1月は前年丑月（節気上の前年）、2〜12月は当年寅〜子月（近似・月運グラフ用）
  const monthly: FortunePoint[] = [];
  for (let m = 1; m <= 12; m++) {
    const solarYear = m === 1 ? targetYear - 1 : targetYear;
    const yearSexa = getYearPillarIndex(solarYear);
    const yearStemIdx = yearSexa % 10;
    const monthIdx = m === 1 ? 11 : m - 2; // 0=寅(2月) .. 11=丑(1月)
    const stem = HEAVENLY_STEMS[positiveMod(getFirstMonthStemIndex(yearStemIdx) + monthIdx, 10)];
    const branch = EARTHLY_BRANCHES[positiveMod(2 + monthIdx, 12)];
    const element = STEM_INFO[stem].element;
    const tenGod = getTenGod(dayStem, stem);
    const twelveStage = getTwelveStage(dayStem, branch);
    const isKuubou = emptyBranches.includes(branch);
    const score = calculateFortuneScore(shichu, stem, branch, tenGod, twelveStage, isKuubou);

    monthly.push({
      id: `m-${targetYear}-${m}`,
      label: `${targetYear}年${m}月`,
      shortLabel: `${m}月`,
      subLabel: `${stem}${branch}`,
      stem,
      branch,
      element,
      tenGod,
      twelveStage,
      isKuubou,
      isCurrent: targetYear === currentYear && m === currentMonth,
      score,
      phaseLabel: getPhaseLabel(score, isKuubou),
      advice: buildAdvice(tenGod, twelveStage, element, isKuubou, shichu),
    });
  }

  // 2. 年運（currentYear - 1 〜 currentYear + 10 の12年間・十二支一巡）
  const yearly: FortunePoint[] = [];
  const birthYear = shichu.input.year;
  for (let offset = -1; offset <= 10; offset++) {
    const y = currentYear + offset;
    const age = Math.max(0, y - birthYear);
    const sexa = getYearPillarIndex(y);
    const stem = HEAVENLY_STEMS[sexa % 10];
    const branch = EARTHLY_BRANCHES[sexa % 12];
    const element = STEM_INFO[stem].element;
    const tenGod = getTenGod(dayStem, stem);
    const twelveStage = getTwelveStage(dayStem, branch);
    const isKuubou = emptyBranches.includes(branch);
    const score = calculateFortuneScore(shichu, stem, branch, tenGod, twelveStage, isKuubou);

    yearly.push({
      id: `y-${y}`,
      label: `${y}年（${age}歳）`,
      shortLabel: `'${String(y).slice(-2)}`,
      subLabel: `${stem}${branch}`,
      stem,
      branch,
      element,
      tenGod,
      twelveStage,
      isKuubou,
      isCurrent: y === currentYear,
      score,
      phaseLabel: getPhaseLabel(score, isKuubou),
      advice: buildAdvice(tenGod, twelveStage, element, isKuubou, shichu),
    });
  }

  // 3. 大運（8期・約80年）
  const dayun: FortunePoint[] | null = shichu.dayun
    ? shichu.dayun.periods.map((p) => {
        const isKuubou = emptyBranches.includes(p.branch);
        const score = calculateFortuneScore(
          shichu,
          p.stem,
          p.branch,
          p.tenGod,
          p.twelveStage,
          isKuubou
        );
        return {
          id: `d-${p.startAge}`,
          label: `${p.startAge}〜${p.endAge}歳`,
          shortLabel: `${p.startAge}歳〜`,
          subLabel: `${p.stem}${p.branch}`,
          stem: p.stem,
          branch: p.branch,
          element: p.element,
          tenGod: p.tenGod,
          twelveStage: p.twelveStage,
          isKuubou,
          isCurrent: p.isCurrent,
          score,
          phaseLabel: getPhaseLabel(score, isKuubou),
          advice: buildAdvice(p.tenGod, p.twelveStage, p.element, isKuubou, shichu),
        };
      })
    : null;

  return { targetYear, monthly, yearly, dayun };
}

function formatDateStr(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculatePhysicalBiorhythm(
  birth: { year: number; month: number; day: number },
  refDate: { year: number; month: number; day: number },
  halfSpanDays = 15
): BiorhythmDay[] {
  const birthMs = Date.UTC(birth.year, birth.month - 1, birth.day);
  const refMs = Date.UTC(refDate.year, refDate.month - 1, refDate.day);
  const result: BiorhythmDay[] = [];

  for (let delta = -halfSpanDays; delta <= halfSpanDays; delta++) {
    const targetMs = refMs + delta * 86400000;
    const d = new Date(targetMs);
    const daysSinceBirth = Math.round((targetMs - birthMs) / 86400000);

    const physical = clamp(Math.sin((2 * Math.PI * daysSinceBirth) / 23) * 100, -100, 100);
    const emotional = clamp(Math.sin((2 * Math.PI * daysSinceBirth) / 28) * 100, -100, 100);
    const intellectual = clamp(Math.sin((2 * Math.PI * daysSinceBirth) / 33) * 100, -100, 100);
    const average = Math.round((physical + emotional + intellectual) / 3);

    const criticalAxes: BiorhythmDay['criticalAxes'] = [];
    if (Math.abs(physical) <= 12) criticalAxes.push('身体');
    if (Math.abs(emotional) <= 12) criticalAxes.push('感情');
    if (Math.abs(intellectual) <= 12) criticalAxes.push('知性');

    let summary = '';
    if (criticalAxes.length >= 2) {
      summary = `「${criticalAxes.join('・')}」が同時に転換日（0％付近）にあたる注意日です。無理な予定を詰め込まず、確認作業と休息を丁寧に取りましょう。`;
    } else if (criticalAxes.length === 1) {
      summary = `「${criticalAxes[0]}」が転換日（揺らぎやすい日）です。焦らずひと呼吸おいて進めると、トラブルを防いで穏やかに過ごせます。`;
    } else if (average >= 40) {
      summary = '身体・感情・知性の調和がとても良い高調日です。新しい挑戦・発信・大事な打ち合わせに前向きに取り組むと成果が伸びます。';
    } else if (average <= -35) {
      summary = '心身ともに充電を促す低調日です。無理にペースを上げず、睡眠・整理・インプットに充てることで次の高調期へ力を蓄えられます。';
    } else {
      summary = '大きな波の少ない安定した一日です。コツコツ進める日常タスクや、強みの高い項目を活かした活動がスムーズに運びます。';
    }

    result.push({
      dateStr: formatDateStr(d),
      monthDayLabel: `${d.getUTCMonth() + 1}/${d.getUTCDate()}`,
      daysSinceBirth,
      physical,
      emotional,
      intellectual,
      average,
      isReferenceDate: delta === 0,
      criticalAxes,
      summary,
    });
  }

  return result;
}
