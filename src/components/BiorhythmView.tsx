import { useEffect, useMemo, useState } from 'react';
import {
  ELEMENT_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
} from '../engine/shichu/constants';
import type { ShichuResult } from '../engine/shichu/calculator';
import {
  calculateFortuneBiorhythm,
  calculatePhysicalBiorhythm,
  type FortunePoint,
} from '../engine/biorhythm/calculator';
import { TermMeaningModal, type SelectedTerm } from './TermMeaningModal';

type FortuneRange = 'monthly' | 'yearly' | 'dayun';

interface BiorhythmViewProps {
  shichu: ShichuResult;
}

function getTodayParts(): { year: number; month: number; day: number } {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function shiftDateParts(
  base: { year: number; month: number; day: number },
  deltaDays: number
): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(base.year, base.month - 1, base.day + deltaDays));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function getBioStatus(val: number, isCritical: boolean): { label: string; color: string } {
  if (isCritical) return { label: '転換日（注意）', color: 'var(--vermilion)' };
  if (val >= 50) return { label: '高調期', color: 'var(--el-wood)' };
  if (val >= 0) return { label: '上昇・安定', color: 'var(--indigo)' };
  if (val >= -50) return { label: '調整期', color: 'var(--gold)' };
  return { label: '充電期', color: 'var(--ink-muted)' };
}

