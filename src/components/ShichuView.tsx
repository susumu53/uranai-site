import { useState } from 'react';
import {
  ELEMENT_INFO,
  ELEMENTS,
  PILLAR_MEANINGS,
  SHICHU_GLOSSARY,
  TEN_GODS,
  TEN_GOD_INFO,
  TWELVE_STAGES,
  TWELVE_STAGE_INFO,
  type TenGod,
  type TwelveStage,
} from '../engine/shichu/constants';
import type { ShichuResult, Pillar } from '../engine/shichu/calculator';
import { FiveElementChart } from './FiveElementChart';
import { TermMeaningModal, type SelectedTerm } from './TermMeaningModal';

interface ShichuViewProps {
  shichu: ShichuResult;
}

export function ShichuView({ shichu }: ShichuViewProps) {
  const [selectedTerm, setSelectedTerm] = useState<SelectedTerm | null>(null);

  // 伝統的な右から左（年→月→日→時）の並び
  const columns: Array<{ label: Pillar['label']; pillar: Pillar | null }> = [
    { label: '時柱', pillar: shichu.hourPillar },
    { label: '日柱', pillar: shichu.dayPillar },
    { label: '月柱', pillar: shichu.monthPillar },
    { label: '年柱', pillar: shichu.yearPillar },
  ];

  // 命式内に出現する通変星・十二運と出現箇所を抽出（解説カード用）
  const activePillars = [
    shichu.yearPillar,
    shichu.monthPillar,
    shichu.dayPillar,
    shichu.hourPillar,
  ].filter((p): p is Pillar => p !== null);

  const tenGodPlaces = new Map<TenGod, string[]>();
  const stagePlaces = new Map<TwelveStage, string[]>();

  for (const p of activePillars) {
    if (p.tenGod !== '日主') {
      const list = tenGodPlaces.get(p.tenGod) ?? [];
      list.push(`${p.label}・天干`);
      tenGodPlaces.set(p.tenGod, list);
    }
    const hiddenLabel = p.label === '月柱' ? '月柱・蔵干（中心星）' : `${p.label}・蔵干`;
    const hiddenList = tenGodPlaces.get(p.hiddenTenGod) ?? [];
    hiddenList.push(hiddenLabel);
    tenGodPlaces.set(p.hiddenTenGod, hiddenList);

    const sList = stagePlaces.get(p.twelveStage) ?? [];
    sList.push(p.label);
    stagePlaces.set(p.twelveStage, sList);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">四柱推命式</span>
            <span className="vertical-title__sub">
              {shichu.threePillarMode ? '三柱モード' : '四柱モード'}
            </span>
          </div>

          <div>
            <h2 className="section-heading">命式表（年・月・日・時柱）</h2>
            <p className="section-sub">
              太陽黄経に基づく節入り（{shichu.jieName}）を基準に算出した命式表です。
              {shichu.threePillarMode && ' 出生時刻が未設定のため、時柱を除いた三柱推命で算出しています。'}
            </p>
            <div className="term-hint no-print">
              <span aria-hidden="true" style={{ color: 'var(--vermilion)' }}>※</span>
              点線付きの「<strong>干支・五行・通変星・十二運</strong>」をクリックすると詳しい意味が開きます。
            </div>

            <div className="table-scroll">
              <table className="meishiki-table">
                <thead>
                  <tr>
                    <th>
                      項目
                      <span className="th-sub">表す意味</span>
                    </th>
                    {columns.map((col) => (
                      <th key={col.label}>
                        {col.pillar ? (
                          <button
                            type="button"
                            className="term-trigger"
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'kanshi',
                                stem: col.pillar!.stem,
                                branch: col.pillar!.branch,
                                context: `${col.label}（${PILLAR_MEANINGS[col.label].short}）`,
                              })
                            }
                            aria-label={`${col.label}の干支「${col.pillar.stem}${col.pillar.branch}」の意味を表示`}
                          >
                            <span>{col.label}</span>
                            <span className="th-sub">{PILLAR_MEANINGS[col.label].short}</span>
                          </button>
                        ) : (
                          <>
                            {col.label}
                            <span className="th-sub">{PILLAR_MEANINGS[col.label].short}</span>
                          </>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>
                      通変星（天干）
                      <span className="th-sub">表に出る才能</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <button
                            type="button"
                            className="term-trigger"
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'tenGod',
                                tenGod: col.pillar!.tenGod,
                                context: `${col.label}・天干`,
                              })
                            }
                            aria-label={`通変星「${col.pillar.tenGod}」の意味を表示`}
                          >
                            <strong
                              style={{
                                color:
                                  col.pillar.tenGod === '日主'
                                    ? 'var(--vermilion)'
                                    : 'var(--ink)',
                              }}
                            >
                              {col.pillar.tenGod}
                            </strong>
                            <span className="pillar-meta">
                              {TEN_GOD_INFO[col.pillar.tenGod].short}
                            </span>
                          </button>
                        ) : (
                          <span className="pillar-unknown">不明</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>
                      天干（陰陽五行）
                      <span className="th-sub">精神・外面の気質</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                            <button
                              type="button"
                              className="term-trigger"
                              onClick={() =>
                                setSelectedTerm({
                                  kind: 'stem',
                                  stem: col.pillar!.stem,
                                  context: `${col.label}・天干`,
                                })
                              }
                              aria-label={`天干「${col.pillar.stem}」の意味を表示`}
                            >
                              <span
                                className="pillar-kanji"
                                style={{ color: ELEMENT_INFO[col.pillar.stemElement].color }}
                              >
                                {col.pillar.stem}
                              </span>
                            </button>
                            <span className="pillar-meta">
                              {col.pillar.stemReading}・
                              <button
                                type="button"
                                className="term-trigger term-trigger--inline"
                                style={{
                                  color: ELEMENT_INFO[col.pillar.stemElement].color,
                                  fontWeight: 700,
                                  fontSize: '0.72rem',
                                }}
                                onClick={() =>
                                  setSelectedTerm({
                                    kind: 'element',
                                    element: col.pillar!.stemElement,
                                    context: `${col.label}・天干「${col.pillar!.stem}」の五行`,
                                  })
                                }
                                aria-label={`五行「${col.pillar.stemElement}」の意味を表示`}
                              >
                                {col.pillar.stemElement}
                              </button>
                            </span>
                          </div>
                        ) : (
                          <span className="pillar-unknown">時柱不明</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>
                      地支（陰陽五行）
                      <span className="th-sub">現実・環境・行動</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                            <button
                              type="button"
                              className="term-trigger"
                              onClick={() =>
                                setSelectedTerm({
                                  kind: 'branch',
                                  branch: col.pillar!.branch,
                                  context: `${col.label}・地支`,
                                })
                              }
                              aria-label={`地支「${col.pillar.branch}」の意味を表示`}
                            >
                              <span
                                className="pillar-kanji"
                                style={{ color: ELEMENT_INFO[col.pillar.branchElement].color }}
                              >
                                {col.pillar.branch}
                              </span>
                            </button>
                            <span className="pillar-meta">
                              {col.pillar.branchReading}・
                              <button
                                type="button"
                                className="term-trigger term-trigger--inline"
                                style={{
                                  color: ELEMENT_INFO[col.pillar.branchElement].color,
                                  fontWeight: 700,
                                  fontSize: '0.72rem',
                                }}
                                onClick={() =>
                                  setSelectedTerm({
                                    kind: 'element',
                                    element: col.pillar!.branchElement,
                                    context: `${col.label}・地支「${col.pillar!.branch}」の五行`,
                                  })
                                }
                                aria-label={`五行「${col.pillar.branchElement}」の意味を表示`}
                              >
                                {col.pillar.branchElement}
                              </button>
                            </span>
                          </div>
                        ) : (
                          <span className="pillar-unknown">（三柱鑑定）</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>
                      蔵干
                      <span className="th-sub">内に秘めた本音</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <div>
                            <div style={{ display: 'inline-flex', gap: 3, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                              {col.pillar.hiddenStems.map((hs, idx) => (
                                <span key={`${hs}-${idx}`}>
                                  <button
                                    type="button"
                                    className="term-trigger term-trigger--inline"
                                    onClick={() =>
                                      setSelectedTerm({
                                        kind: 'stem',
                                        stem: hs,
                                        context: `${col.label}・蔵干${hs === col.pillar!.mainHiddenStem ? '（本気）' : ''}`,
                                      })
                                    }
                                    aria-label={`蔵干「${hs}」の意味を表示`}
                                  >
                                    {hs}
                                  </button>
                                  {idx < col.pillar!.hiddenStems.length - 1 && '・'}
                                </span>
                              ))}
                            </div>
                            <span className="pillar-meta">本気：{col.pillar.mainHiddenStem}</span>
                          </div>
                        ) : (
                          <span className="pillar-unknown">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>
                      蔵干通変星
                      <span className="th-sub">内面の才能・軸</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <button
                            type="button"
                            className="term-trigger"
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'tenGod',
                                tenGod: col.pillar!.hiddenTenGod,
                                context: col.label === '月柱' ? '月柱・蔵干（中心星）' : `${col.label}・蔵干`,
                              })
                            }
                            aria-label={`蔵干通変星「${col.pillar.hiddenTenGod}」の意味を表示`}
                          >
                            <strong style={{ color: 'var(--indigo)' }}>
                              {col.pillar.hiddenTenGod}
                            </strong>
                            <span className="pillar-meta">
                              {TEN_GOD_INFO[col.pillar.hiddenTenGod].short}
                            </span>
                          </button>
                        ) : (
                          <span className="pillar-unknown">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>
                      十二運
                      <span className="th-sub">エネルギーの質</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <button
                            type="button"
                            className="term-trigger"
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'twelveStage',
                                stage: col.pillar!.twelveStage,
                                context: col.label,
                              })
                            }
                            aria-label={`十二運「${col.pillar.twelveStage}」の意味を表示`}
                          >
                            <strong>{col.pillar.twelveStage}</strong>
                            <span className="pillar-meta">
                              {TWELVE_STAGE_INFO[col.pillar.twelveStage].short}
                            </span>
                          </button>
                        ) : (
                          <span className="pillar-unknown">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="meta-strip">
              <span>
                <strong>節気基準：</strong>
                {shichu.solarYear}年（{shichu.jieName}期）
              </span>
              <span>
                <strong>日主：</strong>
                <button
                  type="button"
                  className="term-trigger term-trigger--inline"
                  style={{ fontWeight: 700 }}
                  onClick={() =>
                    setSelectedTerm({
                      kind: 'stem',
                      stem: shichu.dayPillar.stem,
                      context: '日主（あなた自身）',
                    })
                  }
                >
                  {shichu.dayPillar.stem}（{shichu.dayMasterProfile.symbol}）
                </button>
                ・
                <button
                  type="button"
                  className="term-trigger term-trigger--inline"
                  style={{ color: ELEMENT_INFO[shichu.dayMasterProfile.element].color, fontWeight: 700 }}
                  onClick={() =>
                    setSelectedTerm({
                      kind: 'element',
                      element: shichu.dayMasterProfile.element,
                      context: '日主の五行',
                    })
                  }
                >
                  {shichu.dayMasterProfile.element}
                </button>
                の{shichu.dayMasterProfile.polarity}
              </span>
              <span>
                <strong>中心星：</strong>
                <button
                  type="button"
                  className="term-trigger term-trigger--inline"
                  style={{ fontWeight: 700, color: 'var(--indigo)' }}
                  onClick={() =>
                    setSelectedTerm({
                      kind: 'tenGod',
                      tenGod: shichu.mainStar,
                      context: '中心星（月柱・蔵干）',
                    })
                  }
                >
                  {shichu.mainStar}（{shichu.mainStarInfo.short}）
                </button>
              </span>
              <span>
                <strong>日主の勢い：</strong>
                <span
                  className={`pill ${
                    shichu.dayMasterStrength.level === '身旺'
                      ? 'pill--vermilion'
                      : shichu.dayMasterStrength.level === '身弱'
                      ? 'pill--indigo'
                      : 'pill--wood'
                  }`}
                >
                  {shichu.dayMasterStrength.level}（{shichu.dayMasterStrength.score}点
                  {shichu.dayMasterStrength.gotSeason ? '・得令' : ''}）
                </span>
              </span>
              <span>
                <strong>空亡（天中殺）：</strong>
                {shichu.emptyBranches.map((eb, i) => (
                  <span key={eb}>
                    <button
                      type="button"
                      className="term-trigger term-trigger--inline"
                      style={{ color: 'var(--vermilion)', fontWeight: 700 }}
                      onClick={() =>
                        setSelectedTerm({
                          kind: 'branch',
                          branch: eb,
                          context: '空亡（天中殺）の干支',
                        })
                      }
                    >
                      {eb}
                    </button>
                    {i === 0 && '・'}
                  </span>
                ))}
              </span>
            </div>

            {/* ===== あなたの命式に出てくる星の意味 ===== */}
            <div className="kantei-frame--tint" style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <strong style={{ fontSize: '0.96rem' }}>
                  {shichu.dayMasterStrength.label}
                </strong>
                <span className="pill">
                  勢いスコア：{shichu.dayMasterStrength.score} / 100
                </span>
                <span className="pill">
                  {shichu.dayMasterStrength.gotSeason ? '得令（月支の助けあり）' : '失令（環境調和を意識）'}
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginBottom: 4 }}>
                {shichu.dayMasterStrength.summary}
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--indigo)' }}>
                <strong>金運・仕事への活かし方：</strong>
                {shichu.dayMasterStrength.businessAdvice}
              </p>
            </div>

            <div style={{ marginTop: 26 }}>
              <h3 className="section-heading">あなたの命式に出てくる星の意味</h3>
              <p className="section-sub">
                上の命式表に現れた「4つの柱」「通変星」「十二運」「空亡」が、それぞれ何を表すのかをまとめました。
              </p>

              {/* 1. 四柱の意味 */}
              <h4 className="sub-heading">① 四つの柱が表す人生の領域</h4>
              <div className="star-guide-grid" style={{ marginBottom: 18 }}>
                {(['年柱', '月柱', '日柱', '時柱'] as const).map((label) => {
                  const p = columns.find((c) => c.label === label)?.pillar ?? null;
                  const m = PILLAR_MEANINGS[label];
                  return (
                    <div key={label} className="star-guide-card">
                      <div className="star-guide-card__head">
                        <strong>{label}</strong>
                        <span className="pill">{m.ageRange}</span>
                      </div>
                      <div className="star-guide-card__value">
                        {p ? (
                          <button
                            type="button"
                            className="term-trigger term-trigger--inline"
                            style={{ fontWeight: 700 }}
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'kanshi',
                                stem: p.stem,
                                branch: p.branch,
                                context: `${label}（${m.short}）`,
                              })
                            }
                          >
                            {p.stem}
                            {p.branch}
                            <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 4 }}>
                              （{m.short}）
                            </span>
                          </button>
                        ) : (
                          <span className="muted-note" style={{ fontSize: '0.88rem' }}>
                            不明（{m.short}）
                          </span>
                        )}
                      </div>
                      <p className="star-guide-card__desc">{m.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* 2. 通変星の意味 */}
              <h4 className="sub-heading">② 命式にある「通変星（才能・役割）」の意味</h4>
              <div className="star-guide-grid" style={{ marginBottom: 18 }}>
                {Array.from(tenGodPlaces.entries()).map(([star, places]) => {
                  const info = TEN_GOD_INFO[star];
                  const isMain = star === shichu.mainStar;
                  return (
                    <div
                      key={star}
                      className={`star-guide-card ${isMain ? 'star-guide-card--accent' : ''}`}
                    >
                      <div className="star-guide-card__head">
                        <button
                          type="button"
                          className="term-trigger term-trigger--inline"
                          style={{ fontWeight: 700 }}
                          onClick={() =>
                            setSelectedTerm({
                              kind: 'tenGod',
                              tenGod: star,
                              context: places.join('・'),
                            })
                          }
                        >
                          <strong>{star}</strong>
                          <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 4 }}>
                            {info.short}
                          </span>
                        </button>
                        {isMain && <span className="pill pill--vermilion">中心星</span>}
                      </div>
                      <div className="star-guide-card__tags">
                        {places.map((pl) => (
                          <span key={pl} className="pill pill--indigo">
                            {pl}
                          </span>
                        ))}
                        <span className="pill">テーマ：{info.theme}</span>
                      </div>
                      <p className="star-guide-card__desc">{info.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* 3. 十二運の意味 */}
              <h4 className="sub-heading">③ 命式にある「十二運（エネルギーの質）」の意味</h4>
              <div className="star-guide-grid" style={{ marginBottom: 18 }}>
                {Array.from(stagePlaces.entries()).map(([stage, places]) => {
                  const info = TWELVE_STAGE_INFO[stage];
                  return (
                    <div key={stage} className="star-guide-card">
                      <div className="star-guide-card__head">
                        <button
                          type="button"
                          className="term-trigger term-trigger--inline"
                          style={{ fontWeight: 700 }}
                          onClick={() =>
                            setSelectedTerm({
                              kind: 'twelveStage',
                              stage,
                              context: places.join('・'),
                            })
                          }
                        >
                          <strong>{stage}</strong>
                          <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 4 }}>
                            {info.short}
                          </span>
                        </button>
                        <span className="pill">勢い {info.energy}/12</span>
                      </div>
                      <div className="star-guide-card__tags">
                        {places.map((pl) => (
                          <span key={pl} className="pill">
                            {pl}
                          </span>
                        ))}
                      </div>
                      <p className="star-guide-card__desc">{info.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* 4. 空亡（天中殺）の意味 */}
              <div className="kantei-frame--tint">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <h4 style={{ fontSize: '0.96rem', color: 'var(--vermilion)', fontWeight: 700 }}>
                    ④ 空亡（天中殺）：{shichu.emptyBranches[0]}・{shichu.emptyBranches[1]} の意味
                  </h4>
                  <span className="pill pill--vermilion">見直し・充電の干支</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  空亡は「運が悪い時期」ではなく、<strong>天の後押しが一時的に静まる「充電・整理・学び直し」の期間</strong>です。
                  {shichu.emptyBranches[0]}年・{shichu.emptyBranches[1]}年は、急いで転職・独立・大きな契約に踏み切るよりも、身の回りの見直しやスキル磨き、周囲への感謝に時間を使うと、次の発展期に大きく実を結びます。
                </p>
              </div>
            </div>

            <div style={{ marginTop: 26 }}>
              <h3 className="section-heading">五行バランス（木・火・土・金・水）</h3>
              <FiveElementChart
                counts={shichu.elementCounts}
                ratios={shichu.elementRatios}
                strongElements={shichu.strongElements}
                weakElements={shichu.weakElements}
                onSelectElement={(el) =>
                  setSelectedTerm({ kind: 'element', element: el, context: '命式の五行バランス' })
                }
              />
            </div>

            <div className="two-col" style={{ marginTop: 22 }}>
              <div className="kantei-frame--subtle">
                <h3 className="section-heading">本質・性格（{shichu.dayMasterProfile.natureTitle}）</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                  {shichu.summaries.personality}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="kantei-frame--subtle">
                  <h3 className="section-heading">仕事・才能</h3>
                  <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                    {shichu.summaries.work}
                  </p>
                </div>
                <div className="kantei-frame--subtle">
                  <h3 className="section-heading">恋愛・対人運</h3>
                  <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                    {shichu.summaries.love}
                  </p>
                </div>
              </div>
            </div>

            <div className="kantei-frame--tint" style={{ marginTop: 16 }}>
              <h3 className="section-heading">五行からみた開運アドバイス</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                {shichu.summaries.luckAdvice}
              </p>
            </div>
          </div>
        </div>
      </article>

      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">大運と年運</span>
            <span className="vertical-title__sub">時の流れ</span>
          </div>

          <div>
            <h2 className="section-heading">大運（10年ごとの運気推移）</h2>
            <p className="section-sub">
              <strong>大運とは</strong>、人生の中でおよそ10年ごとに切り替わる「大きな季節（環境・テーマの移り変わり）」です。
              <strong>立運年齢</strong>は最初の切り替わり時期、<strong>順行・逆行</strong>は月柱からどの向きへ干支を進めるかを表します。
            </p>
            <div className="term-hint no-print">
              <span aria-hidden="true" style={{ color: 'var(--vermilion)' }}>※</span>
              表の中の「<strong>干支・五行・通変星・十二運</strong>」をクリックすると意味が表示されます。
            </div>
            {shichu.dayun ? (
              <>
                <p className="section-sub" style={{ marginTop: -2 }}>
                  あなたの設定：<strong>{shichu.dayun.directionLabel}大運</strong> ／ 立運年齢：
                  <strong>{shichu.dayun.startAge}歳</strong> ／ 現在の満年齢：
                  <strong style={{ color: 'var(--vermilion)' }}>{shichu.currentAge}歳</strong>
                  （現在の年代を朱色で強調表示）
                </p>
                {shichu.dayun.isBeforeStartAge && (
                  <div className="notice-banner" style={{ marginBottom: 14 }}>
                    現在（満{shichu.currentAge}歳）は立運前（0〜{shichu.dayun.startAge - 1}歳）のため、命式の「月柱」の運気が土台となる時期です。
                  </div>
                )}
                <div className="table-scroll" style={{ marginBottom: 24 }}>
                  <table className="fortune-table">
                    <thead>
                      <tr>
                        <th>年齢（西暦目安）</th>
                        <th>干支</th>
                        <th>五行</th>
                        <th>通変星</th>
                        <th>十二運</th>
                        <th>この期の意味・テーマ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shichu.dayun.periods.map((p) => {
                        const ctx = `大運 ${p.startAge}〜${p.endAge}歳`;
                        return (
                          <tr key={p.startAge} className={p.isCurrent ? 'is-current' : ''}>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div>
                                {p.startAge}〜{p.endAge}歳
                                {p.isCurrent && (
                                  <span className="pill pill--vermilion" style={{ marginLeft: 6 }}>
                                    現在
                                  </span>
                                )}
                              </div>
                              <span className="pillar-meta">
                                {p.startYear}〜{p.endYear}年頃
                              </span>
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                className="term-trigger term-trigger--inline"
                                style={{ fontWeight: 700, fontSize: '1.05rem' }}
                                onClick={() =>
                                  setSelectedTerm({
                                    kind: 'kanshi',
                                    stem: p.stem,
                                    branch: p.branch,
                                    context: ctx,
                                  })
                                }
                                aria-label={`${ctx}の干支「${p.stem}${p.branch}」の意味を表示`}
                              >
                                {p.stem}
                                {p.branch}
                              </button>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="term-trigger term-trigger--inline"
                                style={{ color: ELEMENT_INFO[p.element].color, fontWeight: 700 }}
                                onClick={() =>
                                  setSelectedTerm({
                                    kind: 'element',
                                    element: p.element,
                                    context: ctx,
                                  })
                                }
                                aria-label={`${ctx}の五行「${p.element}」の意味を表示`}
                              >
                                {p.element}
                              </button>
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                className="term-trigger term-trigger--inline"
                                onClick={() =>
                                  setSelectedTerm({
                                    kind: 'tenGod',
                                    tenGod: p.tenGod,
                                    context: ctx,
                                  })
                                }
                                aria-label={`${ctx}の通変星「${p.tenGod}」の意味を表示`}
                              >
                                {p.tenGod}
                              </button>
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                className="term-trigger term-trigger--inline"
                                onClick={() =>
                                  setSelectedTerm({
                                    kind: 'twelveStage',
                                    stage: p.twelveStage,
                                    context: ctx,
                                  })
                                }
                                aria-label={`${ctx}の十二運「${p.twelveStage}」の意味を表示`}
                              >
                                {p.twelveStage}
                              </button>
                            </td>
                            <td className="fortune-meaning-cell">
                              {TEN_GOD_INFO[p.tenGod].short}（{TEN_GOD_INFO[p.tenGod].theme}）／{' '}
                              {TWELVE_STAGE_INFO[p.twelveStage].short}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="notice-banner" style={{ marginBottom: 22 }}>
                大運（10年運）は年干の陰陽と性別から順行・逆行を決定します。上部の入力欄で「男性」または「女性」を選択すると表示されます。
              </div>
            )}

            <h2 className="section-heading">年運（今年〜今後5年）</h2>
            <p className="section-sub">
              <strong>年運とは</strong>、1年ごとに巡ってくる「その年の追い風とテーマ」です。空亡年（
              {shichu.emptyBranches[0]}・{shichu.emptyBranches[1]}年）は焦らず学びと整えに充てると吉です。
            </p>
            <div className="table-scroll" style={{ marginBottom: 24 }}>
              <table className="fortune-table">
                <thead>
                  <tr>
                    <th>西暦（年齢）</th>
                    <th>年干支</th>
                    <th>五行</th>
                    <th>通変星</th>
                    <th>十二運</th>
                    <th>この年の意味・テーマ</th>
                    <th>備考</th>
                  </tr>
                </thead>
                <tbody>
                  {shichu.nenun.map((n) => {
                    const ctx = `年運 ${n.year}年（${n.age}歳）`;
                    return (
                      <tr key={n.year} className={n.isCurrentYear ? 'is-current' : ''}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {n.year}年（{n.age}歳）
                          {n.isCurrentYear && (
                            <span className="pill pill--indigo" style={{ marginLeft: 6 }}>
                              今年
                            </span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="term-trigger term-trigger--inline"
                            style={{ fontWeight: 700, fontSize: '1.05rem' }}
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'kanshi',
                                stem: n.stem,
                                branch: n.branch,
                                context: ctx,
                              })
                            }
                            aria-label={`${ctx}の干支「${n.stem}${n.branch}」の意味を表示`}
                          >
                            {n.stem}
                            {n.branch}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="term-trigger term-trigger--inline"
                            style={{ color: ELEMENT_INFO[n.element].color, fontWeight: 700 }}
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'element',
                                element: n.element,
                                context: ctx,
                              })
                            }
                            aria-label={`${ctx}の五行「${n.element}」の意味を表示`}
                          >
                            {n.element}
                          </button>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="term-trigger term-trigger--inline"
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'tenGod',
                                tenGod: n.tenGod,
                                context: ctx,
                              })
                            }
                            aria-label={`${ctx}の通変星「${n.tenGod}」の意味を表示`}
                          >
                            {n.tenGod}
                          </button>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="term-trigger term-trigger--inline"
                            onClick={() =>
                              setSelectedTerm({
                                kind: 'twelveStage',
                                stage: n.twelveStage,
                                context: ctx,
                              })
                            }
                            aria-label={`${ctx}の十二運「${n.twelveStage}」の意味を表示`}
                          >
                            {n.twelveStage}
                          </button>
                        </td>
                        <td className="fortune-meaning-cell">
                          {TEN_GOD_INFO[n.tenGod].short}（{TEN_GOD_INFO[n.tenGod].theme}）／{' '}
                          {TWELVE_STAGE_INFO[n.twelveStage].short}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {n.isKuubou ? (
                            <span className="pill pill--vermilion">空亡年・基盤整備</span>
                          ) : (
                            <span className="muted-note">通常年</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ===== 折りたたみ用語・星一覧ガイド ===== */}
            <details className="glossary-details no-print">
              <summary className="glossary-summary">
                <span>四柱推命 用語・星一覧ガイド（タップで開く）</span>
                <span className="muted-note" style={{ fontSize: '0.8rem' }}>
                  基本用語12・五行・通変星10・十二運12
                </span>
              </summary>
              <div className="glossary-body">
                <h4 className="sub-heading">基本用語の意味</h4>
                <div className="star-guide-grid" style={{ marginBottom: 18 }}>
                  {SHICHU_GLOSSARY.map((item) => (
                    <div key={item.term} className="star-guide-card">
                      <div className="star-guide-card__head">
                        <strong>{item.term}</strong>
                      </div>
                      <div className="muted-note" style={{ fontSize: '0.78rem', color: 'var(--gold)', fontWeight: 700 }}>
                        {item.short}
                      </div>
                      <p className="star-guide-card__desc">{item.description}</p>
                    </div>
                  ))}
                </div>

                <h4 className="sub-heading">五行（木・火・土・金・水）の意味</h4>
                <div className="star-guide-grid" style={{ marginBottom: 18 }}>
                  {ELEMENTS.map((el) => {
                    const info = ELEMENT_INFO[el];
                    return (
                      <div key={el} className="star-guide-card">
                        <div className="star-guide-card__head">
                          <strong style={{ color: info.color }}>{info.name}</strong>
                          <span className="pill" style={{ color: info.color, borderColor: info.color, backgroundColor: info.bgColor }}>
                            {info.season}・{info.direction}
                          </span>
                        </div>
                        <div className="muted-note" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                          {info.keywords}
                        </div>
                        <p className="star-guide-card__desc">{info.description}</p>
                      </div>
                    );
                  })}
                </div>

                <h4 className="sub-heading">通変星 10種一覧</h4>
                <div className="star-guide-grid" style={{ marginBottom: 18 }}>
                  {TEN_GODS.map((star) => {
                    const info = TEN_GOD_INFO[star];
                    const hasStar = tenGodPlaces.has(star);
                    return (
                      <div
                        key={star}
                        className={`star-guide-card ${hasStar ? 'star-guide-card--accent' : ''}`}
                      >
                        <div className="star-guide-card__head">
                          <strong>
                            {star}
                            <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 6 }}>
                              {info.short}
                            </span>
                          </strong>
                          {hasStar && <span className="pill pill--vermilion">命式あり</span>}
                        </div>
                        <p className="star-guide-card__desc">{info.description}</p>
                      </div>
                    );
                  })}
                </div>

                <h4 className="sub-heading">十二運 12種一覧</h4>
                <div className="star-guide-grid">
                  {TWELVE_STAGES.map((stage) => {
                    const info = TWELVE_STAGE_INFO[stage];
                    const hasStage = stagePlaces.has(stage);
                    return (
                      <div
                        key={stage}
                        className={`star-guide-card ${hasStage ? 'star-guide-card--accent' : ''}`}
                      >
                        <div className="star-guide-card__head">
                          <strong>
                            {stage}
                            <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 6 }}>
                              {info.short}
                            </span>
                          </strong>
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                            <span className="pill">{info.energy}/12</span>
                            {hasStage && <span className="pill pill--vermilion">命式あり</span>}
                          </div>
                        </div>
                        <p className="star-guide-card__desc">{info.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </details>
          </div>
        </div>
      </article>

      <TermMeaningModal term={selectedTerm} onClose={() => setSelectedTerm(null)} />
    </div>
  );
}
