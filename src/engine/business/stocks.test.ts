import { describe, it, expect } from 'vitest';
import { STOCK_CATALOG } from '../../data/stockCatalog';
import { ELEMENTS } from '../shichu/constants';
import { calculateShichu } from '../shichu/calculator';
import { calculateStockCompatibility, evaluateCustomStockName } from './stocks';

describe('STOCK_CATALOG', () => {
  it('contains 4 representative TSE Prime stocks per element (20 total) with valid Yahoo URLs', () => {
    expect(STOCK_CATALOG).toHaveLength(20);
    for (const el of ELEMENTS) {
      expect(STOCK_CATALOG.filter((s) => s.element === el)).toHaveLength(4);
    }
    for (const stock of STOCK_CATALOG) {
      expect(stock.code).toMatch(/^\d{4}$/);
      expect(stock.yahooUrl).toBe(`https://finance.yahoo.co.jp/quote/${stock.code}.T`);
    }
  });
});

describe('calculateStockCompatibility', () => {
  it('returns wealth and support sector stocks matching the user elements and valid scores', () => {
    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      hour: 10,
      minute: 30,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });

    const res = calculateStockCompatibility(shichu, 'shinjitai');

    expect(res.investmentStyle.title.length).toBeGreaterThan(0);
    expect(res.investmentStyle.timingAdvice.length).toBeGreaterThan(0);
    expect(res.wealthSectorStocks).toHaveLength(4);
    expect(res.supportSectorStocks).toHaveLength(4);
    expect(res.allStocks).toHaveLength(20);
    expect(res.wealthSectorStocks.every((s) => s.element === res.wealthElement)).toBe(true);
    expect(res.supportSectorStocks.every((s) => s.element === res.supportElement)).toBe(true);

    for (const s of res.allStocks) {
      expect(Number.isInteger(s.matchScore)).toBe(true);
      expect(s.matchScore).toBeGreaterThanOrEqual(15);
      expect(s.matchScore).toBeLessThanOrEqual(98);
      expect(s.nameStrokes).toBeGreaterThan(0);
      expect(s.matchReason.length).toBeGreaterThan(0);
    }
  });
});

describe('evaluateCustomStockName', () => {
  it('evaluates arbitrary company/brand names cleanly without NaN', () => {
    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });

    for (const company of ['トヨタ自動車', '任天堂', 'Apple']) {
      const res = evaluateCustomStockName(company, 'shinjitai', shichu);
      expect(res.totalStrokes).toBeGreaterThan(0);
      expect(Number.isNaN(res.overallScore)).toBe(false);
      expect(['◎ 強相性', '○ 良相性', '△ 堅実確認']).toContain(res.compatibilityMark);
      expect(res.comment.length).toBeGreaterThan(0);
    }
  });
});
