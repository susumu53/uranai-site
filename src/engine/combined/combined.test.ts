import { describe, it, expect } from 'vitest';
import { calculateShichu } from '../shichu/calculator';
import { calculateSeimei } from '../seimei/calculator';
import { calculateCombined } from './calculator';

describe('calculateCombined', () => {
  it('synthesizes Shichu and Seimei into a cohesive summary', () => {
    const shichu = calculateShichu({ year: 1995, month: 8, day: 15, gender: 'female' });
    const seimei = calculateSeimei({ surname: '山田', givenName: '花子', mode: 'shinjitai' });

    const res = calculateCombined(shichu, seimei);
    expect(res.overallScore).toBeGreaterThanOrEqual(0);
    expect(res.overallScore).toBeLessThanOrEqual(100);
    expect(res.headline.length).toBeGreaterThan(0);
    expect(res.synergySummary.length).toBeGreaterThan(0);
    expect(res.recommendedElement).toBe(shichu.primaryWeakElement);
    expect(res.actionItems.length).toBeGreaterThanOrEqual(3);
  });
});
