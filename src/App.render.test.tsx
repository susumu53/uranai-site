import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from './App';
import { CombinedView } from './components/CombinedView';
import { ShichuView } from './components/ShichuView';
import { BiorhythmView } from './components/BiorhythmView';
import { BusinessView } from './components/BusinessView';
import { SeimeiView } from './components/SeimeiView';
import { SnsView } from './components/SnsView';
import { CompatibilityView } from './components/CompatibilityView';
import { TermMeaningModal } from './components/TermMeaningModal';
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
  it('renders App root cleanly with accessible year input and month/day selects', () => {
    const html = renderToString(<App />);
    assertCleanHtml(html, '天命堂');
    expect(html).toContain('総合鑑定書');
    expect(html).toContain('aria-label="生年"');
    expect(html).toContain('aria-label="生月"');
    expect(html).toContain('aria-label="生日"');
    expect(html).toContain('<select');
    expect(html).toContain('tab-nav__row--featured');
    expect(html).toContain('tab-nav__btn--featured');
    expect(html).toContain('tab-nav__row--grid6');
    expect(html).toContain('入力欄をたたむ');
    expect(html).toContain('Xで結果をシェア');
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
        onJumpToBusiness={() => {}}
      />
    );
    assertCleanHtml(html, '総合鑑定書');
  });

  it('renders ShichuView in both 4-pillar and 3-pillar modes with star meanings and glossary', () => {
    const html4 = renderToString(<ShichuView shichu={sampleShichu4} />);
    assertCleanHtml(html4, '四柱推命式');
    expect(html4).toContain('四柱モード');
    expect(html4).toContain('あなたの命式に出てくる星の意味');
    expect(html4).toContain('四柱推命 用語・星一覧ガイド');
    expect(html4).toContain('この期の意味・テーマ');
    expect(html4).toContain('ルーツ・幼年期');
    expect(html4).toContain('仕事・才能の中心');
    expect(html4).toContain('term-trigger');
    expect(html4).toContain('クリックすると');
    expect(html4).toMatch(/身旺|中和|身弱/);

    const html3 = renderToString(<ShichuView shichu={sampleShichu3} />);
    assertCleanHtml(html3, '三柱モード');
    expect(html3).toContain('時柱不明');
    expect(html3).toContain('空亡（天中殺）');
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
    expect(html).toContain('屋号鑑定書');
    expect(html).toContain('屋号・ビジネスネーム・サービス名 鑑定');
    expect(html).toContain('財の五行');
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

  it('renders TermMeaningModal for all term kinds cleanly', () => {
    const cases = [
      { kind: 'kanshi' as const, stem: '甲' as const, branch: '子' as const, context: '年運 2026年' },
      { kind: 'stem' as const, stem: '丙' as const, context: '日主' },
      { kind: 'branch' as const, branch: '午' as const, context: '日柱・地支' },
      { kind: 'element' as const, element: '木' as const, context: '五行バランス' },
      { kind: 'tenGod' as const, tenGod: '食神' as const, context: '大運' },
      { kind: 'twelveStage' as const, stage: '長生' as const, context: '月柱' },
    ];
    for (const term of cases) {
      const html = renderToString(<TermMeaningModal term={term} onClose={() => {}} />);
      assertCleanHtml(html, 'term-modal');
    }
  });

  it('renders BiorhythmView with both fortune curve and physical/emotional/intellectual SVG charts', () => {
    const html = renderToString(<BiorhythmView shichu={sampleShichu4} />);
    assertCleanHtml(html, '四柱推命 運気バイオリズム');
    expect(html).toContain('心身バイオリズム（身体・感情・知性）');
    expect(html).toContain('月運（12ヶ月）');
    expect(html).toContain('年運（12年間）');
    expect(html).toContain('大運（一生）');
    expect(html).toContain('身体（23日周期）');
    expect(html).toContain('感情（28日周期）');
    expect(html).toContain('知性（33日周期）');
    expect(html.match(/<svg/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('renders BusinessView cleanly with and without Seimei', () => {
    const withSeimei = renderToString(
      <BusinessView shichu={sampleShichu4} seimei={sampleSeimeiShin} kanjiMode="shinjitai" />
    );
    assertCleanHtml(withSeimei, '金運事業書');
    expect(withSeimei).toContain('財の五行');
    expect(withSeimei).toContain('攻め時・守り時');
    expect(withSeimei).not.toContain('屋号鑑定書');
    expect(withSeimei).not.toContain('屋号・ビジネスネーム・サービス名 鑑定');
    expect(withSeimei).toContain('本名（姓名判断）からの見立て');
    expect(withSeimei).toContain('五行相性セクター ＆ 東証全上場銘柄 相性鑑定');
    expect(withSeimei).toContain('投資スタイル適性');
    expect(withSeimei).toContain('免責事項');
    expect(withSeimei).toContain('気になる企業名・銘柄名の画数＆相性占い');
    expect(withSeimei).toContain('あなたの蔵干通変星からみた相性銘柄の傾向');
    expect(withSeimei).toContain('相性厳選（上位）');
    expect(withSeimei).toContain('占術相性スコアの算出方法（6軸・100点満点で厳選）');
    expect(withSeimei).toContain('Xで結果をシェア');
    expect(withSeimei).toMatch(/身旺|中和|身弱/);
    expect(withSeimei).toContain('全市場');
    expect(withSeimei).toContain('大吉画数');
    expect(withSeimei).toContain('別の相性銘柄をピックアップ');

    const withoutSeimei = renderToString(
      <BusinessView shichu={sampleShichu3} seimei={null} kanjiMode="shinjitai" />
    );
    assertCleanHtml(withoutSeimei, '金運事業書');
    expect(withoutSeimei).not.toContain('本名（姓名判断）からの見立て');
  });
});
