import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { STOCK_CATALOG, TEN_GOD_STOCK_THEMES } from '../../data/stockCatalog';
import {
  SECTOR_33_MAPPING,
  parseJpxCompactData,
  type JpxCompactData,
} from '../../data/sector33Mapping';
import { ELEMENTS, TEN_GODS } from '../shichu/constants';
import { calculateShichu } from '../shichu/calculator';
import { calculateStockCompatibility, evaluateCustomStockName } from './stocks';

describe('STOCK_CATALOG', () => {
  it('contains 10 representative TSE Prime stocks per element (50 total) with unique codes and valid Yahoo URLs', () => {
    expect(STOCK_CATALOG).toHaveLength(50);
    const codes = STOCK_CATALOG.map((s) => s.code);
    expect(new Set(codes).size).toBe(50);
    for (const el of ELEMENTS) {
      expect(STOCK_CATALOG.filter((s) => s.element === el)).toHaveLength(10);
    }
    for (const stock of STOCK_CATALOG) {
      expect(stock.code).toMatch(/^\d{4}$/);
      expect(stock.yahooUrl).toBe(`https://finance.yahoo.co.jp/quote/${stock.code}.T`);
      expect(stock.matchingTenGods.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('defines stock themes for all 10 Ten Gods with at least 8 matching stocks each', () => {
    for (const star of TEN_GODS) {
      const theme = TEN_GOD_STOCK_THEMES[star];
      expect(theme.themeTitle.length).toBeGreaterThan(0);
      expect(theme.preferredTrait.length).toBeGreaterThan(0);
      expect(theme.description.length).toBeGreaterThan(0);

      const matches = STOCK_CATALOG.filter((s) => s.matchingTenGods.includes(star));
      expect(matches.length, `star ${star} should match >= 8 stocks`).toBeGreaterThanOrEqual(8);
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
    expect(res.wealthSectorStocks).toHaveLength(10);
    expect(res.supportSectorStocks).toHaveLength(10);
    expect(res.allStocks).toHaveLength(50);
    expect(res.wealthSectorStocks.every((s) => s.element === res.wealthElement)).toBe(true);
    expect(res.supportSectorStocks.every((s) => s.element === res.supportElement)).toBe(true);

    // 蔵干通変星プロファイル＆選定結果
    expect(res.hiddenTenGodProfiles.length).toBeGreaterThanOrEqual(1);
    expect(res.hiddenTenGodProfiles.some((p) => p.isMainStar)).toBe(true);
    expect(res.hiddenStarStocks.length).toBeGreaterThanOrEqual(1);
    expect(res.hiddenStarStocks.every((s) => s.matchedHiddenStars.length >= 1)).toBe(true);
    expect(res.combinedTopStocks.length).toBe(12);
    expect(res.hiddenStarStocks[0].matchReason).toMatch(/中心星|蔵干通変星/);

    for (const s of res.allStocks) {
      expect(Number.isInteger(s.matchScore)).toBe(true);
      expect(s.matchScore).toBeGreaterThanOrEqual(15);
      expect(s.matchScore).toBeLessThanOrEqual(98);
      expect(['S', 'A', 'B', 'C']).toContain(s.matchTier);
      expect(s.nameStrokes).toBeGreaterThan(0);
      expect(s.codeNumerologySum).toBeGreaterThan(0);
      expect(s.matchReason.length).toBeGreaterThan(0);

      const b = s.scoreBreakdown;
      expect(b.sectorElement).toBeGreaterThanOrEqual(0);
      expect(b.sectorElement).toBeLessThanOrEqual(24);
      expect(b.hiddenStars).toBeGreaterThanOrEqual(0);
      expect(b.hiddenStars).toBeLessThanOrEqual(22);
      expect(b.companyName).toBeGreaterThanOrEqual(0);
      expect(b.companyName).toBeLessThanOrEqual(22);
      expect(b.nameElementHarmony).toBeGreaterThanOrEqual(0);
      expect(b.nameElementHarmony).toBeLessThanOrEqual(14);
      expect(b.codeNumerology).toBeGreaterThanOrEqual(0);
      expect(b.codeNumerology).toBeLessThanOrEqual(10);
      expect(b.timingAndStyle).toBeGreaterThanOrEqual(0);
      expect(b.timingAndStyle).toBeLessThanOrEqual(8);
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

describe('Full JPX TSE stock universe', () => {
  it('loads all 3,500+ TSE domestic stocks across all 33 mapped sectors and scores them cleanly', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/data/jpx-stocks.json'), 'utf8');
    const json = JSON.parse(raw) as JpxCompactData;

    expect(json.rows.length).toBeGreaterThanOrEqual(3500);
    expect(json.sectors).toHaveLength(33);
    for (const sector of json.sectors) {
      expect(SECTOR_33_MAPPING[sector], `unmapped JPX sector: ${sector}`).toBeDefined();
    }

    const universe = parseJpxCompactData(json);
    const codes = universe.map((s) => s.code);
    expect(new Set(codes).size).toBe(universe.length);
    expect(universe.some((s) => s.market === 'プライム')).toBe(true);
    expect(universe.some((s) => s.market === 'スタンダード')).toBe(true);
    expect(universe.some((s) => s.market === 'グロース')).toBe(true);

    const shichu = calculateShichu({
      year: 1995,
      month: 8,
      day: 15,
      hour: 10,
      minute: 30,
      gender: 'female',
      referenceDate: { year: 2026, month: 12, day: 21 },
    });

    const compat = calculateStockCompatibility(shichu, 'shinjitai', universe);
    expect(compat.totalUniverseCount).toBe(universe.length);
    expect(compat.allStocks).toHaveLength(universe.length);
    expect(
      compat.marketCounts.プライム +
        compat.marketCounts.スタンダード +
        compat.marketCounts.グロース
    ).toBe(universe.length);
    expect(compat.combinedTopStocks.length).toBe(12);
    expect(compat.hiddenStarStocks.length).toBe(12);
    expect(compat.recommendedStocks.length).toBeGreaterThanOrEqual(12);
    expect(compat.recommendedStocks.length).toBeLessThanOrEqual(30);
    expect(compat.wealthSectorStocks.length).toBeGreaterThan(100);
    expect(compat.allStocks.every((s) => Number.isInteger(s.matchScore) && !Number.isNaN(s.matchScore))).toBe(true);

    const maxScore = compat.allStocks[0].matchScore;
    const minScore = compat.allStocks[compat.allStocks.length - 1].matchScore;
    const highScoreCount = compat.allStocks.filter((s) => s.matchScore >= 82).length;
    expect(maxScore).toBeGreaterThanOrEqual(75);
    expect(minScore).toBeLessThan(45);
    expect(highScoreCount).toBeLessThan(200);
  });
});
