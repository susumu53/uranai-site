import { ELEMENT_INFO } from '../engine/shichu/constants';
import type { SeimeiResult } from '../engine/seimei/calculator';
import type { AnalyzedChar, KanjiMode } from '../engine/seimei/strokes';
import { HankoBadge } from './HankoBadge';

interface SeimeiViewProps {
  seimei: SeimeiResult | null;
  kanjiMode: KanjiMode;
  surnameOverrides: Record<number, number>;
  givenOverrides: Record<number, number>;
  onKanjiModeChange: (mode: KanjiMode) => void;
  onOverrideSurname: (index: number, strokes: number | null) => void;
  onOverrideGiven: (index: number, strokes: number | null) => void;
  onResetOverrides: () => void;
}

const SOURCE_LABELS: Record<AnalyzedChar['source'], string> = {
  kanji: '辞書',
  kyujitai: '旧字体',
  kana: 'かな',
  alnum: '英数',
  symbol: '記号',
  space: '空白',
  override: '手動補正',
  unknown: '未登録',
};

function CharStrokeCard({
  item,
  onAdjust,
}: {
  item: AnalyzedChar;
  onAdjust: (index: number, strokes: number) => void;
}) {
  if (item.category === 'space') return null;

  return (
    <div
      className={`char-card ${
        item.isUnknown ? 'char-card--unknown' : item.isOverridden ? 'char-card--override' : ''
      }`}
    >
      <span className="char-card__glyph">{item.char}</span>
      <span className="char-card__src">
        {SOURCE_LABELS[item.source]}
        {!item.isOverridden && item.hasKyujitaiDiff ? '・差あり' : ''}
      </span>
      <div className="stepper">
        <button
          type="button"
          className="stepper__btn no-print"
          aria-label={`${item.char}の画数を1減らす`}
          onClick={() => onAdjust(item.index, Math.max(1, item.strokes - 1))}
        >
          −
        </button>
        <input
          type="number"
          className="stepper__input"
          min={1}
          max={60}
          value={item.strokes}
          aria-label={`${item.char}の画数`}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            if (!Number.isNaN(val) && val >= 0 && val <= 60) {
              onAdjust(item.index, val);
            }
          }}
        />
        <button
          type="button"
          className="stepper__btn no-print"
          aria-label={`${item.char}の画数を1増やす`}
          onClick={() => onAdjust(item.index, Math.min(60, item.strokes + 1))}
        >
          ＋
        </button>
      </div>
    </div>
  );
}

