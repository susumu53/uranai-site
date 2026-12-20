import { describe, it, expect } from 'vitest';
import { getRisshunJst, getJieTimestampJst } from './solarTerms';
import { calculateShichu } from './calculator';

describe('solarTerms', () => {
  it('computes accurate Risshun (立春) dates and times in JST', () => {
    const r2000 = getRisshunJst(2000);
    expect(r2000.year).toBe(2000);
    expect(r2000.month).toBe(2);
    expect(r2000.day).toBe(4);
    // 2000年立春は 2000-02-04 21:40 JST 前後（Meeus簡易式で±10分以内）
    expect(r2000.hour).toBe(21);
    expect(Math.abs(r2000.minute - 40)).toBeLessThanOrEqual(10);

    const r2024 = getRisshunJst(2024);
    expect(r2024.year).toBe(2024);
    expect(r2024.month).toBe(2);
    expect(r2024.day).toBe(4);
    // 2024年立春は 2024-02-04 17:27 JST 前後（Meeus簡易式で±10分以内）
    expect(r2024.hour).toBe(17);
    expect(Math.abs(r2024.minute - 27)).toBeLessThanOrEqual(10);

    const r2025 = getRisshunJst(2025);
    expect(r2025.year).toBe(2025);
    expect(r2025.month).toBe(2);
    expect(r2025.day).toBe(3);
    // 2025年立春は 2025-02-03 23:10 JST 前後（Meeus簡易式で±10分以内）
    expect(r2025.hour).toBe(23);
    expect(Math.abs(r2025.minute - 10)).toBeLessThanOrEqual(10);
  });

  it('computes summer/winter Jie boundaries accurately', () => {
    // 芒種 (75度) in 2024 is June 5
    const boushu2024 = getJieTimestampJst(2024, 75);
    expect(boushu2024.month).toBe(6);
    expect(boushu2024.day).toBe(5);
  });
});

