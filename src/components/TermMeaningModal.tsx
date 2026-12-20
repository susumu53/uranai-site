import { useEffect } from 'react';
import {
  BRANCH_INFO,
  ELEMENT_INFO,
  HIDDEN_STEMS,
  STEM_INFO,
  TEN_GOD_INFO,
  TWELVE_STAGE_INFO,
  describeStemBranchRelation,
  type EarthlyBranch,
  type Element,
  type HeavenlyStem,
  type TenGod,
  type TwelveStage,
} from '../engine/shichu/constants';

export type SelectedTerm =
  | { kind: 'kanshi'; stem: HeavenlyStem; branch: EarthlyBranch; context?: string }
  | { kind: 'stem'; stem: HeavenlyStem; context?: string }
  | { kind: 'branch'; branch: EarthlyBranch; context?: string }
  | { kind: 'element'; element: Element; context?: string }
  | { kind: 'tenGod'; tenGod: TenGod; context?: string }
  | { kind: 'twelveStage'; stage: TwelveStage; context?: string };

interface TermMeaningModalProps {
  term: SelectedTerm | null;
  onClose: () => void;
}

export function TermMeaningModal({ term, onClose }: TermMeaningModalProps) {
  useEffect(() => {
    if (!term) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [term, onClose]);

  if (!term) return null;

  let badgeLabel = '';
  let title = '';
  let reading = '';
  let accentColor = 'var(--vermilion)';

  if (term.kind === 'kanshi') {
    badgeLabel = '干支（かんし）';
    title = `${term.stem}${term.branch}`;
    reading = `${STEM_INFO[term.stem].reading}・${BRANCH_INFO[term.branch].reading}`;
    accentColor = ELEMENT_INFO[STEM_INFO[term.stem].element].color;
  } else if (term.kind === 'stem') {
    badgeLabel = '天干（てんかん）';
    title = term.stem;
    reading = `${STEM_INFO[term.stem].reading} ／ ${STEM_INFO[term.stem].symbol}`;
    accentColor = ELEMENT_INFO[STEM_INFO[term.stem].element].color;
  } else if (term.kind === 'branch') {
    badgeLabel = '地支（ちし）';
    title = term.branch;
    reading = `${BRANCH_INFO[term.branch].reading} ／ ${BRANCH_INFO[term.branch].season}`;
    accentColor = ELEMENT_INFO[BRANCH_INFO[term.branch].element].color;
  } else if (term.kind === 'element') {
    badgeLabel = '五行（ごぎょう）';
    title = ELEMENT_INFO[term.element].name;
    reading = ELEMENT_INFO[term.element].keywords;
    accentColor = ELEMENT_INFO[term.element].color;
  } else if (term.kind === 'tenGod') {
    badgeLabel = '通変星（つうへんせい）';
    title = term.tenGod;
    reading = TEN_GOD_INFO[term.tenGod].reading;
    accentColor = 'var(--indigo)';
  } else {
    badgeLabel = '十二運（じゅうにうん）';
    title = term.stage;
    reading = TWELVE_STAGE_INFO[term.stage].reading;
    accentColor = 'var(--gold)';
  }

  return (
    <div
      className="term-modal-backdrop no-print"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="term-modal kantei-frame"
        role="dialog"
        aria-modal="true"
        aria-labelledby="term-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="term-modal__header">
          <div>
            <div className="term-modal__badges">
              <span className="pill pill--indigo">{badgeLabel}</span>
              {term.context && <span className="pill">{term.context}</span>}
            </div>
            <h3
              id="term-modal-title"
              className="term-modal__title"
              style={{ color: accentColor }}
            >
              {title}
            </h3>
            <p className="term-modal__reading">{reading}</p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-label="解説を閉じる"
            onClick={onClose}
          >
            ✕ 閉じる
          </button>
        </div>

        <div className="term-modal__body">
          {term.kind === 'kanshi' && (() => {
            const s = STEM_INFO[term.stem];
            const b = BRANCH_INFO[term.branch];
            return (
              <>
                <div className="kantei-frame--tint">
                  <div className="term-modal__section-label">天干と地支の組み合わせ</div>
                  <p>{describeStemBranchRelation(term.stem, term.branch)}</p>
                </div>
                <div className="two-col">
                  <div className="kantei-frame--subtle">
                    <div className="term-modal__section-label">
                      天干：{term.stem}（{s.element}の{s.polarity}／{s.symbol}）
                    </div>
                    <p style={{ fontWeight: 700, marginBottom: 4 }}>{s.natureTitle}</p>
                    <p>{s.personality}</p>
                  </div>
                  <div className="kantei-frame--subtle">
                    <div className="term-modal__section-label">
                      地支：{term.branch}（{b.element}の{b.polarity}／{b.season}）
                    </div>
                    <p style={{ fontWeight: 700, marginBottom: 4 }}>{b.short}</p>
                    <p>{b.description}</p>
                  </div>
                </div>
              </>
            );
          })()}

          {term.kind === 'stem' && (() => {
            const s = STEM_INFO[term.stem];
            const el = ELEMENT_INFO[s.element];
            return (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span
                    className="pill"
                    style={{ color: el.color, borderColor: el.color, backgroundColor: el.bgColor }}
                  >
                    五行：{s.element}
                  </span>
                  <span className="pill">陰陽：{s.polarity}</span>
                  <span className="pill">自然の象徴：{s.symbol}</span>
                </div>
                <div className="kantei-frame--tint">
                  <div className="term-modal__section-label">{s.natureTitle}</div>
                  <p>{s.personality}</p>
                </div>
                <div className="two-col">
                  <div className="kantei-frame--subtle">
                    <div className="term-modal__section-label">仕事・才能</div>
                    <p>{s.workStyle}</p>
                  </div>
                  <div className="kantei-frame--subtle">
                    <div className="term-modal__section-label">恋愛・人間関係</div>
                    <p>{s.loveStyle}</p>
                  </div>
                </div>
              </>
            );
          })()}

          {term.kind === 'branch' && (() => {
            const b = BRANCH_INFO[term.branch];
            const el = ELEMENT_INFO[b.element];
            const hidden = HIDDEN_STEMS[term.branch];
            return (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span
                    className="pill"
                    style={{ color: el.color, borderColor: el.color, backgroundColor: el.bgColor }}
                  >
                    五行：{b.element}
                  </span>
                  <span className="pill">陰陽：{b.polarity}</span>
                  <span className="pill">季節・時刻：{b.season}</span>
                </div>
                <div className="kantei-frame--tint">
                  <div className="term-modal__section-label">{b.short}</div>
                  <p>{b.description}</p>
                </div>
                <div className="kantei-frame--subtle">
                  <div className="term-modal__section-label">この地支に宿る蔵干（内面の気）</div>
                  <p>
                    {hidden.join('・')}（本気：<strong>{hidden[hidden.length - 1]}</strong>）
                  </p>
                </div>
              </>
            );
          })()}

          {term.kind === 'element' && (() => {
            const el = ELEMENT_INFO[term.element];
            return (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className="pill">季節：{el.season}</span>
                  <span className="pill">吉方位：{el.direction}</span>
                  <span className="pill">開運色：{el.luckyColor}</span>
                </div>
                <div className="kantei-frame--tint">
                  <div className="term-modal__section-label">特徴・象徴</div>
                  <p>{el.description}</p>
                </div>
                <div className="kantei-frame--subtle">
                  <div className="term-modal__section-label">運を整えるヒント</div>
                  <p>{el.advice}</p>
                </div>
              </>
            );
          })()}

          {term.kind === 'tenGod' && (() => {
            const info = TEN_GOD_INFO[term.tenGod];
            return (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className="pill pill--vermilion">{info.short}</span>
                  <span className="pill">テーマ：{info.theme}</span>
                </div>
                <div className="kantei-frame--tint">
                  <div className="term-modal__section-label">この星が示す意味</div>
                  <p>{info.description}</p>
                </div>
              </>
            );
          })()}

          {term.kind === 'twelveStage' && (() => {
            const info = TWELVE_STAGE_INFO[term.stage];
            const pct = Math.round((info.energy / 12) * 100);
            return (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className="pill pill--vermilion">{info.short}</span>
                  <span className="pill">エネルギー値：{info.energy} / 12</span>
                </div>
                <div>
                  <div className="metric-bar__head">
                    <span>エネルギーの勢い</span>
                    <span>{info.energy} / 12</span>
                  </div>
                  <div className="metric-bar__track">
                    <div className="metric-bar__fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="kantei-frame--tint">
                  <div className="term-modal__section-label">この星が示す意味</div>
                  <p>{info.description}</p>
                </div>
              </>
            );
          })()}
        </div>

        <div className="term-modal__footer">
          <button type="button" className="btn btn--primary" onClick={onClose}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