export function SeimeiView({
  seimei,
  kanjiMode,
  surnameOverrides,
  givenOverrides,
  onKanjiModeChange,
  onOverrideSurname,
  onOverrideGiven,
  onResetOverrides,
}: SeimeiViewProps) {
  if (!seimei) {
    return (
      <article className="kantei-frame">
        <div className="notice-banner">
          上部の入力欄に本名（姓・名）をご入力いただくと、五格診断・三才配置・81数霊の詳しい鑑定結果が表示されます。
        </div>
      </article>
    );
  }

  const hasOverrides =
    Object.keys(surnameOverrides).length > 0 || Object.keys(givenOverrides).length > 0;
  const gridList = [
    seimei.fiveGrids.tenkaku,
    seimei.fiveGrids.jinkaku,
    seimei.fiveGrids.chikaku,
    seimei.fiveGrids.gaikaku,
    seimei.fiveGrids.soukaku,
  ];

  const sansaiItems = [
    { label: '天', el: seimei.sansai.tenElement },
    { label: '人', el: seimei.sansai.jinElement },
    { label: '地', el: seimei.sansai.chiElement },
  ];

  return (
    <article className="kantei-frame">
      <div className="chapter-layout chapter-layout--vertical">
        <div className="vertical-title">
          <span className="vertical-title__text">姓名鑑定書</span>
          <span className="vertical-title__sub">五格と三才</span>
        </div>

        <div>
          <div className="hero-certificate">
            <div>
              <p className="hero-eyebrow">
                {seimei.mode === 'kyujitai' ? '旧字体（康熙字典）基準' : '新字体（現代画数）基準'}
              </p>
              <h2 className="hero-headline">
                {seimei.surname} {seimei.givenName} — 総格 {seimei.fiveGrids.soukaku.strokes}画（{seimei.fiveGrids.soukaku.kaku.title}）
              </h2>
            </div>
            <div className="score-seal-group">
              <div className="score-circle">
                <span className="score-circle__value">{seimei.overallScore}</span>
                <span className="score-circle__label">姓名評価</span>
              </div>
              <HankoBadge
                rank={seimei.overallRank}
                size="lg"
                solid={seimei.overallRank === '大吉'}
              />
            </div>
          </div>

          {seimei.hasUnknownChars && (
            <div className="notice-banner notice-banner--warn">
              辞書に未収録の文字（「未登録」と赤枠表示）が含まれています。お手数ですが、下の画数ボックスへ正しい画数を直接ご入力ください。
            </div>
          )}

          {/* 文字ごとの画数・手動補正 */}
          <div className="kantei-frame--subtle" style={{ marginBottom: 20 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <h3 className="section-heading" style={{ marginBottom: 0 }}>
                画数内訳・流派切替・手動補正
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }} className="no-print">
                <div className="segmented" role="group" aria-label="画数モード切替">
                  <button
                    type="button"
                    className={`segmented__btn ${kanjiMode === 'shinjitai' ? 'segmented__btn--active' : ''}`}
                    onClick={() => onKanjiModeChange('shinjitai')}
                  >
                    新字体
                  </button>
                  <button
                    type="button"
                    className={`segmented__btn ${kanjiMode === 'kyujitai' ? 'segmented__btn--active' : ''}`}
                    onClick={() => onKanjiModeChange('kyujitai')}
                  >
                    旧字体
                  </button>
                </div>
                {hasOverrides && (
                  <button type="button" className="btn btn--ghost btn--sm" onClick={onResetOverrides}>
                    補正をリセット
                  </button>
                )}
              </div>
            </div>

            <div className="char-groups">
              <div>
                <p className="char-group-label">姓</p>
                <div className="char-strip">
                  {seimei.surnameChars.map((ch) => (
                    <CharStrokeCard
                      key={`s-${ch.index}`}
                      item={ch}
                      onAdjust={(idx, s) => onOverrideSurname(idx, s)}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="char-group-label">名</p>
                <div className="char-strip">
                  {seimei.givenChars.map((ch) => (
                    <CharStrokeCard
                      key={`g-${ch.index}`}
                      item={ch}
                      onAdjust={(idx, s) => onOverrideGiven(idx, s)}
                    />
                  ))}
                </div>
              </div>
            </div>
            <p className="muted-note" style={{ marginTop: 10 }}>
              ※流派によって画数の数え方が異なる場合は、各文字下の「− / ＋」ボタンまたは数値欄から自由に補正できます。
            </p>
          </div>

          {/* 五格カード */}
          <h3 className="section-heading">五格診断（81数霊）</h3>
          <div className="grid-cards">
            {gridList.map((g) => (
              <div key={g.key} className="grid-card">
                <div className="grid-card__top">
                  <span className="grid-card__name">{g.label}</span>
                  <HankoBadge rank={g.kaku.rank} size="sm" solid={g.kaku.rank === '大吉'} />
                </div>
                <div className="grid-card__strokes">
                  {g.strokes}
                  <small>画</small>
                  {g.strokes > 81 && (
                    <span className="pill" style={{ marginLeft: 6 }}>
                      数霊{g.kaku.number}
                    </span>
                  )}
                </div>
                <span className="grid-card__title">{g.kaku.title}</span>
                <span className="grid-card__meaning">{g.meaning}</span>
                {g.reisuApplied && (
                  <span className="pill pill--indigo" style={{ alignSelf: 'flex-start' }}>
                    ※霊数＋1適用
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* 三才配置 */}
          <div className="kantei-frame--tint" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <h3 className="section-heading" style={{ marginBottom: 0 }}>
                三才配置（天格・人格・地格の五行調和）
              </h3>
              <span className={`pill ${seimei.sansai.harmony === '大吉' ? 'pill--vermilion' : seimei.sansai.harmony === '注意' ? 'pill--indigo' : 'pill--wood'}`}>
                判定：{seimei.sansai.harmony}
              </span>
            </div>
            <div className="sansai-row">
              {sansaiItems.map((node, i) => (
                <div key={node.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    className="sansai-node"
                    style={{
                      color: ELEMENT_INFO[node.el].color,
                      backgroundColor: ELEMENT_INFO[node.el].bgColor,
                    }}
                  >
                    {node.label}：{node.el}
                  </span>
                  {i < 2 && <span className="sansai-arrow">→</span>}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
              {seimei.sansai.description}
            </p>
          </div>

          {/* 各格の詳解 */}
          <h3 className="section-heading">各格の詳細解説</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {gridList.map((g) => (
              <div key={`detail-${g.key}`} className="kantei-frame--subtle">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <strong style={{ fontSize: '1rem', letterSpacing: '0.1em' }}>
                    {g.label}（{g.strokes}画・{g.kaku.title}）
                  </strong>
                  <HankoBadge rank={g.kaku.rank} size="sm" />
                  <span className="muted-note">{g.meaning}</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  {g.kaku.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
