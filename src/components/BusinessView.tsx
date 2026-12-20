import { useMemo, useRef, useState } from 'react';
import {
  ELEMENT_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
} from '../engine/shichu/constants';
import type { ShichuResult } from '../engine/shichu/calculator';
import type { SeimeiResult } from '../engine/seimei/calculator';
import type { KanjiMode } from '../engine/seimei/strokes';
import {
  analyzeBusinessName,
  calculateBusinessFortune,
  type BusinessStance,
} from '../engine/business/calculator';
import {
  calculateStockCompatibility,
  evaluateCustomStockName,
} from '../engine/business/stocks';
import { suggestArrangements } from '../engine/sns/namer';
import { HankoBadge } from './HankoBadge';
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

export function BusinessView({ shichu, seimei, kanjiMode }: BusinessViewProps) {
  const nameBoxRef = useRef<HTMLDivElement | null>(null);
  const stockCheckRef = useRef<HTMLDivElement | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<SelectedTerm | null>(null);
  const [bizName, setBizName] = useState('天命堂');
  const [targetMode, setTargetMode] = useState<'wealth' | 'weak'>('wealth');
  const [stockFilter, setStockFilter] = useState<
    'recommended' | 'hiddenStar' | 'wealth' | 'support' | 'all'
  >('recommended');
  const [stockQuery, setStockQuery] = useState('');
  const [customCompany, setCustomCompany] = useState('トヨタ自動車');

  const fortune = useMemo(
    () => calculateBusinessFortune(shichu, seimei),
    [shichu, seimei]
  );

  const stockCompat = useMemo(
    () => calculateStockCompatibility(shichu, kanjiMode),
    [shichu, kanjiMode]
  );

  const customStockEval = useMemo(
    () => evaluateCustomStockName(customCompany, kanjiMode, shichu),
    [customCompany, kanjiMode, shichu]
  );

  const displayedStocks = useMemo(() => {
    const base =
      stockFilter === 'hiddenStar'
        ? stockCompat.hiddenStarStocks
        : stockFilter === 'wealth'
        ? stockCompat.wealthSectorStocks
        : stockFilter === 'support'
        ? stockCompat.supportSectorStocks
        : stockFilter === 'all'
        ? stockCompat.allStocks
        : stockCompat.combinedTopStocks;
    const q = stockQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.styleTag.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [stockFilter, stockCompat, stockQuery]);

  const nameAnalysis = useMemo(
    () => analyzeBusinessName(bizName, kanjiMode, shichu),
    [bizName, kanjiMode, shichu]
  );

  const suggestions = useMemo(
    () =>
      suggestArrangements(bizName, {
        mode: kanjiMode,
        includeSymbols: false,
        targetElement: targetMode === 'wealth' ? fortune.wealthElement : fortune.weakElement,
        maxCount: 6,
      }),
    [bizName, kanjiMode, targetMode, fortune.wealthElement, fortune.weakElement]
  );

  const applySuggestion = (name: string) => {
    setBizName(name);
    nameBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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

      {/* ③ 屋号・ビジネスネーム・サービス名 鑑定 */}
      <article className="kantei-frame" ref={nameBoxRef}>
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">屋号鑑定書</span>
            <span className="vertical-title__sub">名と財運</span>
          </div>

          <div>
            <h2 className="section-heading">屋号・ビジネスネーム・サービス名 鑑定</h2>
            <p className="section-sub">
              開業名・ブランド名・サービス名・仕事用アカウント名を入力すると、財運吉数（15・24・31・32・39画など）や「財の五行・不足五行」との相性を即時診断します。
            </p>

            <div className="form-row" style={{ flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <input
                className="input-field"
                type="text"
                style={{ maxWidth: 340, fontSize: '1.08rem', fontWeight: 700 }}
                placeholder="例：天命堂 / Aoi Studio / さくら舎"
                aria-label="鑑定したい屋号・ビジネスネーム"
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
              />
              <span className="pill">
                漢字流派：{kanjiMode === 'kyujitai' ? '旧字体' : '新字体'}
              </span>
              <div className="segmented no-print" role="group" aria-label="優先五行の切替">
                <button
                  type="button"
                  className={`segmented__btn ${targetMode === 'wealth' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setTargetMode('wealth')}
                >
                  財の五行「{fortune.wealthElement}」優先
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${targetMode === 'weak' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setTargetMode('weak')}
                >
                  不足五行「{fortune.weakElement}」優先
                </button>
              </div>
            </div>

            <div className="kantei-frame--tint" style={{ marginBottom: 16 }}>
              <div className="hero-certificate" style={{ marginBottom: 12, paddingBottom: 12 }}>
                <div>
                  <p className="hero-eyebrow">
                    主五行：{nameAnalysis.primaryElement} ／{' '}
                    {nameAnalysis.isWealthLuckNumber ? '財運吉数◎' : '通常数'}
                  </p>
                  <h3 className="hero-headline">
                    {nameAnalysis.name || '（未入力）'} — 総画 {nameAnalysis.totalStrokes}画（
                    {nameAnalysis.totalKaku.title}）
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {nameAnalysis.isWealthLuckNumber && (
                      <span className="pill pill--vermilion">財運・事業吉数</span>
                    )}
                    {nameAnalysis.matchesWealthElement && (
                      <span className="pill pill--wood">財の五行「{fortune.wealthElement}」一致◎</span>
                    )}
                    {nameAnalysis.matchesWeakElement && (
                      <span className="pill pill--indigo">不足五行「{fortune.weakElement}」補完◎</span>
                    )}
                  </div>
                </div>
                <div className="score-seal-group">
                  <div className="score-circle">
                    <span className="score-circle__value">{nameAnalysis.overallScore}</span>
                    <span className="score-circle__label">事業評価</span>
                  </div>
                  <HankoBadge
                    rank={nameAnalysis.totalKaku.rank}
                    size="lg"
                    solid={nameAnalysis.totalKaku.rank === '大吉'}
                  />
                </div>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: 12 }}>
                {nameAnalysis.summary}
              </p>
              <div className="metric-bars">
                {[
                  { label: '集客・認知運', value: nameAnalysis.metrics.attraction },
                  { label: '収益・成約運', value: nameAnalysis.metrics.revenue },
                  { label: '信用・ブランド運', value: nameAnalysis.metrics.trust },
                  { label: '継続・安定運', value: nameAnalysis.metrics.continuity },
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
            </div>

            {suggestions.length > 0 && (
              <div className="no-print">
                <h4 className="sub-heading">
                  ビジネス向け 大吉アレンジ候補（クリックで鑑定欄へ反映）
                </h4>
                <div className="candidate-grid">
                  {suggestions.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      className="candidate-card"
                      onClick={() => applySuggestion(item.name)}
                    >
                      <div className="candidate-card__head">
                        <span className="candidate-card__name">{item.name}</span>
                        <HankoBadge rank={item.rank} size="sm" solid={item.rank === '大吉'} />
                      </div>
                      <div className="candidate-card__meta">
                        <span className="pill">{item.totalStrokes}画</span>
                        <span className="pill">五行：{item.element}</span>
                      </div>
                      <p className="candidate-card__reason">{item.reason}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* ④ 五行相性セクター & 参考株式銘柄 */}
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">相性銘柄考</span>
            <span className="vertical-title__sub">参考エンタメ</span>
          </div>

          <div>
            <h2 className="section-heading">五行相性セクター ＆ 参考株式銘柄</h2>
            <div className="disclaimer-box">
              <strong>【免責事項・ご利用上の注意】</strong>
              本コーナーは四柱推命の五行・姓名判断の画数を用いた<strong>占術エンタメ（参考情報）</strong>であり、特定の有価証券の売買を推奨・助言する投資助言ではありません。実際の株価・業績情報は含まず、投資判断は必ずご自身の責任にて行ってください。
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

            {/* フィルター切替 */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 12,
              }}
              className="no-print"
            >
              <h3 className="sub-heading" style={{ marginBottom: 0, borderBottom: 'none' }}>
                東証プライム代表銘柄の参考例（Yahoo!ファイナンス外部リンク）
              </h3>
              <div className="segmented" role="group" aria-label="銘柄フィルター" style={{ flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`segmented__btn ${stockFilter === 'recommended' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setStockFilter('recommended')}
                >
                  総合おすすめ
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${stockFilter === 'hiddenStar' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setStockFilter('hiddenStar')}
                >
                  蔵干通変星
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${stockFilter === 'wealth' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setStockFilter('wealth')}
                >
                  財：{stockCompat.wealthElement}
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${stockFilter === 'support' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setStockFilter('support')}
                >
                  補：{stockCompat.supportElement}
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${stockFilter === 'all' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setStockFilter('all')}
                >
                  全{stockCompat.allStocks.length}銘柄
                </button>
              </div>
            </div>

            {/* キーワード絞り込み */}
            <div
              className="form-row no-print"
              style={{ flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}
            >
              <input
                className="input-field"
                type="text"
                style={{ maxWidth: 360 }}
                placeholder="社名・コード・業種で絞り込み（例：高配当 / 半導体 / 銀行）"
                aria-label="銘柄をキーワードで絞り込み"
                value={stockQuery}
                onChange={(e) => setStockQuery(e.target.value)}
              />
              <span className="muted-note">
                <strong>{displayedStocks.length}件</strong>表示中
                {stockQuery.trim() && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    style={{ marginLeft: 8 }}
                    onClick={() => setStockQuery('')}
                  >
                    条件クリア
                  </button>
                )}
              </span>
            </div>

            {/* 銘柄カード一覧 */}
            <div className="stock-grid" style={{ marginBottom: 22 }}>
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

            {/* 気になる企業名・銘柄名の画数＆相性占い */}
            <div className="kantei-frame--subtle" ref={stockCheckRef}>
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
