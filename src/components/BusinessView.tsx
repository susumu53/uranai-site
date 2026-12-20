import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ELEMENT_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
} from '../engine/shichu/constants';
import type { ShichuResult } from '../engine/shichu/calculator';
import type { SeimeiResult } from '../engine/seimei/calculator';
import type { KanjiMode } from '../engine/seimei/strokes';
import { STOCK_CATALOG, type StockCatalogItem, type StockMarket } from '../data/stockCatalog';
import { parseJpxCompactData, type JpxCompactData } from '../data/sector33Mapping';
import {
  calculateBusinessFortune,
  type BusinessStance,
} from '../engine/business/calculator';
import {
  calculateStockCompatibility,
  evaluateCustomStockName,
  selectRecommendedStocks,
  type StockMatchTier,
} from '../engine/business/stocks';
import { HankoBadge } from './HankoBadge';
import { ShareBar } from './ShareBar';
import { TermMeaningModal, type SelectedTerm } from './TermMeaningModal';

interface BusinessViewProps {
  shichu: ShichuResult;
  seimei: SeimeiResult | null;
  kanjiMode: KanjiMode;
}

const STANCE_PILL_CLASS: Record<BusinessStance, string> = {
  '拡大・攻め期': 'pill--vermilion',
  '収益回収期': 'pill--wood',
  '種まき・企画期': 'pill--indigo',
  '守り・基盤整備': '',
};

const MATCH_TIER_META: Record<StockMatchTier, { label: string; className: string }> = {
  S: { label: 'S 特選', className: 'pill pill--vermilion' },
  A: { label: 'A 強相性', className: 'pill pill--wood' },
  B: { label: 'B 良相性', className: 'pill pill--indigo' },
  C: { label: 'C 標準', className: 'pill' },
};

const PAGE_SIZE = 24;

