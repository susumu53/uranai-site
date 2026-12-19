import { ELEMENT_INFO } from '../engine/shichu/constants';
import type { ShichuResult, Pillar } from '../engine/shichu/calculator';
import { FiveElementChart } from './FiveElementChart';

interface ShichuViewProps {
  shichu: ShichuResult;
}

export function ShichuView({ shichu }: ShichuViewProps) {
  // 伝統的な右から左（年→月→日→時）の並び
  const columns: Array<{ label: string; pillar: Pillar | null }> = [
    { label: '時柱', pillar: shichu.hourPillar },
    { label: '日柱', pillar: shichu.dayPillar },
    { label: '月柱', pillar: shichu.monthPillar },
    { label: '年柱', pillar: shichu.yearPillar },
  ];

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
              太陽黄経に基づく節入り（{shichu.jieName}）を基準に算出した本格的な命式表です。
              {shichu.threePillarMode && ' 出生時刻が未設定のため、時柱を除いた三柱推命で算出しています。'}
            </p>

            <div className="table-scroll">
              <table className="meishiki-table">
                <thead>
                  <tr>
                    <th>項目</th>
                    {columns.map((col) => (
                      <th key={col.label}>{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>通変星（天干）</th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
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
                        ) : (
                          <span className="pillar-unknown">不明</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>天干（陰陽五行）</th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <>
                            <span
                              className="pillar-kanji"
                              style={{ color: ELEMENT_INFO[col.pillar.stemElement].color }}
                            >
                              {col.pillar.stem}
                            </span>
                            <span className="pillar-meta">
                              {col.pillar.stemReading}・{col.pillar.stemElement}
                            </span>
                          </>
                        ) : (
                          <span className="pillar-unknown">時柱不明</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>地支（陰陽五行）</th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <>
                            <span
                              className="pillar-kanji"
                              style={{ color: ELEMENT_INFO[col.pillar.branchElement].color }}
                            >
                              {col.pillar.branch}
                            </span>
                            <span className="pillar-meta">
                              {col.pillar.branchReading}・{col.pillar.branchElement}
                            </span>
                          </>
                        ) : (
                          <span className="pillar-unknown">（三柱鑑定）</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>蔵干</th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <span>
                            {col.pillar.hiddenStems.join('・')}
                            <span className="pillar-meta">本気：{col.pillar.mainHiddenStem}</span>
                          </span>
                        ) : (
                          <span className="pillar-unknown">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>蔵干通変星</th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <strong style={{ color: 'var(--indigo)' }}>
                            {col.pillar.hiddenTenGod}
                          </strong>
                        ) : (
                          <span className="pillar-unknown">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>十二運</th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? col.pillar.twelveStage : <span className="pillar-unknown">—</span>}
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
                {shichu.dayPillar.stem}（{shichu.dayMasterProfile.symbol}・{shichu.dayMasterProfile.element}の{shichu.dayMasterProfile.polarity}）
              </span>
              <span>
                <strong>中心星：</strong>
                {shichu.mainStar}（{shichu.mainStarInfo.short}）
              </span>
              <span>
                <strong>空亡（天中殺）：</strong>
                <span style={{ color: 'var(--vermilion)', fontWeight: 700 }}>
                  {shichu.emptyBranches[0]}・{shichu.emptyBranches[1]}
                </span>
              </span>
            </div>

            <div style={{ marginTop: 24 }}>
              <h3 className="section-heading">五行バランス（木・火・土・金・水）</h3>
              <FiveElementChart
                counts={shichu.elementCounts}
                ratios={shichu.elementRatios}
                strongElements={shichu.strongElements}
                weakElements={shichu.weakElements}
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
            {shichu.dayun ? (
              <>
                <p className="section-sub">
                  {shichu.dayun.directionLabel}大運 ／ 立運年齢：<strong>{shichu.dayun.startAge}歳</strong>
                  （現在の年代を朱色で強調表示しています）
                </p>
                <div className="table-scroll" style={{ marginBottom: 24 }}>
                  <table className="fortune-table">
                    <thead>
                      <tr>
                        <th>年齢</th>
                        <th>干支</th>
                        <th>五行</th>
                        <th>通変星</th>
                        <th>十二運</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shichu.dayun.periods.map((p) => (
                        <tr key={p.startAge} className={p.isCurrent ? 'is-current' : ''}>
                          <td>
                            {p.startAge}〜{p.endAge}歳
                            {p.isCurrent && <span className="pill pill--vermilion" style={{ marginLeft: 6 }}>現在</span>}
                          </td>
                          <td style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                            {p.stem}
                            {p.branch}
                          </td>
                          <td style={{ color: ELEMENT_INFO[p.element].color, fontWeight: 700 }}>
                            {p.element}
                          </td>
                          <td>{p.tenGod}</td>
                          <td>{p.twelveStage}</td>
                        </tr>
                      ))}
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
              各年の干支・通変星・十二運と、空亡年（{shichu.emptyBranches[0]}・{shichu.emptyBranches[1]}年）の目安です。
            </p>
            <div className="table-scroll">
              <table className="fortune-table">
                <thead>
                  <tr>
                    <th>西暦（年齢）</th>
                    <th>年干支</th>
                    <th>五行</th>
                    <th>通変星</th>
                    <th>十二運</th>
                    <th>備考</th>
                  </tr>
                </thead>
                <tbody>
                  {shichu.nenun.map((n) => (
                    <tr key={n.year} className={n.isCurrentYear ? 'is-current' : ''}>
                      <td>
                        {n.year}年（{n.age}歳）
                        {n.isCurrentYear && (
                          <span className="pill pill--indigo" style={{ marginLeft: 6 }}>今年</span>
                        )}
                      </td>
                      <td style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                        {n.stem}
                        {n.branch}
                      </td>
                      <td style={{ color: ELEMENT_INFO[n.element].color, fontWeight: 700 }}>
                        {n.element}
                      </td>
                      <td>{n.tenGod}</td>
                      <td>{n.twelveStage}</td>
                      <td>
                        {n.isKuubou ? (
                          <span className="pill pill--vermilion">空亡年・基盤整備</span>
                        ) : (
                          <span className="muted-note">通常年</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
