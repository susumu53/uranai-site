import { useMemo, useState } from 'react';
import { calculateShichu, type ShichuResult, type Gender } from '../engine/shichu/calculator';
import { calculateSeimei, type SeimeiResult } from '../engine/seimei/calculator';
import type { KanjiMode } from '../engine/seimei/strokes';
import { calculateCompatibility } from '../engine/compatibility/calculator';
import { validateBirthDate, type PersonFormState } from './InputPanel';

interface CompatibilityViewProps {
  primaryShichu: ShichuResult;
  primarySeimei: SeimeiResult | null;
  primaryLabel: string;
  kanjiMode: KanjiMode;
}

const DEFAULT_PARTNER: PersonFormState = {
  year: '1993',
  month: '11',
  day: '8',
  hour: '15',
  minute: '0',
  unknownTime: true,
  gender: 'male',
  surname: '佐藤',
  givenName: '健太',
};

export function CompatibilityView({
  primaryShichu,
  primarySeimei,
  primaryLabel,
  kanjiMode,
}: CompatibilityViewProps) {
  const [partner, setPartner] = useState<PersonFormState>(DEFAULT_PARTNER);
  const update = (patch: Partial<PersonFormState>) => setPartner((prev) => ({ ...prev, ...patch }));

  const dateError = validateBirthDate(partner.year, partner.month, partner.day);

  const partnerShichu = useMemo(() => {
    if (dateError) return null;
    const h = Number(partner.hour);
    const m = Number(partner.minute);
    return calculateShichu({
      year: Number(partner.year),
      month: Number(partner.month),
      day: Number(partner.day),
      hour: partner.unknownTime || Number.isNaN(h) ? null : Math.max(0, Math.min(23, h)),
      minute: partner.unknownTime || Number.isNaN(m) ? 0 : Math.max(0, Math.min(59, m)),
      gender: partner.gender,
    });
  }, [partner, dateError]);

  const partnerSeimei = useMemo(() => {
    if (!partner.surname.trim() || !partner.givenName.trim()) return null;
    return calculateSeimei({
      surname: partner.surname,
      givenName: partner.givenName,
      mode: kanjiMode,
    });
  }, [partner.surname, partner.givenName, kanjiMode]);

  const result = useMemo(() => {
    if (!partnerShichu) return null;
    return calculateCompatibility(primaryShichu, partnerShichu, primarySeimei, partnerSeimei);
  }, [primaryShichu, partnerShichu, primarySeimei, partnerSeimei]);

  const partnerLabel =
    partner.surname.trim() || partner.givenName.trim()
      ? `${partner.surname} ${partner.givenName}`.trim()
      : 'お相手';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <article className="kantei-frame">
        <div className="chapter-layout chapter-layout--vertical">
          <div className="vertical-title">
            <span className="vertical-title__text">相性鑑定書</span>
            <span className="vertical-title__sub">二人のご縁</span>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 14,
              }}
            >
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                お相手のご情報（{primaryLabel} × {partnerLabel}）
              </h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm no-print"
                onClick={() =>
                  setPartner({
                    year: '1992',
                    month: '5',
                    day: '20',
                    hour: '10',
                    minute: '0',
                    unknownTime: false,
                    gender: 'male',
                    surname: '高橋',
                    givenName: '蓮',
                  })
                }
              >
                別のお試しデータを入力
              </button>
            </div>

            <div className="kantei-frame--subtle" style={{ marginBottom: 20 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="partner-year">生年月日（西暦）</label>
                  <div className="form-row">
                    <input
                      id="partner-year"
                      className="input-field"
                      type="number"
                      min={1900}
                      max={2100}
                      value={partner.year}
                      onChange={(e) => update({ year: e.target.value })}
                      aria-label="お相手の生年"
                    />
                    <span className="muted-note">年</span>
                    <input
                      className="input-field"
                      type="number"
                      min={1}
                      max={12}
                      style={{ maxWidth: 68 }}
                      value={partner.month}
                      onChange={(e) => update({ month: e.target.value })}
                      aria-label="お相手の生月"
                    />
                    <span className="muted-note">月</span>
                    <input
                      className="input-field"
                      type="number"
                      min={1}
                      max={31}
                      style={{ maxWidth: 68 }}
                      value={partner.day}
                      onChange={(e) => update({ day: e.target.value })}
                      aria-label="お相手の生日"
                    />
                    <span className="muted-note">日</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="partner-hour">出生時刻（任意）</label>
                  <div className="form-row">
                    <input
                      id="partner-hour"
                      className="input-field"
                      type="number"
                      min={0}
                      max={23}
                      disabled={partner.unknownTime}
                      value={partner.hour}
                      onChange={(e) => update({ hour: e.target.value })}
                      aria-label="お相手の出生時"
                    />
                    <span className="muted-note">時</span>
                    <input
                      className="input-field"
                      type="number"
                      min={0}
                      max={59}
                      disabled={partner.unknownTime}
                      value={partner.minute}
                      onChange={(e) => update({ minute: e.target.value })}
                      aria-label="お相手の出生分"
                    />
                    <span className="muted-note">分</span>
                  </div>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={partner.unknownTime}
                      onChange={(e) => update({ unknownTime: e.target.checked })}
                    />
                    出生時刻が不明
                  </label>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="partner-gender">性別</label>
                  <select
                    id="partner-gender"
                    className="select-field"
                    value={partner.gender}
                    onChange={(e) => update({ gender: e.target.value as Gender })}
                  >
                    <option value="male">男性</option>
                    <option value="female">女性</option>
                    <option value="unknown">指定しない</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="partner-surname">本名（任意・入力で姓名相性も診断）</label>
                  <div className="form-row">
                    <input
                      id="partner-surname"
                      className="input-field"
                      type="text"
                      placeholder="姓"
                      value={partner.surname}
                      onChange={(e) => update({ surname: e.target.value })}
                      aria-label="お相手の姓"
                    />
                    <input
                      className="input-field"
                      type="text"
                      placeholder="名"
                      value={partner.givenName}
                      onChange={(e) => update({ givenName: e.target.value })}
                      aria-label="お相手の名"
                    />
                  </div>
                </div>
              </div>
              {dateError && (
                <div className="validation-error" role="alert">
                  {dateError}
                </div>
              )}
            </div>

            {result && partnerShichu && (
              <>
                <div className="hero-certificate">
                  <div>
                    <p className="hero-eyebrow">
                      {primaryShichu.dayPillar.stem}（{primaryShichu.dayMasterProfile.symbol}）×{' '}
                      {partnerShichu.dayPillar.stem}（{partnerShichu.dayMasterProfile.symbol}）
                    </p>
                    <h3 className="hero-headline">{result.headline}</h3>
                    {result.isKangou && (
                      <span className="pill pill--vermilion" style={{ marginTop: 8 }}>
                        ★ 特別な結びつき「干合」成立
                      </span>
                    )}
                  </div>
                  <div className="score-seal-group">
                    <div className="score-circle">
                      <span className="score-circle__value">{result.totalScore}</span>
                      <span className="score-circle__label">相性点</span>
                    </div>
                    <span
                      className="hanko-badge hanko-badge--lg hanko-badge--daikichi"
                      style={{
                        borderColor: result.totalScore >= 76 ? 'var(--vermilion)' : 'var(--gold)',
                        color: result.totalScore >= 76 ? 'var(--vermilion)' : '#7c5f2b',
                        backgroundColor: result.totalScore >= 76 ? '#fbf0ee' : 'var(--gold-soft)',
                      }}
                    >
                      {result.grade.slice(0, 2)}
                    </span>
                  </div>
                </div>

                <h3 className="section-heading">4軸の相性バランス</h3>
                <div className="two-col" style={{ marginBottom: 20 }}>
                  {result.axes.map((axis) => (
                    <div key={axis.key} className="compat-axis">
                      <div className="compat-axis__head">
                        <strong style={{ fontSize: '0.96rem' }}>{axis.label}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="pill">{axis.badge}</span>
                          <span className="compat-axis__score">{axis.score}点</span>
                        </div>
                      </div>
                      <div className="metric-bar__track" style={{ marginBottom: 8 }}>
                        <div className="metric-bar__fill" style={{ width: `${axis.score}%` }} />
                      </div>
                      <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                        {axis.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <h3 className="section-heading">関係性別のアドバイス</h3>
                <div className="three-col">
                  <div className="kantei-frame--subtle">
                    <h4 style={{ fontSize: '0.95rem', color: 'var(--vermilion)', marginBottom: 6 }}>
                      恋愛・結婚
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      {result.advice.love}
                    </p>
                  </div>
                  <div className="kantei-frame--subtle">
                    <h4 style={{ fontSize: '0.95rem', color: 'var(--indigo)', marginBottom: 6 }}>
                      仕事・パートナー
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      {result.advice.work}
                    </p>
                  </div>
                  <div className="kantei-frame--subtle">
                    <h4 style={{ fontSize: '0.95rem', color: 'var(--el-wood)', marginBottom: 6 }}>
                      友人・人間関係
                    </h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                      {result.advice.friendship}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