function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed * 1103515245 + 12345) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function BusinessView({ shichu, seimei, kanjiMode }: BusinessViewProps) {
  const stockCheckRef = useRef<HTMLDivElement | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<SelectedTerm | null>(null);

  // JPX全上場約3,696社の非同期ロード（完了前は内蔵50銘柄で即座に表示）
  const [jpxState, setJpxState] = useState<{
    universe: readonly StockCatalogItem[];
    asOf: string | null;
    loaded: boolean;
  }>({
    universe: STOCK_CATALOG,
    asOf: null,
    loaded: false,
  });

  useEffect(() => {
    let active = true;
    fetch('./data/jpx-stocks.json')
      .then((res) => (res.ok ? (res.json() as Promise<JpxCompactData>) : null))
      .then((json) => {
        if (!active || !json || !Array.isArray(json.rows) || json.rows.length === 0) return;
        const parsed = parseJpxCompactData(json);
        setJpxState({ universe: parsed, asOf: json.asOf || null, loaded: true });
      })
      .catch(() => {
        // 取得失敗時は内蔵50銘柄にフォールバック
      });
    return () => {
      active = false;
    };
  }, []);

  const [marketFilter, setMarketFilter] = useState<'all' | StockMarket>('all');
  const [stockFilter, setStockFilter] = useState<
    'recommended' | 'hiddenStar' | 'wealth' | 'support' | 'all'
  >('recommended');
  const [daikichiOnly, setDaikichiOnly] = useState(false);
  const [stockQuery, setStockQuery] = useState('');
  const [pickupSeed, setPickupSeed] = useState(0); // 0=スコア・規模順、1+=ランダム再発見
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [customCompany, setCustomCompany] = useState('トヨタ自動車');

  const fortune = useMemo(
    () => calculateBusinessFortune(shichu, seimei),
    [shichu, seimei]
  );

  const stockCompat = useMemo(
    () => calculateStockCompatibility(shichu, kanjiMode, jpxState.universe),
    [shichu, kanjiMode, jpxState.universe]
  );

  const customStockEval = useMemo(
    () => evaluateCustomStockName(customCompany, kanjiMode, shichu),
    [customCompany, kanjiMode, shichu]
  );

  // フィルター条件・市場・大吉・検索語をすべて適用したリスト
  const filteredStocks = useMemo(() => {
    let list = stockCompat.allStocks;

    if (marketFilter !== 'all') {
      list = list.filter((s) => s.market === marketFilter);
    }

    if (daikichiOnly) {
      list = list.filter((s) => s.nameRank === '大吉');
    }

    const q = stockQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.code.includes(q) ||
          s.sector.toLowerCase().includes(q) ||
          s.styleTag.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q)
      );
    }

    if (stockFilter === 'hiddenStar') {
      list = list.filter((s) => s.matchedHiddenStars.length > 0);
    } else if (stockFilter === 'wealth') {
      list = list.filter((s) => s.element === stockCompat.wealthElement);
    } else if (stockFilter === 'support') {
      list = list.filter((s) => s.element === stockCompat.supportElement);
    } else if (stockFilter === 'recommended') {
      if (pickupSeed > 0) {
        const pool = list.slice(0, Math.min(60, list.length));
        return seededShuffle(pool, pickupSeed).slice(0, PAGE_SIZE);
      }
      return selectRecommendedStocks(list, { minCount: 12, maxCount: 30 });
    }

    if (pickupSeed > 0) {
      // 上位候補プール（最大200社）から決定論的にシャッフルし、隠れた優良株も再発見
      const pool = list.slice(0, Math.min(200, list.length));
      return seededShuffle(pool, pickupSeed);
    }

    return list;
  }, [stockCompat, marketFilter, stockFilter, daikichiOnly, stockQuery, pickupSeed]);

  const displayedStocks = useMemo(
    () => filteredStocks.slice(0, visibleCount),
    [filteredStocks, visibleCount]
  );

  const resetPaging = () => setVisibleCount(PAGE_SIZE);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* ① 金運・ビジネス総合鑑定書 */}
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">金運事業書</span>
            <span className="vertical-title__sub">財と仕事</span>
          </div>

          <div>
            <div className="hero-certificate">
              <div>
                <p className="hero-eyebrow">
                  金運・ビジネス特化鑑定 ／ 財の五行：{fortune.wealthElement}（我剋者為財）
                </p>
                <h2 className="hero-headline">{fortune.archetype.title}</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6, marginBottom: 4 }}>
                  <span
                    className={`pill ${
                      fortune.dayMasterStrength.level === '身旺'
                        ? 'pill--vermilion'
                        : fortune.dayMasterStrength.level === '身弱'
                        ? 'pill--indigo'
                        : 'pill--wood'
                    }`}
                  >
                    {fortune.dayMasterStrength.level}（{fortune.dayMasterStrength.score}点）
                  </span>
                  <span className="pill">{fortune.dayMasterStrength.gotSeason ? '得令' : '調和型'}</span>
                </div>
                <p className="muted-note" style={{ marginTop: 4, fontSize: '0.92rem' }}>
                  {fortune.archetype.tagline}
                </p>
              </div>
              <div className="score-seal-group">
                <div className="score-circle">
                  <span className="score-circle__value">{fortune.overallScore}</span>
                  <span className="score-circle__label">金運総合</span>
                </div>
                <HankoBadge
                  rank={fortune.overallRank}
                  size="lg"
                  solid={fortune.overallRank === '大吉'}
                />
              </div>
            </div>

            {/* 4指標バー */}
            <h3 className="section-heading">金運・ビジネス 4指標バランス</h3>
            <div className="metric-bars" style={{ marginBottom: 20 }}>
              {[
                { label: '稼ぐ力（収入運）', value: fortune.metrics.earning },
                { label: '築く力（蓄財運）', value: fortune.metrics.saving },
                { label: '伸ばす力（事業・独立運）', value: fortune.metrics.leadership },
                { label: '引き寄せる力（人脈・信用運）', value: fortune.metrics.network },
              ].map((m) => (
                <div key={m.label}>
                  <div className="metric-bar__head">
                    <span>{m.label}</span>
                    <strong style={{ color: 'var(--indigo)' }}>{m.value}点</strong>
                  </div>
                  <div className="metric-bar__track">
                    <div className="metric-bar__fill" style={{ width: `${m.value}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* 勝ちパターン & 適職 */}
            <div className="two-col" style={{ marginBottom: 18 }}>
              <div className="kantei-frame--subtle">
                <h3 className="section-heading">あなたに合う収益モデル・強み</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: 8 }}>
                  <strong>収益モデル：</strong>
                  {fortune.archetype.revenueModel}
                </p>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  {fortune.archetype.strength}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  {fortune.archetype.suitableFields.map((field) => (
                    <span key={field} className="pill pill--indigo">
                      {field}
                    </span>
                  ))}
                </div>
              </div>

              <div className="kantei-frame--subtle">
                <h3 className="section-heading">財の五行と開運アクション</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  <button
                    type="button"
                    className="pill"
                    style={{
                      color: fortune.wealthElementInfo.color,
                      borderColor: fortune.wealthElementInfo.color,
                      backgroundColor: fortune.wealthElementInfo.bgColor,
                      cursor: 'pointer',
                    }}
                    onClick={() =>
                      setSelectedTerm({
                        kind: 'element',
                        element: fortune.wealthElement,
                        context: '財の五行（お金・成果を司る気）',
                      })
                    }
                  >
                    財の五行：{fortune.wealthElement}（{fortune.wealthElementInfo.luckyColor}）
                  </button>
                  <button
                    type="button"
                    className="pill"
                    style={{
                      color: fortune.weakElementInfo.color,
                      borderColor: fortune.weakElementInfo.color,
                      backgroundColor: fortune.weakElementInfo.bgColor,
                      cursor: 'pointer',
                    }}
                    onClick={() =>
                      setSelectedTerm({
                        kind: 'element',
                        element: fortune.weakElement,
                        context: '命式の不足五行（調和の気）',
                      })
                    }
                  >
                    不足五行：{fortune.weakElement}（{fortune.weakElementInfo.luckyColor}）
                  </button>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  <strong>注意すべき落とし穴：</strong>
                  {fortune.archetype.pitfall}
                </p>
              </div>
            </div>

            <div className="kantei-frame--tint">
              <h3 className="section-heading">金運・事業運を高める具体策</h3>
              <ol className="action-list">
                {fortune.wealthActions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
              {fortune.seimeiBusinessSummary && (
                <p
                  style={{
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px dashed var(--border-gold)',
                    fontSize: '0.9rem',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <strong>本名（姓名判断）からの見立て：</strong>
                  {fortune.seimeiBusinessSummary}
                </p>
              )}
            </div>

            <ShareBar
              title="この金運・相性銘柄の結果をシェア"
              shareText={`【天命堂】金運タイプ「${fortune.archetype.title}」（${fortune.dayMasterStrength.level}・財の五行：${fortune.wealthElement}）／東証${stockCompat.totalUniverseCount.toLocaleString()}社から占術相性トップ：${stockCompat.recommendedStocks
                .slice(0, 3)
                .map((s) => `${s.name}(${s.matchScore}点)`)
                .join('・')} #天命堂 #四柱推命`}
              hashPath="#business"
            />
          </div>
        </div>
      </article>

      {/* ② ビジネスの攻め時・守り時 */}
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">攻守の時期</span>
            <span className="vertical-title__sub">今後6年</span>
          </div>

          <div>
            <h2 className="section-heading">ビジネスの攻め時・守り時（年運カレンダー）</h2>
            <p className="section-sub">
              投資・新規事業・独立・価格改定・守りの基盤整備など、今後6年間の最適なビジネス判断の目安です。
              <strong>干支・通変星・十二運</strong> をクリックすると意味も確認できます。
            </p>

            {fortune.currentDayunBusiness && (
              <div className="kantei-frame--tint" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="pill pill--vermilion">現在の大運（10年の主題）</span>
                  <strong>{fortune.currentDayunBusiness.label}</strong>
                  <button
                    type="button"
                    className="term-trigger term-trigger--inline"
                    style={{ fontWeight: 700 }}
                    onClick={() =>
                      setSelectedTerm({
                        kind: 'kanshi',
                        stem: fortune.currentDayunBusiness!.stem,
                        branch: fortune.currentDayunBusiness!.branch,
                        context: `現在の大運 ${fortune.currentDayunBusiness!.label}`,
                      })
                    }
                  >
                    {fortune.currentDayunBusiness.stem}
                    {fortune.currentDayunBusiness.branch}
                  </button>
                  <button
                    type="button"
                    className="term-trigger term-trigger--inline"
                    onClick={() =>
                      setSelectedTerm({
                        kind: 'tenGod',
                        tenGod: fortune.currentDayunBusiness!.tenGod,
                        context: '現在の大運',
                      })
                    }
                  >
                    {fortune.currentDayunBusiness.tenGod}
                  </button>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  {fortune.currentDayunBusiness.summary}
                </p>
              </div>
            )}

            <div className="biz-year-grid">
              {fortune.yearlyPlan.map((p) => {
                const ctx = `ビジネス年運 ${p.year}年（満${p.age}歳）`;
                return (
                  <div
                    key={p.year}
                    className={`biz-year-card ${p.isCurrentYear ? 'biz-year-card--current' : ''}`}
                  >
                    <div className="biz-year-card__head">
                      <div>
                        <strong style={{ fontSize: '1.05rem' }}>
                          {p.year}年（{p.age}歳）
                        </strong>
                        {p.isCurrentYear && (
                          <span className="pill pill--indigo" style={{ marginLeft: 6 }}>
                            今年
                          </span>
                        )}
                      </div>
                      <span className={`pill ${STANCE_PILL_CLASS[p.stance]}`}>{p.stance}</span>
                    </div>

                    <div className="biz-year-card__terms">
                      <button
                        type="button"
                        className="term-trigger term-trigger--inline"
                        style={{ fontWeight: 700 }}
                        onClick={() =>
                          setSelectedTerm({
                            kind: 'kanshi',
                            stem: p.stem,
                            branch: p.branch,
                            context: ctx,
                          })
                        }
                      >
                        {p.stem}
                        {p.branch}
                      </button>
                      <button
                        type="button"
                        className="term-trigger term-trigger--inline"
                        style={{ color: ELEMENT_INFO[p.element].color, fontWeight: 700 }}
                        onClick={() =>
                          setSelectedTerm({ kind: 'element', element: p.element, context: ctx })
                        }
                      >
                        {p.element}
                      </button>
                      <button
                        type="button"
                        className="term-trigger term-trigger--inline"
                        onClick={() =>
                          setSelectedTerm({ kind: 'tenGod', tenGod: p.tenGod, context: ctx })
                        }
                      >
                        {p.tenGod}（{TEN_GOD_INFO[p.tenGod].short}）
                      </button>
                      <button
                        type="button"
                        className="term-trigger term-trigger--inline"
                        onClick={() =>
                          setSelectedTerm({ kind: 'twelveStage', stage: p.twelveStage, context: ctx })
                        }
                      >
                        {p.twelveStage}（{TWELVE_STAGE_INFO[p.twelveStage].short}）
                      </button>
                    </div>

                    <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', lineHeight: 1.58 }}>
                      {p.action}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </article>

      {/* ③ 東証全上場銘柄 × 五行 × 蔵干通変星 × 社名81数霊 */}
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">相性銘柄考</span>
            <span className="vertical-title__sub">全上場対応</span>
          </div>

          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                五行相性セクター ＆ 東証全上場銘柄 相性鑑定
              </h2>
              <span className={`pill ${jpxState.loaded ? 'pill--vermilion' : 'pill--indigo'}`}>
                {jpxState.loaded
                  ? `東証全上場 ${stockCompat.totalUniverseCount.toLocaleString()}社（JPX ${jpxState.asOf ?? ''}基準）`
                  : `代表 ${stockCompat.totalUniverseCount}社（全銘柄読込中…）`}
              </span>
            </div>

            <div className="disclaimer-box">
              <strong>【免責事項・ご利用上の注意】</strong>
              本コーナーはJPX公式「東証上場銘柄一覧」と四柱推命の五行・蔵干通変星・社名画数を用いた<strong>占術エンタメ（相性・縁起診断）</strong>であり、特定銘柄の売買推奨・投資助言ではありません。実際の株価・業績情報は含まず、投資判断は必ずご自身の責任にて行ってください。
            </div>

            {/* 投資スタイル適性 */}
            <div className="kantei-frame--tint" style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className="pill pill--vermilion">投資スタイル適性</span>
                <strong style={{ fontSize: '1.08rem' }}>{stockCompat.investmentStyle.title}</strong>
                <span className="pill">目安期間：{stockCompat.investmentStyle.holdingHorizon}</span>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: 6 }}>
                {stockCompat.investmentStyle.approach}
              </p>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                <strong>今年のスタンス：</strong>
                {stockCompat.investmentStyle.timingAdvice}
              </p>
            </div>

            {/* 相性セクター2カード */}
            <div className="two-col" style={{ marginBottom: 16 }}>
              <div className="kantei-frame--subtle">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <span
                    className="pill"
                    style={{
                      color: ELEMENT_INFO[stockCompat.wealthElement].color,
                      borderColor: ELEMENT_INFO[stockCompat.wealthElement].color,
                      backgroundColor: ELEMENT_INFO[stockCompat.wealthElement].bgColor,
                    }}
                  >
                    財の五行：{stockCompat.wealthElement}
                  </span>
                  <strong>{stockCompat.wealthSector.sectorSummary}</strong>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                  {stockCompat.wealthSector.description}
                </p>
              </div>
              <div className="kantei-frame--subtle">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <span
                    className="pill"
                    style={{
                      color: ELEMENT_INFO[stockCompat.supportElement].color,
                      borderColor: ELEMENT_INFO[stockCompat.supportElement].color,
                      backgroundColor: ELEMENT_INFO[stockCompat.supportElement].bgColor,
                    }}
                  >
                    補完五行：{stockCompat.supportElement}
                  </span>
                  <strong>{stockCompat.supportSector.sectorSummary}</strong>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                  {stockCompat.supportSector.description}
                </p>
              </div>
            </div>

            {/* 蔵干通変星からみた相性銘柄の傾向 */}
            <div className="kantei-frame--subtle" style={{ marginBottom: 16 }}>
              <h3 className="sub-heading">
                あなたの蔵干通変星からみた相性銘柄の傾向
              </h3>
              <p className="muted-note" style={{ marginBottom: 10 }}>
                命式の内面に宿る「蔵干通変星（特に月柱の中心星）」が共鳴しやすい企業タイプです。星の名前をクリックすると意味が開きます。
              </p>
              <div className="star-guide-grid">
                {stockCompat.hiddenTenGodProfiles.map((prof) => (
                  <div
                    key={prof.star}
                    className={`star-guide-card ${prof.isMainStar ? 'star-guide-card--accent' : ''}`}
                  >
                    <div className="star-guide-card__head">
                      <button
                        type="button"
                        className="term-trigger term-trigger--inline"
                        style={{ fontWeight: 700 }}
                        onClick={() =>
                          setSelectedTerm({
                            kind: 'tenGod',
                            tenGod: prof.star,
                            context: prof.places.join('・'),
                          })
                        }
                      >
                        <strong>{prof.star}</strong>
                      </button>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {prof.isMainStar && (
                          <span className="pill pill--vermilion">中心星</span>
                        )}
                        <span className="pill">{prof.places.join('・')}</span>
                      </div>
                    </div>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--indigo)' }}>
                      {prof.themeTitle}
                    </strong>
                    <span className="muted-note" style={{ fontSize: '0.78rem' }}>
                      傾向：{prof.preferredTrait}
                    </span>
                    <p className="star-guide-card__desc">{prof.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 6軸スコアリング説明 */}
            <details className="kantei-frame--subtle" style={{ marginBottom: 14 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', color: 'var(--indigo)' }}>
                占術相性スコアの算出方法（6軸・100点満点で厳選）
              </summary>
              <p className="muted-note" style={{ marginTop: 8, fontSize: '0.82rem', lineHeight: 1.65 }}>
                従来の簡易加点では高得点帯に数百社が集中していたため、東証全上場3,696社を以下の6軸で精密採点し、
                上位層（<strong>最大スコア−6点以内・12〜30件</strong>）だけを「相性厳選（上位）」へ抽出します。
              </p>
              <div className="muted-note" style={{ marginTop: 6, fontSize: '0.81rem', lineHeight: 1.65 }}>
                ① 業種五行×命式バランス（24点：財・補完五行、過多五行減点） ／
                ② 蔵干通変星×業種DNA（22点：中心星最重視） ／
                ③ 社名81数霊×財運吉数×陰陽配列（22点：凶数減点・奇偶均衡加点） ／
                ④ 社名五行×財/補完/業種調和（14点） ／
                ⑤ 証券コード数霊×五行（10点：4桁合計の数霊） ／
                ⑥ 時運（現在の大運・年運）×投資スタイル共鳴（8点）
              </div>
            </details>

            {/* フィルター操作パネル */}
            <div className="kantei-frame--subtle no-print" style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div className="segmented" role="group" aria-label="銘柄フィルター" style={{ flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`segmented__btn ${stockFilter === 'recommended' ? 'segmented__btn--active' : ''}`}
                    onClick={() => { setStockFilter('recommended'); resetPaging(); }}
                  >
                    相性厳選（上位）
                  </button>
                  <button
                    type="button"
                    className={`segmented__btn ${stockFilter === 'hiddenStar' ? 'segmented__btn--active' : ''}`}
                    onClick={() => { setStockFilter('hiddenStar'); resetPaging(); }}
                  >
                    蔵干通変星
                  </button>
                  <button
                    type="button"
                    className={`segmented__btn ${stockFilter === 'wealth' ? 'segmented__btn--active' : ''}`}
                    onClick={() => { setStockFilter('wealth'); resetPaging(); }}
                  >
                    財：{stockCompat.wealthElement}
                  </button>
                  <button
                    type="button"
                    className={`segmented__btn ${stockFilter === 'support' ? 'segmented__btn--active' : ''}`}
                    onClick={() => { setStockFilter('support'); resetPaging(); }}
                  >
                    補：{stockCompat.supportElement}
                  </button>
                  <button
                    type="button"
                    className={`segmented__btn ${stockFilter === 'all' ? 'segmented__btn--active' : ''}`}
                    onClick={() => { setStockFilter('all'); resetPaging(); }}
                  >
                    全{stockCompat.allStocks.length.toLocaleString()}銘柄
                  </button>
                </div>

                <div className="segmented" role="group" aria-label="市場区分フィルター" style={{ flexWrap: 'wrap' }}>
                  {(['all', 'プライム', 'スタンダード', 'グロース'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`segmented__btn ${marketFilter === m ? 'segmented__btn--active' : ''}`}
                      onClick={() => { setMarketFilter(m); resetPaging(); }}
                    >
                      {m === 'all'
                        ? '全市場'
                        : `${m}(${stockCompat.marketCounts[m].toLocaleString()})`}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, flex: '1 1 320px' }}>
                  <input
                    className="input-field"
                    type="text"
                    style={{ maxWidth: 320 }}
                    placeholder="社名・4桁コード・業種で検索（例：銀行 / 7203）"
                    aria-label="銘柄をキーワードで絞り込み"
                    value={stockQuery}
                    onChange={(e) => { setStockQuery(e.target.value); resetPaging(); }}
                  />
                  <label className="checkbox-row" style={{ marginTop: 0 }}>
                    <input
                      type="checkbox"
                      checked={daikichiOnly}
                      onChange={(e) => { setDaikichiOnly(e.target.checked); resetPaging(); }}
                    />
                    社名が<strong>大吉画数</strong>のみ
                  </label>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      setPickupSeed((s) => s + 1);
                      resetPaging();
                    }}
                  >
                    別の相性銘柄をピックアップ
                  </button>
                  {pickupSeed > 0 && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => { setPickupSeed(0); resetPaging(); }}
                    >
                      標準順に戻す
                    </button>
                  )}
                </div>
              </div>

              <div className="muted-note" style={{ marginTop: 8, fontSize: '0.8rem' }}>
                該当 <strong>{filteredStocks.length.toLocaleString()}件</strong> 中{' '}
                <strong>{displayedStocks.length.toLocaleString()}件</strong> を表示
                {pickupSeed > 0 && '（上位候補プールからランダム再発見中）'}
                {stockQuery.trim() && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    style={{ marginLeft: 8 }}
                    onClick={() => { setStockQuery(''); resetPaging(); }}
                  >
                    検索クリア
                  </button>
                )}
              </div>
            </div>

            {/* 銘柄カード一覧 */}
            {displayedStocks.length > 0 ? (
              <div className="stock-grid" style={{ marginBottom: 14 }}>
                {displayedStocks.map((stock) => {
                  const elInfo = ELEMENT_INFO[stock.element];
                  return (
                    <div key={stock.code} className="stock-card">
                      <div className="stock-card__head">
                        <div>
                          <span className="stock-code">{stock.code}</span>
                          <strong className="stock-name">{stock.name}</strong>
                        </div>
                        <HankoBadge
                          rank={stock.nameRank}
                          size="sm"
                          solid={stock.nameRank === '大吉'}
                        />
                      </div>
                      <div className="stock-card__tags">
                        <span className={MATCH_TIER_META[stock.matchTier].className}>
                          {MATCH_TIER_META[stock.matchTier].label}
                        </span>
                        {stock.market && <span className="pill">{stock.market}</span>}
                        <span
                          className="pill"
                          style={{
                            color: elInfo.color,
                            borderColor: elInfo.color,
                            backgroundColor: elInfo.bgColor,
                          }}
                        >
                          {stock.element}
                        </span>
                        <span className="pill">{stock.sector}</span>
                        <span className="pill">{stock.styleTag}</span>
                        {stock.matchTag !== '通常' && (
                          <span className="pill pill--vermilion">{stock.matchTag}</span>
                        )}
                        {stock.matchedHiddenStars.map((m) => (
                          <span
                            key={m.star}
                            className={`pill ${m.isMainStar ? 'pill--vermilion' : 'pill--indigo'}`}
                          >
                            {m.isMainStar ? `中心星：${m.star}◎` : `蔵干：${m.star}`}
                          </span>
                        ))}
                      </div>
                      <p className="stock-card__summary">{stock.summary}</p>
                      <p className="stock-card__reason">
                        <strong>占術相性 {stock.matchScore}点：</strong>
                        {stock.matchReason}
                      </p>
                      <p className="muted-note" style={{ fontSize: '0.73rem', lineHeight: 1.5, marginTop: -4 }}>
                        内訳：業種五行{stock.scoreBreakdown.sectorElement}/24・蔵干
                        {stock.scoreBreakdown.hiddenStars}/22・社名
                        {stock.scoreBreakdown.companyName}/22・名行
                        {stock.scoreBreakdown.nameElementHarmony}/14・コード
                        {stock.scoreBreakdown.codeNumerology}/10・時運
                        {stock.scoreBreakdown.timingAndStyle}/8
                      </p>
                      <div className="stock-card__actions no-print">
                        <a
                          className="btn btn--ghost btn--sm"
                          href={stock.yahooUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Yahoo!ファイナンス ↗
                        </a>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            setCustomCompany(stock.strokeName);
                            stockCheckRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'center',
                            });
                          }}
                        >
                          社名相性を占う
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="notice-banner" style={{ marginBottom: 14 }}>
                現在の絞り込み条件に該当する銘柄が見つかりませんでした。検索語や「大吉画数のみ」を解除してお試しください。
              </div>
            )}

            {filteredStocks.length > visibleCount && (
              <div style={{ textAlign: 'center', marginBottom: 22 }} className="no-print">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  さらに{Math.min(PAGE_SIZE, filteredStocks.length - visibleCount)}件を表示（残り{' '}
                  {(filteredStocks.length - visibleCount).toLocaleString()}件）
                </button>
              </div>
            )}

            {/* 気になる企業名・銘柄名の画数＆相性占い */}
            <div className="kantei-frame--subtle" ref={stockCheckRef} style={{ marginTop: 12 }}>
              <h3 className="section-heading">気になる企業名・銘柄名の画数＆相性占い</h3>
              <p className="section-sub">
                日本企業・海外企業・サービス名などを自由に入力すると、社名の画数（81数霊）とあなたの財の五行・不足五行との相性を占います。
              </p>
              <div className="form-row" style={{ flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <input
                  className="input-field"
                  type="text"
                  style={{ maxWidth: 320, fontSize: '1.05rem', fontWeight: 700 }}
                  placeholder="例：任天堂 / トヨタ自動車 / Apple"
                  aria-label="占いたい企業名・銘柄名"
                  value={customCompany}
                  onChange={(e) => setCustomCompany(e.target.value)}
                />
                <span className="pill">
                  画数流派：{kanjiMode === 'kyujitai' ? '旧字体' : '新字体'}
                </span>
              </div>

              <div className="kantei-frame--tint">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 6,
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '1.12rem' }}>
                      {customStockEval.name || '（未入力）'} — 総画 {customStockEval.totalStrokes}画（
                      {customStockEval.totalKaku.title}）
                    </strong>
                    <span
                      className={`pill ${
                        customStockEval.compatibilityMark === '◎ 強相性'
                          ? 'pill--vermilion'
                          : customStockEval.compatibilityMark === '○ 良相性'
                          ? 'pill--wood'
                          : ''
                      }`}
                    >
                      {customStockEval.compatibilityMark}
                    </span>
                    <span className="pill">主五行：{customStockEval.primaryElement}</span>
                  </div>
                  <HankoBadge
                    rank={customStockEval.totalKaku.rank}
                    size="sm"
                    solid={customStockEval.totalKaku.rank === '大吉'}
                  />
                </div>
                <p style={{ fontSize: '0.89rem', color: 'var(--ink-secondary)' }}>
                  {customStockEval.comment}
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>

      <TermMeaningModal term={selectedTerm} onClose={() => setSelectedTerm(null)} />
    </div>
  );
}
