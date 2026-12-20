import { useState } from 'react';
import type { Gender } from '../engine/shichu/calculator';
import type { KanjiMode } from '../engine/seimei/strokes';

export interface PersonFormState {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  unknownTime: boolean;
  gender: Gender;
  surname: string;
  givenName: string;
}

export function getDaysInMonth(yearStr: string, monthStr: string): number {
  const y = Number(yearStr);
  const m = Number(monthStr);
  if (!Number.isInteger(m) || m < 1 || m > 12) return 31;
  const safeYear = Number.isInteger(y) && y >= 1900 && y <= 2100 ? y : 2000;
  return new Date(Date.UTC(safeYear, m, 0)).getUTCDate();
}

export function validateBirthDate(yearStr: string, monthStr: string, dayStr: string): string | null {
  const y = Number(yearStr);
  const m = Number(monthStr);
  const d = Number(dayStr);
  if (!Number.isInteger(y) || y < 1900 || y > 2100) {
    return '生年は1900年〜2100年の間で入力してください。';
  }
  if (!Number.isInteger(m) || m < 1 || m > 12) {
    return '月は1〜12の間で入力してください。';
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    !Number.isInteger(d) ||
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() + 1 !== m ||
    dt.getUTCDate() !== d
  ) {
    return `${y}年${m}月${d}日は存在しない日付です。ご確認のうえ修正してください。`;
  }
  return null;
}

interface InputPanelProps {
  form: PersonFormState;
  kanjiMode: KanjiMode;
  dateError: string | null;
  hasSavedData?: boolean;
  onChange: (next: PersonFormState) => void;
  onKanjiModeChange: (mode: KanjiMode) => void;
  onReset?: () => void;
}

const SAMPLE_PRESETS: ReadonlyArray<{ label: string; form: PersonFormState; mode: KanjiMode }> = [
  {
    label: '例：山田 花子',
    mode: 'shinjitai',
    form: {
      year: '1995',
      month: '8',
      day: '15',
      hour: '10',
      minute: '30',
      unknownTime: false,
      gender: 'female',
      surname: '山田',
      givenName: '花子',
    },
  },
  {
    label: '例：渡辺 健太（立春）',
    mode: 'kyujitai',
    form: {
      year: '1990',
      month: '2',
      day: '4',
      hour: '14',
      minute: '0',
      unknownTime: false,
      gender: 'male',
      surname: '渡辺',
      givenName: '健太',
    },
  },
];

