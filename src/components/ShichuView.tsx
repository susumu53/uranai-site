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

interface ShichuViewProps {
  shichu: ShichuResult;
}

export function ShichuView({ shichu }: ShichuViewProps) {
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
              太陽黄経に基づく節入り（{shichu.jieName}）を基準に算出した命式表です。各列・各行の下に<strong>それぞれの意味の目安</strong>を添えています。
              {shichu.threePillarMode && ' 出生時刻が未設定のため、時柱を除いた三柱推命で算出しています。'}
            </p>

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
                        {col.label}
                        <span className="th-sub">{PILLAR_MEANINGS[col.label].short}</span>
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
                          <>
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
                          </>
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
                    <th>
                      地支（陰陽五行）
                      <span className="th-sub">現実・環境・行動</span>
                    </th>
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
                    <th>
                      蔵干
                      <span className="th-sub">内に秘めた本音</span>
                    </th>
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
                    <th>
                      蔵干通変星
                      <span className="th-sub">内面の才能・軸</span>
                    </th>
                    {columns.map((col) => (
                      <td key={col.label}>
                        {col.pillar ? (
                          <>
                            <strong style={{ color: 'var(--indigo)' }}>
                              {col.pillar.hiddenTenGod}
                            </strong>
                            <span className="pillar-meta">
                              {TEN_GOD_INFO[col.pillar.hiddenTenGod].short}
                            </span>
                          </>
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
                          <>
                            <strong>{col.pillar.twelveStage}</strong>
                            <span className="pillar-meta">
                              {TWELVE_STAGE_INFO[col.pillar.twelveStage].short}
                            </span>
                          </>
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

            {/* ===== 新設：あなたの命式に出てくる星の意味 ===== */}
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
                          <span>
                            {p.stem}
                            {p.branch}
                            <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 6 }}>
                              （{m.short}）
                            </span>
                          </span>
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
                        <strong>
                          {star}
                          <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 6 }}>
                            {info.short}
                          </span>
                        </strong>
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
                        <strong>
                          {stage}
                          <span className="muted-note" style={{ fontSize: '0.78rem', marginLeft: 6 }}>
                            {info.short}
                          </span>
                        </strong>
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
            {shichu.dayun ? (
              <>
                <p className="section-sub" style={{ marginTop: -6 }}>
                  あなたの設定：<strong>{shichu.dayun.directionLabel}大運</strong> ／ 立運年齢：
                  <strong>{shichu.dayun.startAge}歳</strong>（現在の年代を朱色で強調表示）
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
                        <th>この期の意味・テーマ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shichu.dayun.periods.map((p) => (
                        <tr key={p.startAge} className={p.isCurrent ? 'is-current' : ''}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {p.startAge}〜{p.endAge}歳
                            {p.isCurrent && (
                              <span className="pill pill--vermilion" style={{ marginLeft: 6 }}>
                                現在
                              </span>
                            )}
                          </td>
                          <td style={{ fontWeight: 700, fontSize: '1.05rem', whiteSpace: 'nowrap' }}>
                            {p.stem}
                            {p.branch}
                          </td>
                          <td style={{ color: ELEMENT_INFO[p.element].color, fontWeight: 700 }}>
                            {p.element}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>{p.tenGod}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>{p.twelveStage}</td>
                          <td className="fortune-meaning-cell">
                            {TEN_GOD_INFO[p.tenGod].short}（{TEN_GOD_INFO[p.tenGod].theme}）／{' '}
                            {TWELVE_STAGE_INFO[p.twelveStage].short}
                          </td>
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
                  {shichu.nenun.map((n) => (
                    <tr key={n.year} className={n.isCurrentYear ? 'is-current' : ''}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {n.year}年（{n.age}歳）
                        {n.isCurrentYear && (
                          <span className="pill pill--indigo" style={{ marginLeft: 6 }}>
                            今年
                          </span>
                        )}
                      </td>
                      <td style={{ fontWeight: 700, fontSize: '1.05rem', whiteSpace: 'nowrap' }}>
                        {n.stem}
                        {n.branch}
                      </td>
                      <td style={{ color: ELEMENT_INFO[n.element].color, fontWeight: 700 }}>
                        {n.element}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{n.tenGod}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{n.twelveStage}</td>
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
                  ))}
                </tbody>
              </table>
            </div>

            {/* ===== 新設：折りたたみ用語・星一覧ガイド ===== */}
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
    </div>
  );
}
