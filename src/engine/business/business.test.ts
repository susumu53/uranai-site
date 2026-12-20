import { describe, it, expect } from 'vitest';
import { calculateShichu } from '../shichu/calculator';
import { calculateSeimei } from '../seimei/calculator';
import {
  analyzeBusinessName,
  calculateBusinessFortune,
  getWealthElement,
} from './calculator';

describe('getWealthElement', () => {
  it('follows the classic 我剋者為財 rule for all five elements', () => {
    expect(getWealthElement('木')).toBe('土');
    expect(getWealthElement('火')).toBe('金');
    expect(getWealthElement('土')).toBe('水');
    expect(getWealthElement('金')).toBe('木');
    expect(getWealthElement('水')).toBe('火');
  });
});

describe('calculateBusinessFortune', () => {
  it('computes business metrics, archetype, wealth element, and 6-year plan with Seimei', () => {
    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      hour: 10,
      minute: 30,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });
    const seimei = calculateSeimei({
      surname: '山田',
      givenName: '花子',
      mode: 'shinjitai',
    });

    const res = calculateBusinessFortune(shichu, seimei);

    expect(res.wealthElement).toBe(getWealthElement(shichu.dayMasterProfile.element));
    expect(res.wealthElementInfo.luckyColor.length).toBeGreaterThan(0);

    for (const v of [
      res.overallScore,
      res.metrics.earning,
      res.metrics.saving,
      res.metrics.leadership,
      res.metrics.network,
    ]) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(15);
      expect(v).toBeLessThanOrEqual(98);
      expect(Number.isNaN(v)).toBe(false);
    }

    expect(res.archetype.title.length).toBeGreaterThan(0);
    expect(res.archetype.suitableFields.length).toBeGreaterThanOrEqual(3);
    expect(res.archetype.pitfall.length).toBeGreaterThan(0);
    expect(res.wealthActions.length).toBeGreaterThanOrEqual(4);
    expect(res.seimeiBusinessSummary).not.toBeNull();

    expect(res.yearlyPlan).toHaveLength(shichu.nenun.length);
    for (const plan of res.yearlyPlan) {
      expect(plan.action.length).toBeGreaterThan(0);
      if (plan.isKuubou) {
        expect(plan.stance).toBe('守り・基盤整備');
      }
    }
  });

  it('works cleanly without Seimei (null)', () => {
    const shichu = calculateShichu({
      year: 1990,
      month: 4,
      day: 10,
      gender: 'unknown',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });
    const res = calculateBusinessFortune(shichu, null);
    expect(res.seimeiBusinessSummary).toBeNull();
    expect(res.currentDayunBusiness).toBeNull();
    expect(Number.isNaN(res.overallScore)).toBe(false);
  });
});

describe('analyzeBusinessName', () => {
  it('evaluates business/brand names for wealth luck numbers and elemental synergy', () => {
    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });

    const res = analyzeBusinessName('天命堂', 'shinjitai', shichu);
    expect(res.totalStrokes).toBeGreaterThan(0);
    expect(typeof res.isWealthLuckNumber).toBe('boolean');
    expect(res.metrics.attraction).toBeGreaterThanOrEqual(15);
    expect(res.metrics.revenue).toBeGreaterThanOrEqual(15);
    expect(res.metrics.trust).toBeGreaterThanOrEqual(15);
    expect(res.metrics.continuity).toBeGreaterThanOrEqual(15);
    expect(res.summary.length).toBeGreaterThan(0);

    // 英語＋日本語混在屋号も破綻せず鑑定可能
    const mixed = analyzeBusinessName('Aoi Studio', 'shinjitai', shichu);
    expect(mixed.totalStrokes).toBeGreaterThan(0);
    expect(Number.isNaN(mixed.overallScore)).toBe(false);
  });
});