export function InputPanel({
  form,
  kanjiMode,
  dateError,
  hasSavedData = false,
  onChange,
  onKanjiModeChange,
  onReset,
}: InputPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const update = (patch: Partial<PersonFormState>) => onChange({ ...form, ...patch });

  const genderLabel =
    form.gender === 'female' ? '女性' : form.gender === 'male' ? '男性' : '性別未指定';
  const nameLabel =
    form.surname.trim() || form.givenName.trim()
      ? `${form.surname} ${form.givenName}`.trim()
      : '本名未入力';
  const timeLabel = form.unknownTime
    ? '時刻不明'
    : `${String(form.hour).padStart(2, '0')}:${String(form.minute).padStart(2, '0')}`;
  const kanjiLabel = kanjiMode === 'kyujitai' ? '旧字体' : '新字体';

  const daysInMonth = getDaysInMonth(form.year, form.month);
  const handleYearChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    const maxDay = getDaysInMonth(digits, form.month);
    const currentDay = Number(form.day);
    update({
      year: digits,
      day: Number.isInteger(currentDay) && currentDay > maxDay ? String(maxDay) : form.day,
    });
  };
  const handleMonthChange = (nextMonth: string) => {
    const maxDay = getDaysInMonth(form.year, nextMonth);
    const currentDay = Number(form.day);
    update({
      month: nextMonth,
      day: Number.isInteger(currentDay) && currentDay > maxDay ? String(maxDay) : form.day,
    });
  };

  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);
  const dayOptions = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const hourOptions = Array.from({ length: 24 }, (_, i) => i);
  const minuteOptions = Array.from({ length: 60 }, (_, i) => i);

  return (
    <section className="kantei-frame input-panel" aria-label="鑑定対象の情報入力">
      <div className="input-panel__header">
        <h2 className="input-panel__title">
          <span aria-hidden="true" style={{ color: 'var(--vermilion)' }}>◆</span>
          鑑定対象のご情報
        </h2>
        <div className="preset-group no-print">
          <span className="preset-label">お試し入力：</span>
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                onChange(preset.form);
                onKanjiModeChange(preset.mode);
              }}
            >
              {preset.label}
            </button>
          ))}
          {hasSavedData && onReset && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onReset}
            >
              初期値に戻す
            </button>
          )}
          <button
            type="button"
            className="btn btn--primary btn--sm"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? '条件を変更する' : '入力欄をたたむ'}
          </button>
        </div>
      </div>

      {collapsed ? (
        <div className="input-panel__summary">
          <span>
            <strong>{form.year}年{form.month}月{form.day}日</strong> {timeLabel}（{genderLabel}）
          </span>
          <span>
            {nameLabel}（{kanjiLabel}）
          </span>
          {hasSavedData && <span className="pill pill--wood">自動保存済み</span>}
        </div>
      ) : (
      <div className="form-grid form-grid--profile">
        <div className="form-group">
          <label className="form-label" htmlFor="birth-year">生年月日（西暦）</label>
          <div className="date-select-group">
            <label className="unit-field">
              <input
                id="birth-year"
                className="input-field input-field--year"
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="1995"
                value={form.year}
                onChange={(e) => handleYearChange(e.target.value)}
                aria-label="生年"
              />
              <span className="unit-label">年</span>
            </label>
            <label className="unit-field">
              <select
                className="select-field select-field--compact"
                value={form.month}
                onChange={(e) => handleMonthChange(e.target.value)}
                aria-label="生月"
              >
                {monthOptions.map((m) => (
                  <option key={m} value={String(m)}>
                    {m}
                  </option>
                ))}
              </select>
              <span className="unit-label">月</span>
            </label>
            <label className="unit-field">
              <select
                className="select-field select-field--compact"
                value={form.day}
                onChange={(e) => update({ day: e.target.value })}
                aria-label="生日"
              >
                {dayOptions.map((d) => (
                  <option key={d} value={String(d)}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="unit-label">日</span>
            </label>
          </div>
          <span className="field-hint">※西暦4桁（1900〜2100）を入力し、月・日を選択できます</span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="birth-hour">出生時刻（任意）</label>
          <div className="date-select-group">
            <label className="unit-field">
              <select
                id="birth-hour"
                className="select-field select-field--compact"
                disabled={form.unknownTime}
                value={form.hour}
                onChange={(e) => update({ hour: e.target.value })}
                aria-label="出生時"
              >
                {hourOptions.map((h) => (
                  <option key={h} value={String(h)}>
                    {String(h).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="unit-label">時</span>
            </label>
            <label className="unit-field">
              <select
                className="select-field select-field--compact"
                disabled={form.unknownTime}
                value={form.minute}
                onChange={(e) => update({ minute: e.target.value })}
                aria-label="出生分"
              >
                {minuteOptions.map((m) => (
                  <option key={m} value={String(m)}>
                    {String(m).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="unit-label">分</span>
            </label>
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.unknownTime}
              onChange={(e) => update({ unknownTime: e.target.checked })}
            />
            出生時刻が不明（三柱推命で鑑定）
          </label>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="surname-input">本名（姓・名）</label>
          <div className="name-input-row">
            <input
              id="surname-input"
              className="input-field"
              type="text"
              placeholder="姓（例：山田）"
              value={form.surname}
              onChange={(e) => update({ surname: e.target.value })}
              aria-label="姓"
            />
            <input
              className="input-field"
              type="text"
              placeholder="名（例：花子）"
              value={form.givenName}
              onChange={(e) => update({ givenName: e.target.value })}
              aria-label="名"
            />
          </div>
        </div>

        <div className="form-group form-group--split">
          <div>
            <label className="form-label" htmlFor="gender-select" style={{ display: 'block', marginBottom: 6 }}>
              性別（大運の算出に使用）
            </label>
            <select
              id="gender-select"
              className="select-field"
              value={form.gender}
              onChange={(e) => update({ gender: e.target.value as Gender })}
            >
              <option value="female">女性</option>
              <option value="male">男性</option>
              <option value="unknown">指定しない（大運を省略）</option>
            </select>
          </div>
          <div>
            <span className="form-label" style={{ display: 'block', marginBottom: 6 }}>
              姓名判断の漢字画数
            </span>
            <div className="segmented segmented--full" role="group" aria-label="漢字画数モード">
              <button
                type="button"
                className={`segmented__btn ${kanjiMode === 'shinjitai' ? 'segmented__btn--active' : ''}`}
                onClick={() => onKanjiModeChange('shinjitai')}
              >
                新字体（現代）
              </button>
              <button
                type="button"
                className={`segmented__btn ${kanjiMode === 'kyujitai' ? 'segmented__btn--active' : ''}`}
                onClick={() => onKanjiModeChange('kyujitai')}
              >
                旧字体（康熙字典）
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {dateError && (
        <div className="validation-error" role="alert">
          {dateError}
        </div>
      )}
    </section>
  );
}