describe('calculateShichu', () => {
  it('calculates exact day pillars for known reference dates', () => {
    const d1900 = calculateShichu({ year: 1900, month: 1, day: 1, gender: 'male' });
    expect(d1900.dayPillar.stem + d1900.dayPillar.branch).toBe('甲戌');

    const d2000 = calculateShichu({ year: 2000, month: 1, day: 1, gender: 'female' });
    expect(d2000.dayPillar.stem + d2000.dayPillar.branch).toBe('戊午');

    const d2024 = calculateShichu({ year: 2024, month: 1, day: 1, gender: 'male' });
    expect(d2024.dayPillar.stem + d2024.dayPillar.branch).toBe('甲子');
  });

  it('switches year and month pillars exactly at Risshun', () => {
    const before = calculateShichu({
      year: 2024,
      month: 2,
      day: 4,
      hour: 12,
      minute: 0,
      gender: 'male',
    });
    expect(before.yearPillar.stem + before.yearPillar.branch).toBe('癸卯');
    expect(before.monthPillar.stem + before.monthPillar.branch).toBe('乙丑');

    const after = calculateShichu({
      year: 2024,
      month: 2,
      day: 4,
      hour: 20,
      minute: 0,
      gender: 'male',
    });
    expect(after.yearPillar.stem + after.yearPillar.branch).toBe('甲辰');
    expect(after.monthPillar.stem + after.monthPillar.branch).toBe('丙寅');
  });

  it('supports three-pillar mode when birth time is unknown', () => {
    const res = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
    });
    expect(res.threePillarMode).toBe(true);
    expect(res.hourPillar).toBeNull();
    expect(res.elementCounts.木 + res.elementCounts.火 + res.elementCounts.土 + res.elementCounts.金 + res.elementCounts.水).toBe(6);
    expect(Number.isNaN(res.elementRatios.木)).toBe(false);
    expect(res.dayMasterProfile.natureTitle.length).toBeGreaterThan(0);
    expect(res.emptyBranches).toHaveLength(2);
  });

  it('calculates four pillars including hour pillar when birth time is given', () => {
    // 2024-01-01 is 甲子 day; 12:00 is 午 hour; 五鼠遁 甲己還加甲 -> 甲子時, so 午時 = 庚午
    const res = calculateShichu({
      year: 2024,
      month: 1,
      day: 1,
      hour: 12,
      minute: 0,
      gender: 'male',
    });
    expect(res.threePillarMode).toBe(false);
    expect(res.hourPillar?.stem + '' + res.hourPillar?.branch).toBe('庚午');
    expect(res.elementCounts.木 + res.elementCounts.火 + res.elementCounts.土 + res.elementCounts.金 + res.elementCounts.水).toBe(8);
  });

  it('calculates DaYun direction correctly based on year stem polarity and gender', () => {
    // 2024 甲辰年 (甲 = 陽)
    const yangMale = calculateShichu({ year: 2024, month: 5, day: 10, gender: 'male' });
    expect(yangMale.dayun?.direction).toBe('forward');
    expect(yangMale.dayun?.periods).toHaveLength(10);
    expect(yangMale.dayun!.startAge).toBeGreaterThanOrEqual(1);
    expect(yangMale.dayun!.startAge).toBeLessThanOrEqual(10);

    const yangFemale = calculateShichu({ year: 2024, month: 5, day: 10, gender: 'female' });
    expect(yangFemale.dayun?.direction).toBe('backward');

    // 2025 乙巳年 (乙 = 陰)
    const yinMale = calculateShichu({ year: 2025, month: 5, day: 10, gender: 'male' });
    expect(yinMale.dayun?.direction).toBe('backward');

    const yinFemale = calculateShichu({ year: 2025, month: 5, day: 10, gender: 'female' });
    expect(yinFemale.dayun?.direction).toBe('forward');
  });

  it('produces NenUn for current year plus next 5 years', () => {
    const res = calculateShichu({
      year: 1990,
      month: 4,
      day: 20,
      gender: 'unknown',
      referenceYear: 2026,
    });
    expect(res.dayun).toBeNull();
    expect(res.nenun).toHaveLength(6);
    expect(res.nenun[0].year).toBe(2026);
    expect(res.nenun[0].stem + res.nenun[0].branch).toBe('丙午');
    expect(res.nenun[5].year).toBe(2031);
  });

  it('computes authentic Twelve Stages and Ten Gods', () => {
    const res = calculateShichu({
      year: 2024,
      month: 2,
      day: 10,
      hour: 10,
      minute: 0,
      gender: 'male',
    });
    // Day stem 甲: 長生 is 亥, 帝旺 is 卯, 建禄 is 寅
    expect(res.monthPillar.twelveStage).toBe('建禄');
    expect(res.dayPillar.tenGod).toBe('日主');
    expect(res.yearPillar.hiddenStems.length).toBeGreaterThanOrEqual(1);
  });

  it('computes exact full age (満年齢) and switches current DaYun period on birthday', () => {
    const beforeBirthday = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
      referenceDate: { year: 2026, month: 8, day: 14 },
    });
    expect(beforeBirthday.currentAge).toBe(30);
    expect(beforeBirthday.nenun[0].age).toBe(30);

    const onBirthday = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
      referenceDate: { year: 2026, month: 8, day: 15 },
    });
    expect(onBirthday.currentAge).toBe(31);
    expect(onBirthday.nenun[0].age).toBe(31);

    // 境界年齢になる年の前日と当日で「現在」の期が正しく一致する
    const boundaryAge = onBirthday.dayun!.periods[2].startAge;
    const boundaryYear = 1995 + boundaryAge;
    const dayBeforeBoundary = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
      referenceDate: { year: boundaryYear, month: 8, day: 14 },
    });
    const dayOfBoundary = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
      referenceDate: { year: boundaryYear, month: 8, day: 15 },
    });
    expect(dayBeforeBoundary.dayun!.periods[1].isCurrent).toBe(true);
    expect(dayBeforeBoundary.dayun!.periods[2].isCurrent).toBe(false);
    expect(dayOfBoundary.dayun!.periods[1].isCurrent).toBe(false);
    expect(dayOfBoundary.dayun!.periods[2].isCurrent).toBe(true);
    expect(dayOfBoundary.dayun!.periods[0].startYear).toBe(1995 + dayOfBoundary.dayun!.periods[0].startAge);
  });

  it('highlights current DaYun period even for ages 85+ across 10 periods', () => {
    const senior = calculateShichu({
      year: 1940,
      month: 5,
      day: 1,
      gender: 'male',
      referenceDate: { year: 2026, month: 6, day: 1 },
    });
    expect(senior.currentAge).toBe(86);
    expect(senior.dayun!.periods).toHaveLength(10);
    expect(senior.dayun!.periods.filter((p) => p.isCurrent)).toHaveLength(1);
    const cur = senior.dayun!.periods.find((p) => p.isCurrent)!;
    expect(cur.startAge).toBeLessThanOrEqual(86);
    expect(cur.endAge).toBeGreaterThanOrEqual(86);
  });

  it('computes authentic day master strength (身旺 / 中和 / 身弱)', () => {
    const res = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      hour: 10,
      minute: 30,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });
    expect(['身旺', '中和', '身弱']).toContain(res.dayMasterStrength.level);
    expect(res.dayMasterStrength.score).toBeGreaterThanOrEqual(0);
    expect(res.dayMasterStrength.score).toBeLessThanOrEqual(100);
    expect(res.dayMasterStrength.summary.length).toBeGreaterThan(0);
    expect(res.dayMasterStrength.businessAdvice.length).toBeGreaterThan(0);
  });
});
