import {
  STEM_COMBINATIONS,
  BRANCH_HARMONIES,
  BRANCH_SANHE,
  BRANCH_CLASHES,
  ELEMENTS,
  generates,
  controls,
  type Element,
} from '../shichu/constants';
import type { ShichuResult } from '../shichu/calculator';
import type { SeimeiResult } from '../seimei/calculator';

export interface CompatibilityAxis {
  key: 'stem' | 'elements' | 'branch' | 'seimei';
  label: string;
  score: number; // 0..100
  badge: string;
  detail: string;
}

export interface CompatibilityResult {
  totalScore: number;
  grade: '最高のご縁' | '良縁・好相性' | '調和・安定' | '刺激と学び' | '歩み寄りが鍵';
  headline: string;
  isKangou: boolean;
  axes: CompatibilityAxis[];
  advice: {
    love: string;
    work: string;
    friendship: string;
  };
}

function pairMatches<T extends string>(
  a: T,
  b: T,
  list: ReadonlyArray<readonly [T, T, ...unknown[]]>
): boolean {
  return list.some((p) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
}

export function calculateCompatibility(
  aShichu: ShichuResult,
  bShichu: ShichuResult,
  aSeimei?: SeimeiResult | null,
  bSeimei?: SeimeiResult | null
): CompatibilityResult {
  const aStem = aShichu.dayPillar.stem;
  const bStem = bShichu.dayPillar.stem;
  const aElem = aShichu.dayMasterProfile.element;
  const bElem = bShichu.dayMasterProfile.element;

  // 1. 日干の相性
  const kangouEntry = STEM_COMBINATIONS.find(
    ([x, y]) => (x === aStem && y === bStem) || (x === bStem && y === aStem)
  );
  const isKangou = Boolean(kangouEntry);

  let stemScore = 66;
  let stemBadge = '調和';
  let stemDetail = '';

  if (kangouEntry) {
    stemScore = 96;
    stemBadge = `干合（${kangouEntry[2]}化）`;
    stemDetail = `「${aStem}」と「${bStem}」は強い引力で結ばれる「干合」の組み合わせです。自然と波長が合い、互いに深い影響と安心感を与え合う特別なご縁です。`;
  } else if (generates(aElem, bElem) || generates(bElem, aElem)) {
    const giver = generates(aElem, bElem) ? 'あなた' : 'お相手';
    stemScore = 85;
    stemBadge = '相生（育み）';
    stemDetail = `「${aStem}（${aElem}）」と「${bStem}（${bElem}）」は相生の好関係。${giver}が相手の才能や運気を自然に引き出し、共に成長しやすい温かな縁です。`;
  } else if (aElem === bElem) {
    stemScore = 76;
    stemBadge = '比和（共鳴）';
    stemDetail = `同じ「${aElem}」の気質を持つ同士。言葉にしなくても価値観を理解しやすい反面、意地を張ると平行線になりやすいため、役割分担が円満の鍵です。`;
  } else if (controls(aElem, bElem) || controls(bElem, aElem)) {
    stemScore = 58;
    stemBadge = '相剋（刺激）';
    stemDetail = `「${aElem}」と「${bElem}」は互いに異なる視点で刺激を与え合う関係です。最初は違いに戸惑っても、相手の強みを敬うことで自分の器が大きく広がります。`;
  }

  // 2. 五行の相互補完度
  let complementCount = 0;
  for (const el of ELEMENTS) {
    if (aShichu.weakElements.includes(el) && bShichu.strongElements.includes(el)) {
      complementCount += 1;
    }
    if (bShichu.weakElements.includes(el) && aShichu.strongElements.includes(el)) {
      complementCount += 1;
    }
  }
  const elemScore = Math.min(96, 60 + complementCount * 16);
  const elemBadge = complementCount >= 2 ? '相互補完◎' : complementCount === 1 ? '補い合い○' : '同質傾向';
  const elemDetail =
    complementCount >= 2
      ? 'お互いに相手が不足している五行を豊かに持っているため、一緒にいることで不思議と気力が整い、運気の底上げが期待できる理想のバランスです。'
      : complementCount === 1
      ? '一方がもう一方の不足五行を補う関係にあります。強みを活かし合うことで、一人では成し得ない安定した成果を生み出せます。'
      : '似た五行の傾きを持つため、同じ景色を心地よく共有できる関係です。新しい風を入れたいときは「木・火・土・金・水」のうち共通して少ない気を意識して補うと吉。';

  // 3. 日支の相性
  const aBranch = aShichu.dayPillar.branch;
  const bBranch = bShichu.dayPillar.branch;
  const isShigou = pairMatches(aBranch, bBranch, BRANCH_HARMONIES);
  const sanhe = BRANCH_SANHE.find(
    (g) => (g[0] === aBranch || g[1] === aBranch || g[2] === aBranch) && (g[0] === bBranch || g[1] === bBranch || g[2] === bBranch) && aBranch !== bBranch
  );
  const isClash = pairMatches(aBranch, bBranch, BRANCH_CLASHES);

  let branchScore = 70;
  let branchBadge = '平穏';
  let branchDetail = `日支「${aBranch}」と「${bBranch}」は穏やかな関係です。生活リズムや心地よい距離感を丁寧に話し合うことで、長く信頼を築けます。`;

  if (isShigou) {
    branchScore = 94;
    branchBadge = '支合（親密）';
    branchDetail = `日支「${aBranch}」と「${bBranch}」が支合する大変親密な組み合わせです。日常の空気感がしっくり馴染み、一緒に過ごす時間が心の癒やしになります。`;
  } else if (sanhe) {
    branchScore = 88;
    branchBadge = `半会（${sanhe[3]}局）`;
    branchDetail = `日支「${aBranch}」と「${bBranch}」は三合の仲間同士。同じ目標に向かって協力すると、想像以上の推進力と発展が生まれます。`;
  } else if (isClash) {
    branchScore = 52;
    branchBadge = '対冲（変化）';
    branchDetail = `日支「${aBranch}」と「${bBranch}」は向かい合う「冲」の配置です。価値観の違いや急な変化が起きやすい一方、停滞を打ち破る起爆剤にもなります。適度な距離感と感謝の言葉が大切です。`;
  }

  // 4. 姓名判断の相性（未入力時は四柱推命ベースで中立評価）
  let seimeiScore = 72;
  let seimeiBadge = '未入力';
  let seimeiDetail = 'お相手の本名を入力すると、人格・総格の五行相性と画数の釣り合いからも詳しく相性を鑑定できます。';

  if (aSeimei && bSeimei) {
    const aJinE: Element = aSeimei.dominantElements[0];
    const bJinE: Element = bSeimei.dominantElements[0];
    const gridAvg = Math.round((aSeimei.overallScore + bSeimei.overallScore) / 2);
    let harmonyBonus = 0;
    if (generates(aJinE, bJinE) || generates(bJinE, aJinE)) {
      harmonyBonus = 12;
      seimeiBadge = '相生の名縁';
    } else if (aJinE === bJinE) {
      harmonyBonus = 6;
      seimeiBadge = '調和の名縁';
    } else if (controls(aJinE, bJinE) || controls(bJinE, aJinE)) {
      harmonyBonus = -4;
      seimeiBadge = '対比の名縁';
    } else {
      harmonyBonus = 4;
      seimeiBadge = '均衡';
    }
    seimeiScore = Math.max(40, Math.min(98, Math.round(gridAvg * 0.9 + harmonyBonus)));
    seimeiDetail = `あなた（総格${aSeimei.fiveGrids.soukaku.strokes}画・${aSeimei.fiveGrids.soukaku.kaku.rank}／主五行${aJinE}）とお相手（総格${bSeimei.fiveGrids.soukaku.strokes}画・${bSeimei.fiveGrids.soukaku.kaku.rank}／主五行${bJinE}）の姓名バランスは「${seimeiBadge}」です。`;
  }

  const totalScore = Math.round(
    stemScore * 0.34 + elemScore * 0.24 + branchScore * 0.24 + seimeiScore * 0.18
  );

  let grade: CompatibilityResult['grade'] = '調和・安定';
  if (totalScore >= 86) grade = '最高のご縁';
  else if (totalScore >= 76) grade = '良縁・好相性';
  else if (totalScore >= 66) grade = '調和・安定';
  else if (totalScore >= 56) grade = '刺激と学び';
  else grade = '歩み寄りが鍵';

  const headline = isKangou
    ? `稀なる「干合」で惹き合う、深い絆の相性（${totalScore}点）`
    : `${grade} — 先天運と名の調和度 ${totalScore}点`;

  return {
    totalScore,
    grade,
    headline,
    isKangou,
    axes: [
      { key: 'stem', label: '日干（魂の波長）', score: stemScore, badge: stemBadge, detail: stemDetail },
      { key: 'elements', label: '五行の補い合い', score: elemScore, badge: elemBadge, detail: elemDetail },
      { key: 'branch', label: '日支（日常の相性）', score: branchScore, badge: branchBadge, detail: branchDetail },
      { key: 'seimei', label: '姓名（社会と名の縁）', score: seimeiScore, badge: seimeiBadge, detail: seimeiDetail },
    ],
    advice: {
      love: isKangou || isShigou
        ? '言葉を重ねずとも自然と通じ合いやすい関係です。安心感に甘えすぎず、節目ごとに感謝と愛情を形にして伝えると、歳月とともに絆がさらに深まります。'
        : isClash
        ? 'お互いの自由と一人の時間を尊重することで魅力が長続きします。意見がぶつかったらその場で結論を急がず、一晩置いて穏やかに語り合うのが秘訣です。'
        : '相手の「らしさ」を認める小さな声かけが信頼を育てます。共通の楽しみや季節の行事を一緒に計画すると、心の距離が自然と近づきます。',
      work:
        complementCount >= 1 || sanhe
          ? '得意分野と苦手な領域を明確に分担すると、大きな相乗効果を生み出せる頼もしいパートナーです。企画役と仕上げ役のように役割を決めると成果が加速します。'
          : '似た感性を活かして方向性を揃えやすい一方、盲点も似やすい組み合わせです。大事な判断の前にはチェックリストや第三者の視点を取り入れると万全です。',
      friendship:
        stemScore >= 76
          ? '自然体でいられる心地よいご縁。頻繁に会えなくても、ふとした連絡で一気に空気が温まる長く続く間柄になりやすいでしょう。'
          : '自分とは異なる世界観を教えてくれる貴重な友人です。違いを「面白い」と楽しむ姿勢が、互いの視野を豊かに広げてくれます。',
    },
  };
}
