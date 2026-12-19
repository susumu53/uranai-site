import { describe, it, expect } from 'vitest';
import { calculateShichu } from '../shichu/calculator';
import { analyzeSnsName } from './analyzer';
import { suggestArrangements, generateSnsNames } from './namer';
import { getKaku81 } from '../../data/kaku81';

describe('analyzeSnsName', () => {
  it('analyzes a single handle name with SNS metrics and inferred element', () => {
    const shichu = calculateShichu({ year: 1995, month: 8, day: 15, gender: 'female' });
    const res = analyzeSnsName('くろねこ', { mode: 'shinjitai', includeSymbols: false }, shichu);

    expect(res.mode).toBe('single');
    expect(res.totalStrokes).toBe(1 + 1 + 2 + 2); // く(1) ろ(1) ね(2) こ(2) = 6
    expect(res.totalKaku.number).toBe(6);
    expect(res.totalKaku.rank).toBe('大吉');
    expect(res.snsMetrics.buzz).toBeGreaterThanOrEqual(0);
    expect(res.snsMetrics.buzz).toBeLessThanOrEqual(100);
    expect(res.snsMetrics.fans).toBeGreaterThanOrEqual(0);
    expect(res.snsMetrics.business).toBeGreaterThanOrEqual(0);
    expect(res.snsMetrics.stability).toBeGreaterThanOrEqual(0);
    expect(res.shichuSynergy).not.toBeNull();
  });

  it('analyzes delimited SNS handles as two-part five-grid equivalent and toggles symbol strokes', () => {
    const off = analyzeSnsName('kuro_neko', { mode: 'shinjitai', includeSymbols: false });
    const on = analyzeSnsName('kuro_neko', { mode: 'shinjitai', includeSymbols: true });

    expect(off.mode).toBe('delimited');
    expect(off.delimitedGrids).not.toBeNull();
    expect(on.totalStrokes).toBe(off.totalStrokes + 1);
  });

  it('supports manual stroke overrides for SNS names', () => {
    const res = analyzeSnsName('Aoi', {
      mode: 'shinjitai',
      includeSymbols: false,
      overrides: { 0: 10 },
    });
    expect(res.chars[0].strokes).toBe(10);
    expect(res.chars[0].isOverridden).toBe(true);
    expect(res.totalStrokes).toBe(10 + 1 + 2); // A(override 10) + o(1) + i(2)
  });
});

describe('suggestArrangements', () => {
  it('returns deduplicated great-luck arrangements matching analyzeSnsName stroke counts', () => {
    const suggestions = suggestArrangements('さくら', {
      mode: 'shinjitai',
      includeSymbols: false,
    });
    expect(suggestions.length).toBeGreaterThanOrEqual(4);

    const seen = new Set<string>();
    for (const s of suggestions) {
      expect(seen.has(s.name)).toBe(false);
      seen.add(s.name);
      const check = analyzeSnsName(s.name, { mode: 'shinjitai', includeSymbols: false });
      expect(check.totalStrokes).toBe(s.totalStrokes);
      expect(['大吉', '中吉']).toContain(getKaku81(s.totalStrokes).rank);
    }
  });
});

describe('generateSnsNames', () => {
  const genres = ['creator', 'business', 'gaming', 'daily', 'fortune'] as const;
  const vibes = ['wafu', 'stylish', 'friendly', 'cool', 'mystical'] as const;

  it('generates verified 大吉 candidates across all genres and vibes', () => {
    for (const genre of genres) {
      for (const vibe of vibes) {
        const list = generateSnsNames({
          genre,
          vibe,
          goal: 'popular',
          mode: 'shinjitai',
          includeSymbols: false,
          count: 5,
        });
        expect(list.length, `${genre}/${vibe}`).toBeGreaterThanOrEqual(3);
        for (const item of list) {
          const check = analyzeSnsName(item.name, {
            mode: 'shinjitai',
            includeSymbols: false,
          });
          expect(check.totalStrokes).toBe(item.totalStrokes);
          expect(check.totalKaku.rank, `${item.name} (${item.totalStrokes})`).toBe('大吉');
        }
      }
    }
  });

  it('prioritizes targetElement when linked with Shichu weak element', () => {
    const list = generateSnsNames({
      genre: 'fortune',
      vibe: 'wafu',
      goal: 'stability',
      targetElement: '木',
      mode: 'shinjitai',
      includeSymbols: false,
      count: 6,
    });
    expect(list.length).toBeGreaterThanOrEqual(3);
    expect(list.some((c) => c.element === '木')).toBe(true);
    for (const item of list) {
      expect(item.rank).toBe('大吉');
    }
  });
});