export function BiorhythmView({ shichu }: BiorhythmViewProps) {
  const today = useMemo(() => getTodayParts(), []);
  const [range, setRange] = useState<FortuneRange>('monthly');
  const [targetYear, setTargetYear] = useState<number>(today.year);
  const [selectedFortuneIdx, setSelectedFortuneIdx] = useState<number | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<SelectedTerm | null>(null);

  const [refDate, setRefDate] = useState(today);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(15);
  const [showPhysical, setShowPhysical] = useState(true);
  const [showEmotional, setShowEmotional] = useState(true);
  const [showIntellectual, setShowIntellectual] = useState(true);

  useEffect(() => {
    setSelectedFortuneIdx(null);
  }, [shichu.input.year, shichu.input.month, shichu.input.day, shichu.input.gender]);

  const fortune = useMemo(
    () =>
      calculateFortuneBiorhythm(shichu, {
        targetYear,
        currentYear: today.year,
        currentMonth: today.month,
      }),
    [shichu, targetYear, today.year, today.month]
  );

  const activePoints: FortunePoint[] | null =
    range === 'monthly'
      ? fortune.monthly
      : range === 'yearly'
      ? fortune.yearly
      : fortune.dayun;

  const resolvedFortuneIdx = useMemo(() => {
    if (!activePoints || activePoints.length === 0) return 0;
    if (selectedFortuneIdx !== null && selectedFortuneIdx < activePoints.length) {
      return selectedFortuneIdx;
    }
    const cur = activePoints.findIndex((p) => p.isCurrent);
    return cur >= 0 ? cur : 0;
  }, [activePoints, selectedFortuneIdx]);

  const selectedPoint =
    activePoints && activePoints.length > 0 ? activePoints[resolvedFortuneIdx] : null;

  const days = useMemo(
    () =>
      calculatePhysicalBiorhythm(
        { year: shichu.input.year, month: shichu.input.month, day: shichu.input.day },
        refDate,
        15
      ),
    [shichu.input.year, shichu.input.month, shichu.input.day, refDate]
  );

  const selectedDay = days[selectedDayIdx] ?? days[15];

  // ===== 運気グラフ座標計算 =====
  const fW = 760;
  const fH = 266;
  const fPad = { left: 46, right: 24, top: 28, bottom: 52 };
  const fPlotW = fW - fPad.left - fPad.right;
  const fPlotH = fH - fPad.top - fPad.bottom;

  const fortuneCoords = (activePoints ?? []).map((pt, i, arr) => {
    const x =
      arr.length > 1
        ? fPad.left + (i / (arr.length - 1)) * fPlotW
        : fPad.left + fPlotW / 2;
    const y = fPad.top + ((100 - pt.score) / 100) * fPlotH;
    return { x, y, pt, i };
  });

  const fortuneLinePath = buildSmoothPath(fortuneCoords);
  const fortuneAreaPath =
    fortuneCoords.length > 1
      ? `${fortuneLinePath} L ${fortuneCoords[fortuneCoords.length - 1].x.toFixed(1)} ${(fPad.top + fPlotH).toFixed(1)} L ${fortuneCoords[0].x.toFixed(1)} ${(fPad.top + fPlotH).toFixed(1)} Z`
      : '';

  // ===== 心身バイオリズムグラフ座標計算 =====
  const pW = 760;
  const pH = 276;
  const pPad = { left: 48, right: 22, top: 24, bottom: 44 };
  const pPlotW = pW - pPad.left - pPad.right;
  const pPlotH = pH - pPad.top - pPad.bottom;

  const bioX = (idx: number) => pPad.left + (idx / (days.length - 1)) * pPlotW;
  const bioY = (val: number) => pPad.top + ((100 - val) / 200) * pPlotH;

  const physicalPath = buildSmoothPath(days.map((d, i) => ({ x: bioX(i), y: bioY(d.physical) })));
  const emotionalPath = buildSmoothPath(days.map((d, i) => ({ x: bioX(i), y: bioY(d.emotional) })));
  const intellectualPath = buildSmoothPath(
    days.map((d, i) => ({ x: bioX(i), y: bioY(d.intellectual) }))
  );

  const handleRangeChange = (next: FortuneRange) => {
    setRange(next);
    setSelectedFortuneIdx(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* ===== A. 四柱推命 運気バイオリズム ===== */}
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">運気曲線</span>
            <span className="vertical-title__sub">四柱推命</span>
          </div>

          <div>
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
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                四柱推命 運気バイオリズム
              </h2>
              <div className="segmented no-print" role="group" aria-label="運気バイオリズム期間切替">
                <button
                  type="button"
                  className={`segmented__btn ${range === 'monthly' ? 'segmented__btn--active' : ''}`}
                  onClick={() => handleRangeChange('monthly')}
                >
                  月運（12ヶ月）
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${range === 'yearly' ? 'segmented__btn--active' : ''}`}
                  onClick={() => handleRangeChange('yearly')}
                >
                  年運（12年間）
                </button>
                <button
                  type="button"
                  className={`segmented__btn ${range === 'dayun' ? 'segmented__btn--active' : ''}`}
                  onClick={() => handleRangeChange('dayun')}
                >
                  大運（一生）
                </button>
              </div>
            </div>

            <p className="section-sub">
              各時期に巡る干支の十二運エネルギー・通変星・不足五行との調和・空亡（充電期）を総合した運気曲線です。
              <strong>点や下のボタンをクリックすると、その時期の詳しい意味が表示されます。</strong>
            </p>

            {range === 'monthly' && (
              <div className="bio-toolbar no-print">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setTargetYear((y) => y - 1);
                    setSelectedFortuneIdx(null);
                  }}
                >
                  ← {targetYear - 1}年
                </button>
                <strong style={{ fontSize: '0.98rem', letterSpacing: '0.1em' }}>
                  {targetYear}年の月運
                </strong>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setTargetYear((y) => y + 1);
                    setSelectedFortuneIdx(null);
                  }}
                >
                  {targetYear + 1}年 →
                </button>
              </div>
            )}

            {range === 'dayun' && shichu.dayun && (
              <p className="section-sub" style={{ marginTop: -4 }}>
                現在の満年齢：<strong style={{ color: 'var(--vermilion)' }}>{shichu.currentAge}歳</strong> ／{' '}
                {shichu.dayun.directionLabel}大運（立運 {shichu.dayun.startAge}歳）
              </p>
            )}

            {activePoints && activePoints.length > 0 ? (
              <>
                <div className="bio-chart-box">
                  <svg
                    className="bio-svg"
                    viewBox={`0 0 ${fW} ${fH}`}
                    role="img"
                    aria-label="四柱推命 運気バイオリズムグラフ"
                  >
                    <defs>
                      <linearGradient id="fortuneAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#b43a2a" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#9a7b48" stopOpacity="0.03" />
                      </linearGradient>
                    </defs>

                    {/* 背景ゾーン帯 */}
                    <rect
                      x={fPad.left}
                      y={fPad.top}
                      width={fPlotW}
                      height={fPlotH * 0.3}
                      fill="#eaf3ec"
                      opacity="0.55"
                    />
                    <rect
                      x={fPad.left}
                      y={fPad.top + fPlotH * 0.3}
                      width={fPlotW}
                      height={fPlotH * 0.25}
                      fill="#f5eee0"
                      opacity="0.5"
                    />
                    <rect
                      x={fPad.left}
                      y={fPad.top + fPlotH * 0.55}
                      width={fPlotW}
                      height={fPlotH * 0.45}
                      fill="#eef0f2"
                      opacity="0.55"
                    />

                    {/* Y軸グリッド */}
                    {[
                      { val: 100, label: '100' },
                      { val: 70, label: '好調' },
                      { val: 45, label: '充電' },
                      { val: 0, label: '0' },
                    ].map((tick) => {
                      const y = fPad.top + ((100 - tick.val) / 100) * fPlotH;
                      return (
                        <g key={tick.val}>
                          <line
                            x1={fPad.left}
                            y1={y}
                            x2={fPad.left + fPlotW}
                            y2={y}
                            stroke="#c8b082"
                            strokeWidth={tick.val === 0 ? '1.2' : '0.8'}
                            strokeDasharray={tick.val === 0 ? undefined : '4 4'}
                          />
                          <text
                            x={fPad.left - 8}
                            y={y + 4}
                            textAnchor="end"
                            fontSize="11"
                            fill="#5c5348"
                          >
                            {tick.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* 現在位置マーカー */}
                    {fortuneCoords
                      .filter((c) => c.pt.isCurrent)
                      .map((c) => (
                        <g key="current-marker">
                          <line
                            x1={c.x}
                            y1={fPad.top}
                            x2={c.x}
                            y2={fPad.top + fPlotH}
                            stroke="#233547"
                            strokeWidth="1.2"
                            strokeDasharray="4 3"
                          />
                          <text
                            x={c.x}
                            y={fPad.top - 8}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="#233547"
                          >
                            現在
                          </text>
                        </g>
                      ))}

                    {/* 面 & 曲線 */}
                    <path d={fortuneAreaPath} fill="url(#fortuneAreaGrad)" />
                    <path
                      d={fortuneLinePath}
                      fill="none"
                      stroke="#b43a2a"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />

                    {/* データ点 */}
                    {fortuneCoords.map((c) => {
                      const isSelected = c.i === resolvedFortuneIdx;
                      return (
                        <g
                          key={c.pt.id}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedFortuneIdx(c.i)}
                        >
                          <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
                          {isSelected && (
                            <circle
                              cx={c.x}
                              cy={c.y}
                              r="10"
                              fill="rgba(180, 58, 42, 0.14)"
                              stroke="#b43a2a"
                              strokeWidth="1.4"
                            />
                          )}
                          <circle
                            cx={c.x}
                            cy={c.y}
                            r={isSelected ? 6 : c.pt.isKuubou ? 5.5 : 4.5}
                            fill={c.pt.isKuubou ? '#fdfbf6' : '#b43a2a'}
                            stroke={c.pt.isKuubou ? '#b43a2a' : '#fdfbf6'}
                            strokeWidth={c.pt.isKuubou ? 2.4 : 1.5}
                          />
                          <text
                            x={c.x}
                            y={c.y - 12}
                            textAnchor="middle"
                            fontSize={isSelected ? '12' : '10'}
                            fontWeight={isSelected ? '700' : '600'}
                            fill={isSelected ? '#b43a2a' : '#3c352d'}
                          >
                            {c.pt.score}
                          </text>
                          <text
                            x={c.x}
                            y={fPad.top + fPlotH + 18}
                            textAnchor="middle"
                            fontSize="11.5"
                            fontWeight={c.pt.isCurrent || isSelected ? '700' : '500'}
                            fill={c.pt.isCurrent ? '#233547' : '#1e1b18'}
                          >
                            {c.pt.shortLabel}
                          </text>
                          <text
                            x={c.x}
                            y={fPad.top + fPlotH + 34}
                            textAnchor="middle"
                            fontSize="10.5"
                            fill={c.pt.isKuubou ? '#b43a2a' : '#5c5348'}
                          >
                            {c.pt.subLabel}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* 凡例 */}
                <div className="bio-legend">
                  <span className="bio-legend__item">
                    <span className="bio-dot" style={{ background: '#b43a2a' }} />
                    通常期
                  </span>
                  <span className="bio-legend__item">
                    <span className="bio-dot bio-dot--hollow" />
                    空亡（充電・見直し期）
                  </span>
                  <span className="bio-legend__item">
                    <span className="bio-swatch" style={{ background: '#eaf3ec' }} />
                    好調ゾーン（70〜100）
                  </span>
                  <span className="bio-legend__item">
                    <span className="bio-swatch" style={{ background: '#eef0f2' }} />
                    充電ゾーン（0〜45）
                  </span>
                </div>

                {/* タップ選択チップ（スマホ・キーボード用） */}
                <div className="bio-chip-row no-print">
                  {activePoints.map((pt, i) => (
                    <button
                      key={pt.id}
                      type="button"
                      className={`bio-chip ${i === resolvedFortuneIdx ? 'bio-chip--active' : ''} ${
                        pt.isKuubou ? 'bio-chip--kuubou' : ''
                      }`}
                      onClick={() => setSelectedFortuneIdx(i)}
                    >
                      {pt.shortLabel}
                    </button>
                  ))}
                </div>

                {/* 選択ポイント詳細カード */}
                {selectedPoint && (
                  <div className="kantei-frame--tint" style={{ marginTop: 14 }}>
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
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: '1.12rem', letterSpacing: '0.08em' }}>
                          {selectedPoint.label}
                        </strong>
                        <span className={`pill ${selectedPoint.isKuubou ? 'pill--vermilion' : 'pill--indigo'}`}>
                          {selectedPoint.phaseLabel}
                        </span>
                        {selectedPoint.isKuubou && (
                          <span className="pill pill--vermilion">空亡（充電期）</span>
                        )}
                      </div>
                      <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--vermilion)' }}>
                        運気指数 {selectedPoint.score}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8, fontSize: '0.88rem' }}>
                      <span>
                        干支：
                        <button
                          type="button"
                          className="term-trigger term-trigger--inline"
                          style={{ fontWeight: 700 }}
                          onClick={() =>
                            setSelectedTerm({
                              kind: 'kanshi',
                              stem: selectedPoint.stem,
                              branch: selectedPoint.branch,
                              context: selectedPoint.label,
                            })
                          }
                        >
                          {selectedPoint.stem}
                          {selectedPoint.branch}
                        </button>
                      </span>
                      <span>
                        五行：
                        <button
                          type="button"
                          className="term-trigger term-trigger--inline"
                          style={{ fontWeight: 700, color: ELEMENT_INFO[selectedPoint.element].color }}
                          onClick={() =>
                            setSelectedTerm({
                              kind: 'element',
                              element: selectedPoint.element,
                              context: selectedPoint.label,
                            })
                          }
                        >
                          {selectedPoint.element}
                        </button>
                      </span>
                      <span>
                        通変星：
                        <button
                          type="button"
                          className="term-trigger term-trigger--inline"
                          style={{ fontWeight: 700 }}
                          onClick={() =>
                            setSelectedTerm({
                              kind: 'tenGod',
                              tenGod: selectedPoint.tenGod,
                              context: selectedPoint.label,
                            })
                          }
                        >
                          {selectedPoint.tenGod}（{TEN_GOD_INFO[selectedPoint.tenGod].short}）
                        </button>
                      </span>
                      <span>
                        十二運：
                        <button
                          type="button"
                          className="term-trigger term-trigger--inline"
                          style={{ fontWeight: 700 }}
                          onClick={() =>
                            setSelectedTerm({
                              kind: 'twelveStage',
                              stage: selectedPoint.twelveStage,
                              context: selectedPoint.label,
                            })
                          }
                        >
                          {selectedPoint.twelveStage}（{TWELVE_STAGE_INFO[selectedPoint.twelveStage].short}）
                        </button>
                      </span>
                    </div>

                    <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                      {selectedPoint.advice}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="notice-banner">
                大運（一生の運気曲線）を表示するには、上部の入力欄で性別（「男性」または「女性」）をご選択ください。
              </div>
            )}
          </div>
        </div>
      </article>

      {/* ===== B. 日々の心身バイオリズム（身体・感情・知性） ===== */}
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">心身曲線</span>
            <span className="vertical-title__sub">31日間の波</span>
          </div>

          <div>
            <h2 className="section-heading">心身バイオリズム（身体・感情・知性）</h2>
            <p className="section-sub">
              生年月日からの経過日数に基づく伝統的な3周期の波形です。<strong>0％付近は「転換日」</strong>と呼ばれ、体調や気分の揺らぎに少し気を配ると良い日です。
            </p>

            <div className="bio-toolbar no-print">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setRefDate((d) => shiftDateParts(d, -7));
                  setSelectedDayIdx(15);
                }}
              >
                ← 7日前
              </button>
              <strong style={{ fontSize: '0.96rem', letterSpacing: '0.06em' }}>
                {refDate.year}年{refDate.month}月{refDate.day}日 中心（前後15日）
              </strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setRefDate(today);
                    setSelectedDayIdx(15);
                  }}
                >
                  今日
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setRefDate((d) => shiftDateParts(d, 7));
                    setSelectedDayIdx(15);
                  }}
                >
                  7日後 →
                </button>
              </div>
            </div>

            <div className="bio-legend no-print" style={{ marginBottom: 8 }}>
              <label className="checkbox-row" style={{ marginTop: 0 }}>
                <input
                  type="checkbox"
                  checked={showPhysical}
                  onChange={(e) => setShowPhysical(e.target.checked)}
                />
                <span className="bio-line-swatch" style={{ background: '#b43a2a' }} />
                身体（23日周期）
              </label>
              <label className="checkbox-row" style={{ marginTop: 0 }}>
                <input
                  type="checkbox"
                  checked={showEmotional}
                  onChange={(e) => setShowEmotional(e.target.checked)}
                />
                <span className="bio-line-swatch" style={{ background: '#2f6f4e' }} />
                感情（28日周期）
              </label>
              <label className="checkbox-row" style={{ marginTop: 0 }}>
                <input
                  type="checkbox"
                  checked={showIntellectual}
                  onChange={(e) => setShowIntellectual(e.target.checked)}
                />
                <span className="bio-line-swatch" style={{ background: '#233547' }} />
                知性（33日周期）
              </label>
            </div>

            <div className="bio-chart-box">
              <svg
                className="bio-svg"
                viewBox={`0 0 ${pW} ${pH}`}
                role="img"
                aria-label="身体・感情・知性 バイオリズム3曲線グラフ"
              >
                {/* Y軸水平線 */}
                {[100, 50, 0, -50, -100].map((v) => {
                  const y = bioY(v);
                  return (
                    <g key={v}>
                      <line
                        x1={pPad.left}
                        y1={y}
                        x2={pPad.left + pPlotW}
                        y2={y}
                        stroke={v === 0 ? '#2c241b' : '#d5cbb8'}
                        strokeWidth={v === 0 ? '1.3' : '0.8'}
                        strokeDasharray={v === 0 ? undefined : '4 4'}
                      />
                      <text
                        x={pPad.left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fontWeight={v === 0 ? '700' : '400'}
                        fill={v === 0 ? '#1e1b18' : '#5c5348'}
                      >
                        {v > 0 ? `+${v}%` : `${v}%`}
                      </text>
                    </g>
                  );
                })}

                {/* 選択日の縦ライン */}
                <line
                  x1={bioX(selectedDayIdx)}
                  y1={pPad.top}
                  x2={bioX(selectedDayIdx)}
                  y2={pPad.top + pPlotH}
                  stroke="#9a7b48"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />

                {/* 基準日（中央）ラベル */}
                <text
                  x={bioX(15)}
                  y={pPad.top - 7}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#5c5348"
                >
                  基準日
                </text>

                {/* 3曲線 */}
                {showPhysical && (
                  <path
                    d={physicalPath}
                    fill="none"
                    stroke="#b43a2a"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
                {showEmotional && (
                  <path
                    d={emotionalPath}
                    fill="none"
                    stroke="#2f6f4e"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
                {showIntellectual && (
                  <path
                    d={intellectualPath}
                    fill="none"
                    stroke="#233547"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}

                {/* 選択日のマーカー */}
                {showPhysical && (
                  <circle
                    cx={bioX(selectedDayIdx)}
                    cy={bioY(selectedDay.physical)}
                    r="5.5"
                    fill="#b43a2a"
                    stroke="#fdfbf6"
                    strokeWidth="1.8"
                  />
                )}
                {showEmotional && (
                  <circle
                    cx={bioX(selectedDayIdx)}
                    cy={bioY(selectedDay.emotional)}
                    r="5.5"
                    fill="#2f6f4e"
                    stroke="#fdfbf6"
                    strokeWidth="1.8"
                  />
                )}
                {showIntellectual && (
                  <circle
                    cx={bioX(selectedDayIdx)}
                    cy={bioY(selectedDay.intellectual)}
                    r="5.5"
                    fill="#233547"
                    stroke="#fdfbf6"
                    strokeWidth="1.8"
                  />
                )}

                {/* X軸日付ラベル（5日おき） */}
                {days.map((d, i) => {
                  const showTick = i % 5 === 0 || i === selectedDayIdx;
                  if (!showTick) return null;
                  return (
                    <text
                      key={d.dateStr}
                      x={bioX(i)}
                      y={pPad.top + pPlotH + 20}
                      textAnchor="middle"
                      fontSize={i === selectedDayIdx ? '11.5' : '10.5'}
                      fontWeight={i === selectedDayIdx ? '700' : '400'}
                      fill={i === selectedDayIdx ? '#b43a2a' : '#5c5348'}
                    >
                      {d.monthDayLabel}
                    </text>
                  );
                })}

                {/* 各日クリック用透明オーバーレイ */}
                {days.map((d, i) => {
                  const slotW = pPlotW / (days.length - 1);
                  return (
                    <rect
                      key={`hit-${d.dateStr}`}
                      x={bioX(i) - slotW / 2}
                      y={pPad.top}
                      width={slotW}
                      height={pPlotH}
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedDayIdx(i)}
                    >
                      <title>{`${d.dateStr} 身体:${d.physical}% 感情:${d.emotional}% 知性:${d.intellectual}%`}</title>
                    </rect>
                  );
                })}
              </svg>
            </div>

            {/* 選択日のステータスカード */}
            <div className="kantei-frame--tint" style={{ marginTop: 14 }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div>
                  <strong style={{ fontSize: '1.1rem', letterSpacing: '0.06em' }}>
                    {selectedDay.dateStr} の心身コンディション
                  </strong>
                  <span className="muted-note" style={{ marginLeft: 8, fontSize: '0.8rem' }}>
                    生後 {selectedDay.daysSinceBirth.toLocaleString()} 日目
                  </span>
                </div>
                {selectedDay.criticalAxes.length > 0 && (
                  <span className="pill pill--vermilion">
                    転換日：{selectedDay.criticalAxes.join('・')}
                  </span>
                )}
              </div>

              <div className="three-col" style={{ marginBottom: 10 }}>
                {[
                  {
                    label: '身体（体力・調子）',
                    val: selectedDay.physical,
                    color: '#b43a2a',
                    isCrit: selectedDay.criticalAxes.includes('身体'),
                  },
                  {
                    label: '感情（気分・感性）',
                    val: selectedDay.emotional,
                    color: '#2f6f4e',
                    isCrit: selectedDay.criticalAxes.includes('感情'),
                  },
                  {
                    label: '知性（集中・判断）',
                    val: selectedDay.intellectual,
                    color: '#233547',
                    isCrit: selectedDay.criticalAxes.includes('知性'),
                  },
                ].map((item) => {
                  const status = getBioStatus(item.val, item.isCrit);
                  const barPct = Math.round((item.val + 100) / 2);
                  return (
                    <div key={item.label} className="kantei-frame--subtle" style={{ padding: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: item.color }}>
                          {item.label}
                        </span>
                        <strong style={{ fontSize: '1.05rem', color: item.color }}>
                          {item.val > 0 ? `+${item.val}%` : `${item.val}%`}
                        </strong>
                      </div>
                      <div className="metric-bar__track" style={{ marginBottom: 5 }}>
                        <div
                          className="metric-bar__fill"
                          style={{ width: `${barPct}%`, background: item.color }}
                        />
                      </div>
                      <span style={{ fontSize: '0.76rem', fontWeight: 700, color: status.color }}>
                        {status.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                {selectedDay.summary}
              </p>
            </div>
          </div>
        </div>
      </article>

      <TermMeaningModal term={selectedTerm} onClose={() => setSelectedTerm(null)} />
    </div>
  );
}
