import { useMemo, useRef, useState } from 'react';
import {
  SNS_GENRE_LABELS,
  SNS_VIBE_LABELS,
  SNS_GOAL_LABELS,
  type SnsGenre,
  type SnsVibe,
  type SnsGoal,
} from '../data/snsVocab';
import { ELEMENT_INFO } from '../engine/shichu/constants';
import type { ShichuResult } from '../engine/shichu/calculator';
import type { KanjiMode } from '../engine/seimei/strokes';
import { analyzeSnsName } from '../engine/sns/analyzer';
import { suggestArrangements, generateSnsNames } from '../engine/sns/namer';
import { analyzeBusinessName, getWealthElement } from '../engine/business/calculator';
import { HankoBadge } from './HankoBadge';

interface SnsViewProps {
  shichu: ShichuResult;
  kanjiMode: KanjiMode;
}

export function SnsView({ shichu, kanjiMode }: SnsViewProps) {
  const analyzerRef = useRef<HTMLDivElement | null>(null);
  const bizNameBoxRef = useRef<HTMLDivElement | null>(null);

  // Section A: リアルタイムSNS名鑑定
  const [snsName, setSnsName] = useState('月影_ルナ');
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [overrides, setOverrides] = useState<Record<number, number>>({});

  // Section B: 屋号・ビジネスネーム・サービス名 鑑定
  const [bizName, setBizName] = useState('天命堂');
  const [bizTargetMode, setBizTargetMode] = useState<'wealth' | 'weak'>('wealth');

  // Section C: ベース名の大吉アレンジ提案
  const [baseName, setBaseName] = useState('さくら');
  const [arrangeLinkShichu, setArrangeLinkShichu] = useState(true);

  // Section D: ゼロからの命名候補提案
  const [genre, setGenre] = useState<SnsGenre>('creator');
  const [vibe, setVibe] = useState<SnsVibe>('wafu');
  const [goal, setGoal] = useState<SnsGoal>('popular');
  const [linkShichuElement, setLinkShichuElement] = useState(true);
  const [seed, setSeed] = useState(1);

  const analysis = useMemo(
    () => analyzeSnsName(snsName, { mode: kanjiMode, includeSymbols, overrides }, shichu),
    [snsName, kanjiMode, includeSymbols, overrides, shichu]
  );

  const wealthElement = getWealthElement(shichu.dayMasterProfile.element);

  const bizNameAnalysis = useMemo(
    () => analyzeBusinessName(bizName, kanjiMode, shichu),
    [bizName, kanjiMode, shichu]
  );

  const bizSuggestions = useMemo(
    () =>
      suggestArrangements(bizName, {
        mode: kanjiMode,
        includeSymbols: false,
        targetElement: bizTargetMode === 'wealth' ? wealthElement : shichu.primaryWeakElement,
        maxCount: 6,
      }),
    [bizName, kanjiMode, bizTargetMode, wealthElement, shichu.primaryWeakElement]
  );

  const applyBizSuggestion = (name: string) => {
    setBizName(name);
    bizNameBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const arrangements = useMemo(
    () =>
      suggestArrangements(baseName, {
        mode: kanjiMode,
        includeSymbols,
        targetElement: arrangeLinkShichu ? shichu.primaryWeakElement : null,
        maxCount: 8,
      }),
    [baseName, kanjiMode, includeSymbols, arrangeLinkShichu, shichu.primaryWeakElement]
  );

  const generated = useMemo(
    () =>
      generateSnsNames({
        genre,
        vibe,
        goal,
        targetElement: linkShichuElement ? shichu.primaryWeakElement : null,
        mode: kanjiMode,
        includeSymbols,
        seed,
        count: 8,
      }),
    [genre, vibe, goal, linkShichuElement, shichu.primaryWeakElement, kanjiMode, includeSymbols, seed]
  );

  const applyToAnalyzer = (name: string) => {
    setSnsName(name);
    setOverrides({});
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleNameChange = (value: string) => {
    setSnsName(value);
    setOverrides({});
  };

  const adjustChar = (idx: number, nextStroke: number) => {
    setOverrides((prev) => ({ ...prev, [idx]: nextStroke }));
  };

  const metricItems = [
    { label: '発信・拡散運', value: analysis.snsMetrics.buzz },
    { label: 'ファン・人縁運', value: analysis.snsMetrics.fans },
    { label: '収益・活動運', value: analysis.snsMetrics.business },
    { label: '炎上回避・安定運', value: analysis.snsMetrics.stability },
  ];

  const hasOverrides = Object.keys(overrides).length > 0;
  const weakElement = shichu.primaryWeakElement;
  const weakInfo = ELEMENT_INFO[weakElement];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* A. リアルタイムSNS名鑑定 */}
      <article className="kantei-frame" ref={analyzerRef}>
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">活動名鑑定</span>
            <span className="vertical-title__sub">SNS姓名判断</span>
          </div>

          <div>
            <h2 className="section-heading">リアルタイムSNS名鑑定（漢字・かな・英数字・記号対応）</h2>
            <p className="section-sub">
              アカウント名やハンドルネームを入力すると即座に総画・SNS運勢4指標・四柱推命の不足五行との相性を鑑定します。
            </p>

            <div className="form-grid" style={{ marginBottom: 16 }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label" htmlFor="sns-name-input">
                  鑑定したいSNS名・活動名
                </label>
                <div className="form-row" style={{ flexWrap: 'wrap' }}>
                  <input
                    id="sns-name-input"
                    className="input-field"
                    type="text"
                    style={{ maxWidth: 380, fontSize: '1.1rem', fontWeight: 700 }}
                    placeholder="例：月影_ルナ / Aoi_01 / さくら堂"
                    value={snsName}
                    onChange={(e) => handleNameChange(e.target.value)}
                  />
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={includeSymbols}
                      onChange={(e) => {
                        setIncludeSymbols(e.target.checked);
                        setOverrides({});
                      }}
                    />
                    記号（_ . ・ ☆ 等）も画数に含める
                  </label>
                  <span className="pill">
                    漢字流派：{kanjiMode === 'kyujitai' ? '旧字体' : '新字体'}
                  </span>
                </div>
              </div>
            </div>

            {analysis.hasUnknownChars && (
              <div className="notice-banner notice-banner--warn">
                辞書未登録の文字が含まれています。該当する文字の画数を下のボックスで直接ご入力ください。
              </div>
            )}

            {/* 結果ヒーロー */}
            <div className="kantei-frame--tint" style={{ marginBottom: 16 }}>
              <div className="hero-certificate" style={{ marginBottom: 12, paddingBottom: 12 }}>
                <div>
                  <p className="hero-eyebrow">
                    {analysis.mode === 'delimited' ? '区切り名（五格相当鑑定）' : '単名（総運・頭尾運鑑定）'}
                    {' ／ '}主五行：{analysis.primaryElement}
                  </p>
                  <h3 className="hero-headline">
                    {analysis.name || '（未入力）'} — 総画 {analysis.totalStrokes}画（{analysis.totalKaku.title}）
                  </h3>
                </div>
                <div className="score-seal-group">
                  <div className="score-circle">
                    <span className="score-circle__value">{analysis.overallScore}</span>
                    <span className="score-circle__label">SNS総合</span>
                  </div>
                  <HankoBadge
                    rank={analysis.totalKaku.rank}
                    size="lg"
                    solid={analysis.totalKaku.rank === '大吉'}
                  />
                </div>
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                {analysis.summary}
              </p>
            </div>

            {/* 文字ごとの画数内訳 & 手動補正 */}
            {analysis.chars.length > 0 && (
              <div className="kantei-frame--subtle" style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 10,
                  }}
                >
                  <h4 className="section-heading" style={{ marginBottom: 0 }}>
                    1文字ごとの画数内訳・手動補正
                  </h4>
                  {hasOverrides && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm no-print"
                      onClick={() => setOverrides({})}
                    >
                      補正をリセット
                    </button>
                  )}
                </div>
                <div className="char-strip">
                  {analysis.chars.map((ch) => (
                    <div
                      key={ch.index}
                      className={`char-card ${
                        ch.isUnknown
                          ? 'char-card--unknown'
                          : ch.isOverridden
                          ? 'char-card--override'
                          : ''
                      }`}
                    >
                      <span className="char-card__glyph">
                        {ch.category === 'space' ? '␣' : ch.char}
                      </span>
                      <span className="char-card__src">
                        {ch.isOverridden
                          ? '手動補正'
                          : ch.isUnknown
                          ? '未登録'
                          : ch.category === 'symbol'
                          ? includeSymbols
                            ? '記号加算'
                            : '装飾0画'
                          : ch.category === 'alnum'
                          ? '英数'
                          : ch.category === 'hiragana' || ch.category === 'katakana'
                          ? 'かな'
                          : ch.source === 'kyujitai'
                          ? '旧字体'
                          : ch.category === 'space'
                          ? '空白'
                          : '漢字'}
                      </span>
                      <div className="stepper">
                        <button
                          type="button"
                          className="stepper__btn no-print"
                          aria-label={`${ch.char}の画数を1減らす`}
                          onClick={() => adjustChar(ch.index, Math.max(0, ch.strokes - 1))}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          className="stepper__input"
                          min={0}
                          max={60}
                          value={ch.strokes}
                          aria-label={`${ch.char}の画数`}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val) && val >= 0 && val <= 60) {
                              adjustChar(ch.index, val);
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="stepper__btn no-print"
                          aria-label={`${ch.char}の画数を1増やす`}
                          onClick={() => adjustChar(ch.index, Math.min(60, ch.strokes + 1))}
                        >
                          ＋
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SNS 4指標 */}
            <div className="kantei-frame--subtle" style={{ marginBottom: 16 }}>
              <h4 className="section-heading">SNS運勢 4指標</h4>
              <div className="metric-bars">
                {metricItems.map((m) => (
                  <div key={m.label}>
                    <div className="metric-bar__head">
                      <span>{m.label}</span>
                      <span style={{ color: 'var(--indigo)' }}>{m.value}点</span>
                    </div>
                    <div className="metric-bar__track">
                      <div className="metric-bar__fill" style={{ width: `${m.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 区切り名の五格相当 */}
            {analysis.delimitedGrids && (
              <div className="grid-cards" style={{ marginBottom: 16 }}>
                {[
                  analysis.delimitedGrids.impression,
                  analysis.delimitedGrids.interpersonal,
                  analysis.delimitedGrids.talent,
                  analysis.delimitedGrids.environment,
                  analysis.delimitedGrids.total,
                ].map((g) => (
                  <div key={g.label} className="grid-card">
                    <div className="grid-card__top">
                      <span className="grid-card__name" style={{ fontSize: '0.88rem' }}>
                        {g.label}
                      </span>
                      <HankoBadge rank={g.kaku.rank} size="sm" solid={g.kaku.rank === '大吉'} />
                    </div>
                    <div className="grid-card__strokes" style={{ fontSize: '1.45rem' }}>
                      {g.strokes}
                      <small>画</small>
                    </div>
                    <span className="grid-card__title">{g.kaku.title}</span>
                  </div>
                ))}
              </div>
            )}

            {/* 四柱推命との相性 */}
            {analysis.shichuSynergy && (
              <div className="kantei-frame--subtle">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <h4 className="section-heading" style={{ marginBottom: 0 }}>
                    四柱推命（先天運）との相性
                  </h4>
                  <span
                    className={`pill ${
                      analysis.shichuSynergy.matchedWeakElement
                        ? 'pill--vermilion'
                        : analysis.shichuSynergy.supportsWeakElement
                        ? 'pill--wood'
                        : ''
                    }`}
                  >
                    {analysis.shichuSynergy.badge}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  {analysis.shichuSynergy.message}
                </p>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* B. 屋号・ビジネスネーム・サービス名 鑑定 */}
      <article className="kantei-frame" ref={bizNameBoxRef}>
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
                  className={`segmented__btn ${bizTargetMode === 'wealth' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setBizTargetMode('wealth')}
                >
                  財の五行「{wealthElement}」優先
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${bizTargetMode === 'weak' ? 'segmented__btn--active' : ''}`}
                  onClick={() => setBizTargetMode('weak')}
                >
                  不足五行「{weakElement}」優先
                </button>
              </div>
              <button
                type="button"
                className="btn-ghost no-print"
                disabled={!bizName.trim()}
                onClick={() => applyToAnalyzer(bizName)}
              >
                1文字画数で詳しく見る
              </button>
            </div>

            <div className="kantei-frame--tint" style={{ marginBottom: 16 }}>
              <div className="hero-certificate" style={{ marginBottom: 12, paddingBottom: 12 }}>
                <div>
                  <p className="hero-eyebrow">
                    主五行：{bizNameAnalysis.primaryElement} ／{' '}
                    {bizNameAnalysis.isWealthLuckNumber ? '財運吉数◎' : '通常数'}
                  </p>
                  <h3 className="hero-headline">
                    {bizNameAnalysis.name || '（未入力）'} — 総画 {bizNameAnalysis.totalStrokes}画（
                    {bizNameAnalysis.totalKaku.title}）
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {bizNameAnalysis.isWealthLuckNumber && (
                      <span className="pill pill--vermilion">財運・事業吉数</span>
                    )}
                    {bizNameAnalysis.matchesWealthElement && (
                      <span className="pill pill--wood">財の五行「{wealthElement}」一致◎</span>
                    )}
                    {bizNameAnalysis.matchesWeakElement && (
                      <span className="pill pill--indigo">不足五行「{weakElement}」補完◎</span>
                    )}
                  </div>
                </div>
                <div className="score-seal-group">
                  <div className="score-circle">
                    <span className="score-circle__value">{bizNameAnalysis.overallScore}</span>
                    <span className="score-circle__label">事業評価</span>
                  </div>
                  <HankoBadge
                    rank={bizNameAnalysis.totalKaku.rank}
                    size="lg"
                    solid={bizNameAnalysis.totalKaku.rank === '大吉'}
                  />
                </div>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: 12 }}>
                {bizNameAnalysis.summary}
              </p>
              <div className="metric-bars">
                {[
                  { label: '集客・認知運', value: bizNameAnalysis.metrics.attraction },
                  { label: '収益・成約運', value: bizNameAnalysis.metrics.revenue },
                  { label: '信用・ブランド運', value: bizNameAnalysis.metrics.trust },
                  { label: '継続・安定運', value: bizNameAnalysis.metrics.continuity },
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

            {bizSuggestions.length > 0 && (
              <div className="no-print">
                <h4 className="sub-heading">
                  ビジネス向け 大吉アレンジ候補（クリックで鑑定欄へ反映）
                </h4>
                <div className="candidate-grid">
                  {bizSuggestions.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      className="candidate-card"
                      onClick={() => applyBizSuggestion(item.name)}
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

      {/* C. ベース名の大吉アレンジ提案 */}
      <article className="kantei-frame no-print">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">大吉改名案</span>
            <span className="vertical-title__sub">アレンジ提案</span>
          </div>

          <div>
            <h2 className="section-heading">ベース名の大吉アレンジ提案</h2>
            <p className="section-sub">
              使いたい言葉・ニックネームを入れると、表記変換や語尾・屋号の調整で大吉・中吉画数になる候補を提案します。クリックすると上の鑑定欄へ反映されます。
            </p>
            <div className="form-row" style={{ flexWrap: 'wrap', gap: 12 }}>
              <input
                className="input-field"
                type="text"
                style={{ maxWidth: 280 }}
                placeholder="例：さくら / 星野 / kuro"
                aria-label="アレンジしたいベース名"
                value={baseName}
                onChange={(e) => setBaseName(e.target.value)}
              />
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={arrangeLinkShichu}
                  onChange={(e) => setArrangeLinkShichu(e.target.checked)}
                />
                不足五行「{weakElement}」を優先表示
              </label>
            </div>

            {arrangements.length > 0 ? (
              <div className="candidate-grid">
                {arrangements.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    className="candidate-card"
                    onClick={() => applyToAnalyzer(item.name)}
                  >
                    <div className="candidate-card__head">
                      <span className="candidate-card__name">{item.name}</span>
                      <HankoBadge rank={item.rank} size="sm" solid={item.rank === '大吉'} />
                    </div>
                    <div className="candidate-card__meta">
                      <span className="pill">{item.totalStrokes}画</span>
                      <span
                        className="pill"
                        style={{
                          color: ELEMENT_INFO[item.element].color,
                          borderColor: ELEMENT_INFO[item.element].color,
                          backgroundColor: ELEMENT_INFO[item.element].bgColor,
                        }}
                      >
                        五行：{item.element}
                      </span>
                      <span className="muted-note">{item.patternLabel}</span>
                    </div>
                    <p className="candidate-card__reason">{item.reason}</p>
                    <span style={{ fontSize: '0.78rem', color: 'var(--vermilion)', fontWeight: 700 }}>
                      この名前を詳しく鑑定する →
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="notice-banner" style={{ marginTop: 14 }}>
                ベース名を入力すると、吉数アレンジ候補がここに表示されます。
              </div>
            )}
          </div>
        </div>
      </article>

      {/* C. ゼロからの命名候補提案 */}
      <article className="kantei-frame no-print">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">開運命名案</span>
            <span className="vertical-title__sub">ゼロから提案</span>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                marginBottom: 8,
              }}
            >
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                ゼロからのSNS命名候補（すべて大吉画数）
              </h2>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setSeed((s) => s + 1)}
              >
                別の候補を生成
              </button>
            </div>
            <p className="section-sub">
              ジャンル・雰囲気・重視したい運気に加えて、四柱推命で不足している五行「{weakElement}」を補う名前を自動選定します。
            </p>

            <div className="form-grid" style={{ marginBottom: 10 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="sns-genre">活動ジャンル</label>
                <select
                  id="sns-genre"
                  className="select-field"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value as SnsGenre)}
                >
                  {(Object.keys(SNS_GENRE_LABELS) as SnsGenre[]).map((g) => (
                    <option key={g} value={g}>
                      {SNS_GENRE_LABELS[g]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sns-vibe">雰囲気・テイスト</label>
                <select
                  id="sns-vibe"
                  className="select-field"
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value as SnsVibe)}
                >
                  {(Object.keys(SNS_VIBE_LABELS) as SnsVibe[]).map((v) => (
                    <option key={v} value={v}>
                      {SNS_VIBE_LABELS[v]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sns-goal">重視したい運気</label>
                <select
                  id="sns-goal"
                  className="select-field"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as SnsGoal)}
                >
                  {(Object.keys(SNS_GOAL_LABELS) as SnsGoal[]).map((g) => (
                    <option key={g} value={g}>
                      {SNS_GOAL_LABELS[g]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={linkShichuElement}
                onChange={(e) => setLinkShichuElement(e.target.checked)}
              />
              四柱推命の不足五行「
              <strong style={{ color: weakInfo.color }}>{weakElement}</strong>
              」を連動して候補を選ぶ
            </label>

            <div className="candidate-grid">
              {generated.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className="candidate-card"
                  onClick={() => applyToAnalyzer(item.name)}
                >
                  <div className="candidate-card__head">
                    <div>
                      <span className="candidate-card__name">{item.name}</span>
                      <div className="muted-note" style={{ fontSize: '0.76rem' }}>
                        よみ：{item.reading}
                      </div>
                    </div>
                    <HankoBadge rank={item.rank} size="sm" solid />
                  </div>
                  <div className="candidate-card__meta">
                    <span className="pill">{item.totalStrokes}画</span>
                    <span
                      className="pill"
                      style={{
                        color: ELEMENT_INFO[item.element].color,
                        borderColor: ELEMENT_INFO[item.element].color,
                        backgroundColor: ELEMENT_INFO[item.element].bgColor,
                      }}
                    >
                      五行：{item.element}
                    </span>
                    {item.matchesTargetElement && (
                      <span className="pill pill--vermilion">不足五行◎</span>
                    )}
                  </div>
                  <p className="candidate-card__reason">{item.reason}</p>
                  <span style={{ fontSize: '0.78rem', color: 'var(--vermilion)', fontWeight: 700 }}>
                    この名前を詳しく鑑定する →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
