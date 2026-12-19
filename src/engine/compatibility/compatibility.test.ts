import { describe, it, expect } from 'vitest';
import { calculateShichu } from '../shichu/calculator';
import { calculateSeimei } from '../seimei/calculator';
import { calculateCompatibility } from './calculator';

describe('calculateCompatibility', () => {
  it('scores compatibility within 0..100 and produces three category advices', () => {
    const aShichu = calculateShichu({ year: 1992, month: 4, day: 10, gender: 'male' });
    const bShichu = calculateShichu({ year: 1994, month: 10, day: 22, gender: 'female' });
    const aSeimei = calculateSeimei({ surname: '佐藤', givenName: '健太', mode: 'shinjitai' });
    const bSeimei = calculateSeimei({ surname: '高橋', givenName: '美咲', mode: 'shinjitai' });

    const res = calculateCompatibility(aShichu, bShichu, aSeimei, bSeimei);
    expect(res.totalScore).toBeGreaterThanOrEqual(0);
    expect(res.totalScore).toBeLessThanOrEqual(100);
    expect(res.axes).toHaveLength(4);
    expect(res.advice.love.length).toBeGreaterThan(0);
    expect(res.advice.work.length).toBeGreaterThan(0);
    expect(res.advice.friendship.length).toBeGreaterThan(0);
  });

  it('detects Kangou (干合) accurately when day stems form a combination pair', () => {
    // 2024-01-01 = 甲子 (甲), 2024-01-06 = 己巳 (己) -> 甲×己 = 干合
    const a = calculateShichu({ year: 2024, month: 1, day: 1, gender: 'male' });
    const b = calculateShichu({ year: 2024, month: 1, day: 6, gender: 'female' });
    const res = calculateCompatibility(a, b);
    expect(res.isKangou).toBe(true);
    expect(res.axes[0].score).toBeGreaterThanOrEqual(90);
  });

  it('works cleanly even when Seimei is omitted and birth times are unknown', () => {
    const a = calculateShichu({ year: 1990, month: 1, day: 15 });
    const b = calculateShichu({ year: 1990, month: 7, day: 20 });
    const res = calculateCompatibility(a, b);
    expect(Number.isNaN(res.totalScore)).toBe(false);
    expect(res.headline.length).toBeGreaterThan(0);
  });
});
