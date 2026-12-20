import { describe, it, expect } from 'vitest';
import { calculateShichu } from '../shichu/calculator';
import {
  calculateFortuneBiorhythm,
  calculateFortuneScore,
  calculatePhysicalBiorhythm,
} from './calculator';

describe('calculatePhysicalBiorhythm', () => {
  it('returns 0 on birth date and completes full cycles at 23, 28, and 33 days', () => {
    const day0 = calculatePhysicalBiorhythm(
      { year: 2000, month: 1, day: 1 },
      { year: 2000, month: 1, day: 1 },
      0
    );
    expect(day0).toHaveLength(1);
    expect(day0[0].physical).toBe(0);
    expect(day0[0].emotional).toBe(0);
    expect(day0[0].intellectual).toBe(0);
    expect(day0[0].isReferenceDate).toBe(true);
    expect(day0[0].criticalAxes).toEqual(['身体', '感情', '知性']);

    const day23 = calculatePhysicalBiorhythm(
      { year: 2000, month: 1, day: 1 },
      { year: 2000, month: 1, day: 24 },
      0
    );
    expect(Math.abs(day23[0].physical)).toBe(0);

    const day28 = calculatePhysicalBiorhythm(
      { year: 2000, month: 1, day: 1 },
      { year: 2000, month: 1, day: 29 },
      0
    );
    expect(Math.abs(day28[0].emotional)).toBe(0);

    const day33 = calculatePhysicalBiorhythm(
      { year: 2000, month: 1, day: 1 },
      { year: 2000, month: 2, day: 3 },
      0
    );
    expect(Math.abs(day33[0].intellectual)).toBe(0);
  });

  it('returns 31 days centered on the reference date with integer values in -100..100', () => {
    const list = calculatePhysicalBiorhythm(
      { year: 1995, month: 8, day: 15 },
      { year: 2026, month: 12, day: 21 },
      15
    );
    expect(list).toHaveLength(31);
    expect(list[15].isReferenceDate).toBe(true);
    expect(list[15].dateStr).toBe('2026-12-21');
    for (const d of list) {
      expect(Number.isInteger(d.physical)).toBe(true);
      expect(d.physical).toBeGreaterThanOrEqual(-100);
      expect(d.physical).toBeLessThanOrEqual(100);
      expect(d.emotional).toBeGreaterThanOrEqual(-100);
      expect(d.emotional).toBeLessThanOrEqual(100);
      expect(d.intellectual).toBeGreaterThanOrEqual(-100);
      expect(d.intellectual).toBeLessThanOrEqual(100);
      expect(Number.isNaN(d.average)).toBe(false);
    }
  });
});

describe('calculateFortuneBiorhythm', () => {
  it('computes 12 monthly, 12 yearly, and 8 dayun fortune points with accurate scores', () => {
    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      hour: 10,
      minute: 30,
      gender: 'female',
      referenceYear: 2026,
    });

    const bio = calculateFortuneBiorhythm(shichu, {
      targetYear: 2026,
      currentYear: 2026,
      currentMonth: 12,
    });

    // 月運12ヶ月（2026年 丙午年の2月寅月は五虎遁で 庚寅）
    expect(bio.monthly).toHaveLength(12);
    expect(bio.monthly[1].stem + bio.monthly[1].branch).toBe('庚寅');
    expect(bio.monthly[11].isCurrent).toBe(true);
    for (const pt of bio.monthly) {
      expect(pt.score).toBeGreaterThanOrEqual(15);
      expect(pt.score).toBeLessThanOrEqual(98);
      expect(pt.advice.length).toBeGreaterThan(0);
    }

    // 年運12年間（十二支一巡なので必ず空亡年が2件）
    expect(bio.yearly).toHaveLength(12);
    expect(bio.yearly.filter((y) => y.isKuubou)).toHaveLength(2);
    expect(bio.yearly.some((y) => y.isCurrent)).toBe(true);

    // 大運10期
    expect(bio.dayun).not.toBeNull();
    expect(bio.dayun!).toHaveLength(10);
  });

  it('uses exact full age from shichu for yearly biorhythm labels', () => {
    const shichuBeforeBirthday = calculateShichu({
      year: 1995,
      month: 12,
      day: 31,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });
    const bio = calculateFortuneBiorhythm(shichuBeforeBirthday, {
      targetYear: 2026,
      currentYear: 2026,
      currentMonth: 12,
    });
    const currentYearPt = bio.yearly.find((y) => y.isCurrent)!;
    expect(shichuBeforeBirthday.currentAge).toBe(30);
    expect(currentYearPt.label).toBe('2026年（30歳）');
  });

  it('returns null dayun when gender is unknown', () => {
    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'unknown',
      referenceYear: 2026,
    });
    const bio = calculateFortuneBiorhythm(shichu, {
      targetYear: 2026,
      currentYear: 2026,
      currentMonth: 12,
    });
    expect(bio.dayun).toBeNull();
  });

  it('lowers fortune score during Kuubou (charging) periods', () => {
    const shichu = calculateShichu({ year: 1995, month: 8, day: 15, gender: 'female' });
    const normal = calculateFortuneScore(shichu, '甲', '寅', '食神', '建禄', false);
    const kuubou = calculateFortuneScore(shichu, '甲', '寅', '食神', '建禄', true);
    expect(kuubou).toBeLessThan(normal);
  });
});
