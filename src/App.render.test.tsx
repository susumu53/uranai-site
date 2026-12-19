import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from './App';
import { CombinedView } from './components/CombinedView';
import { ShichuView } from './components/ShichuView';
import { SeimeiView } from './components/SeimeiView';
import { SnsView } from './components/SnsView';
import { CompatibilityView } from './components/CompatibilityView';
import { calculateShichu } from './engine/shichu/calculator';
import { calculateSeimei } from './engine/seimei/calculator';
import { calculateCombined } from './engine/combined/calculator';

const sampleShichu4 = calculateShichu({
  year: 1995,
  month: 8,
  day: 15,
  hour: 10,
  minute: 30,
  gender: 'female',
  referenceYear: 2026,
});

const sampleShichu3 = calculateShichu({
  year: 1995,
  month: 8,
  day: 15,
  gender: 'female',
  referenceYear: 2026,
});

const sampleSeimeiShin = calculateSeimei({
  surname: '山田',
  givenName: '花子',
  mode: 'shinjitai',
});

const sampleSeimeiKyu = calculateSeimei({
  surname: '渡辺',
  givenName: '花子',
  mode: 'kyujitai',
});

const sampleCombined = calculateCombined(sampleShichu4, sampleSeimeiShin);

function assertCleanHtml(html: string, expectedText: string) {
  expect(html.length).toBeGreaterThan(100);
  expect(html).toContain(expectedText);
  expect(html).not.toContain('NaN');
  expect(html).not.toContain('undefined');
}

describe('React SSR smoke tests', () => {
  it('renders App root cleanly', () => {
    const html = renderToString(<App />);
    assertCleanHtml(html, '天命堂');
    expect(html).toContain('総合鑑定書');
  });

  it('renders CombinedView cleanly', () => {
    const html = renderToString(
      <CombinedView
        combined={sampleCombined}
        shichu={sampleShichu4}
        seimei={sampleSeimeiShin}
        onJumpToSns={() => {}}
        onJumpToShichu={() => {}}
        onJumpToSeimei={() => {}}
      />
    );
    assertCleanHtml(html, '総合鑑定書');
  });

  it('renders ShichuView in both 4-pillar and 3-pillar modes', () => {
    const html4 = renderToString(<ShichuView shichu={sampleShichu4} />);
    assertCleanHtml(html4, '四柱推命式');
    expect(html4).toContain('四柱モード');

    const html3 = renderToString(<ShichuView shichu={sampleShichu3} />);
    assertCleanHtml(html3, '三柱モード');
    expect(html3).toContain('時柱不明');
  });

  it('renders SeimeiView in shinjitai and kyujitai modes', () => {
    const htmlShin = renderToString(
      <SeimeiView
        seimei={sampleSeimeiShin}
        kanjiMode="shinjitai"
        surnameOverrides={{}}
        givenOverrides={{}}
        onKanjiModeChange={() => {}}
        onOverrideSurname={() => {}}
        onOverrideGiven={() => {}}
        onResetOverrides={() => {}}
      />
    );
    assertCleanHtml(htmlShin, '姓名鑑定書');
    expect(htmlShin).toContain('五格診断');

    const htmlKyu = renderToString(
      <SeimeiView
        seimei={sampleSeimeiKyu}
        kanjiMode="kyujitai"
        surnameOverrides={{}}
        givenOverrides={{}}
        onKanjiModeChange={() => {}}
        onOverrideSurname={() => {}}
        onOverrideGiven={() => {}}
        onResetOverrides={() => {}}
      />
    );
    assertCleanHtml(htmlKyu, '旧字体（康熙字典）基準');
  });

  it('renders SnsView cleanly with real-time analyzer and generators', () => {
    const html = renderToString(<SnsView shichu={sampleShichu4} kanjiMode="shinjitai" />);
    assertCleanHtml(html, '活動名鑑定');
    expect(html).toContain('ベース名の大吉アレンジ提案');
    expect(html).toContain('ゼロからのSNS命名候補');
  });

  it('renders CompatibilityView cleanly', () => {
    const html = renderToString(
      <CompatibilityView
        primaryShichu={sampleShichu4}
        primarySeimei={sampleSeimeiShin}
        primaryLabel="山田 花子"
        kanjiMode="shinjitai"
      />
    );
    assertCleanHtml(html, '相性鑑定書');
    expect(html).toContain('恋愛・結婚');
    expect(html).toContain('仕事・パートナー');
    expect(html).toContain('友人・人間関係');
  });
});
