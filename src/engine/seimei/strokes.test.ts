import { describe, it, expect } from 'vitest';
import { analyzeCharacters } from './strokes';

describe('analyzeCharacters', () => {
  it('resolves modern kanji stroke counts from dictionary', () => {
    const res = analyzeCharacters('山田太郎', { mode: 'shinjitai' });
    expect(res.map((c) => c.strokes)).toEqual([3, 5, 4, 9]);
    expect(res.every((c) => c.source === 'kanji' && !c.isUnknown)).toBe(true);
  });

  it('resolves common names accurately in shinjitai and kyujitai modes', () => {
    const shin = analyzeCharacters('渡辺花海', { mode: 'shinjitai' });
    expect(shin.map((c) => c.strokes)).toEqual([12, 5, 7, 9]);

    const kyu = analyzeCharacters('渡辺花海', { mode: 'kyujitai' });
    expect(kyu.map((c) => c.strokes)).toEqual([13, 19, 10, 11]);
    expect(kyu.every((c) => c.source === 'kyujitai')).toBe(true);
  });

  it('resolves hiragana and katakana including dakuten and prolonged mark', () => {
    const hira = analyzeCharacters('さくら', { mode: 'shinjitai' });
    expect(hira.map((c) => c.strokes)).toEqual([3, 1, 2]);
    expect(hira.every((c) => c.category === 'hiragana')).toBe(true);

    const kata = analyzeCharacters('ルナ', { mode: 'shinjitai' });
    expect(kata.map((c) => c.strokes)).toEqual([2, 2]);
    expect(kata.every((c) => c.category === 'katakana')).toBe(true);

    const dakuten = analyzeCharacters('が', { mode: 'shinjitai' });
    expect(dakuten[0].strokes).toBe(5);
  });

  it('handles ASCII alphanumeric and SNS symbols with includeSymbols toggle', () => {
    const withoutSym = analyzeCharacters('Aoi_01', {
      mode: 'shinjitai',
      includeSymbols: false,
    });
    expect(withoutSym.map((c) => c.strokes)).toEqual([3, 1, 2, 0, 1, 1]);

    const withSym = analyzeCharacters('Aoi_01', {
      mode: 'shinjitai',
      includeSymbols: true,
    });
    expect(withSym.map((c) => c.strokes)).toEqual([3, 1, 2, 1, 1, 1]);
  });

  it('applies per-index manual stroke overrides', () => {
    const res = analyzeCharacters('山田太郎', {
      mode: 'shinjitai',
      overrides: { 1: 8 },
    });
    expect(res.map((c) => c.strokes)).toEqual([3, 8, 4, 9]);
    expect(res[1].source).toBe('override');
    expect(res[1].isUnknown).toBe(false);
  });

  it('flags unknown characters cleanly without crashing', () => {
    const res = analyzeCharacters('漢𠮷', { mode: 'shinjitai' });
    expect(res[0].isUnknown).toBe(false);
    expect(res[1].isUnknown).toBe(true);
    expect(res[1].source).toBe('unknown');
    expect(res[1].strokes).toBe(0);
  });
});
