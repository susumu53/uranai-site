import { describe, it, expect } from 'vitest';
import { KAKU_81, getKaku81 } from '../../data/kaku81';
import { calculateSeimei } from './calculator';

describe('kaku81', () => {
  it('contains complete entries for all numbers 1 through 81', () => {
    for (let n = 1; n <= 81; n++) {
      const entry = KAKU_81[n];
      expect(entry, `missing kaku ${n}`).toBeDefined();
      expect(entry.title.length).toBeGreaterThan(0);
      expect(entry.summary.length).toBeGreaterThan(0);
      expect(entry.detail.length).toBeGreaterThan(0);
      expect(entry.snsAdvice.length).toBeGreaterThan(0);
      expect(['大吉', '中吉', '吉', '半吉', '凶', '大凶']).toContain(entry.rank);
    }
  });

  it('cycles numbers greater than 81 via modulo 80 rule', () => {
    expect(getKaku81(82).number).toBe(2);
    expect(getKaku81(161).number).toBe(1);
    expect(getKaku81(81).number).toBe(81);
  });
});

describe('calculateSeimei', () => {
  it('calculates five grids for standard 2+2 name without reisu', () => {
    // 山(3) 田(5) + 太(4) 郎(9)
    const res = calculateSeimei({
      surname: '山田',
      givenName: '太郎',
      mode: 'shinjitai',
    });
    expect(res.fiveGrids.tenkaku.strokes).toBe(8);
    expect(res.fiveGrids.tenkaku.reisuApplied).toBe(false);
    expect(res.fiveGrids.jinkaku.strokes).toBe(9);
    expect(res.fiveGrids.chikaku.strokes).toBe(13);
    expect(res.fiveGrids.chikaku.reisuApplied).toBe(false);
    expect(res.fiveGrids.gaikaku.strokes).toBe(12); // 山(3) + 郎(9)
    expect(res.fiveGrids.soukaku.strokes).toBe(21);
  });

  it('applies reisu (+1) for single-char surname and/or single-char given name', () => {
    // 林(8) + 太郎(4,9): 天格=9(霊), 人格=12, 地格=13, 外格=10(霊+郎9), 総格=21
    const singleSur = calculateSeimei({
      surname: '林',
      givenName: '太郎',
      mode: 'shinjitai',
    });
    expect(singleSur.fiveGrids.tenkaku.strokes).toBe(9);
    expect(singleSur.fiveGrids.tenkaku.reisuApplied).toBe(true);
    expect(singleSur.fiveGrids.gaikaku.strokes).toBe(10);
    expect(singleSur.fiveGrids.gaikaku.reisuApplied).toBe(true);
    expect(singleSur.fiveGrids.soukaku.strokes).toBe(21);

    // 山田(3,5) + 誠(13): 天格=8, 人格=18, 地格=14(霊), 外格=4(山3+霊), 総格=21
    const singleGiven = calculateSeimei({
      surname: '山田',
      givenName: '誠',
      mode: 'shinjitai',
    });
    expect(singleGiven.fiveGrids.chikaku.strokes).toBe(14);
    expect(singleGiven.fiveGrids.chikaku.reisuApplied).toBe(true);
    expect(singleGiven.fiveGrids.gaikaku.strokes).toBe(4);
    expect(singleGiven.fiveGrids.gaikaku.reisuApplied).toBe(true);

    // 林(8) + 誠(13): 天格=9(霊), 人格=21, 地格=14(霊), 外格=2(霊+霊), 総格=21
    const both = calculateSeimei({
      surname: '林',
      givenName: '誠',
      mode: 'shinjitai',
    });
    expect(both.fiveGrids.tenkaku.strokes).toBe(9);
    expect(both.fiveGrids.tenkaku.reisuApplied).toBe(true);
    expect(both.fiveGrids.chikaku.strokes).toBe(14);
    expect(both.fiveGrids.chikaku.reisuApplied).toBe(true);
    expect(both.fiveGrids.gaikaku.strokes).toBe(2);
    expect(both.fiveGrids.gaikaku.reisuApplied).toBe(true);
    expect(both.fiveGrids.soukaku.strokes).toBe(21);
  });

  it('recomputes grids when switching to kyujitai or applying manual overrides', () => {
    const shin = calculateSeimei({ surname: '渡辺', givenName: '花子', mode: 'shinjitai' });
    const kyu = calculateSeimei({ surname: '渡辺', givenName: '花子', mode: 'kyujitai' });
    expect(shin.fiveGrids.soukaku.strokes).toBe(12 + 5 + 7 + 3);
    expect(kyu.fiveGrids.soukaku.strokes).toBe(13 + 19 + 10 + 3);

    const overridden = calculateSeimei({
      surname: '山田',
      givenName: '太郎',
      mode: 'shinjitai',
      surnameOverrides: { 0: 5 },
      givenOverrides: { 1: 11 },
    });
    expect(overridden.fiveGrids.tenkaku.strokes).toBe(10);
    expect(overridden.fiveGrids.soukaku.strokes).toBe(25);
  });

  it('derives Sansai elements accurately from ones digit', () => {
    // 山田太郎: 天格8(金), 人格9(水), 地格13(火)
    const res = calculateSeimei({ surname: '山田', givenName: '太郎', mode: 'shinjitai' });
    expect(res.sansai.tenElement).toBe('金');
    expect(res.sansai.jinElement).toBe('水');
    expect(res.sansai.chiElement).toBe('火');
    expect(res.sansai.label).toBe('金・水・火');
    expect(res.sansai.description.length).toBeGreaterThan(0);
  });
});
