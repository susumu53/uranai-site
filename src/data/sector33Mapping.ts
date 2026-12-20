import type { Element } from '../engine/shichu/constants';
import type { CoreTenGod, StockCatalogItem, StockMarket } from './stockCatalog';

export interface SectorMapping {
  element: Element;
  tenGods: readonly CoreTenGod[];
  description: string;
}

// JPX公式 東証33業種区分すべてを五行×通変星へ完全マッピング
export const SECTOR_33_MAPPING: Readonly<Record<string, SectorMapping>> = {
  // === 木 ===
  '水産・農林業': { element: '木', tenGods: ['食神', '正財'], description: '自然の恵みと食の源流を支える一次産業。' },
  'パルプ・紙': { element: '木', tenGods: ['印綬', '正財'], description: '森林資源や包装資材・紙製品を扱う循環型製造業。' },
  '繊維製品': { element: '木', tenGods: ['食神', '比肩'], description: '衣料・機能性繊維・素材を手がける生活密着産業。' },
  '医薬品': { element: '木', tenGods: ['印綬', '傷官'], description: '人々の命と健康を守る研究・創薬・ヘルスケア産業。' },
  'サービス業': { element: '木', tenGods: ['偏財', '食神'], description: '人材・教育・医療支援・生活サービスなど人を育む産業。' },

  // === 火 ===
  '電気機器': { element: '火', tenGods: ['傷官', '偏印'], description: '電機・半導体・電子部品など光と熱の技術革新産業。' },
  'その他製品': { element: '火', tenGods: ['食神', '傷官'], description: 'ゲーム・玩具・印刷・文具・IPなど表現と創造の産業。' },
  '電気・ガス業': { element: '火', tenGods: ['正官', '正財'], description: '社会の灯とエネルギー供給を支える公益インフラ産業。' },
  '石油・石炭製品': { element: '火', tenGods: ['偏官', '偏財'], description: 'エネルギー精製・燃料供給を担う基幹エネルギー産業。' },
  '空運業': { element: '火', tenGods: ['偏官', '偏財'], description: '国内外の空を結び人や文化を高速につなぐ航空産業。' },

  // === 土 ===
  '鉱業': { element: '土', tenGods: ['偏官', '劫財'], description: '地下資源・エネルギー開発を担うスケールの大きい産業。' },
  '建設業': { element: '土', tenGods: ['正官', '正財'], description: '住宅・ビル・社会インフラを築き上げる土台の産業。' },
  '食料品': { element: '土', tenGods: ['食神', '正財'], description: '大地の恵みを食卓へ届ける生活必須・ディフェンシブ産業。' },
  'ガラス・土石製品': { element: '土', tenGods: ['比肩', '印綬'], description: 'ガラス・セメント・セラミックス等の素材基盤産業。' },
  '卸売業': { element: '土', tenGods: ['偏財', '劫財'], description: '総合商社・専門商社など多様な商流を結ぶ流通産業。' },
  '小売業': { element: '土', tenGods: ['食神', '偏財'], description: '百貨店・スーパー・専門店・ECなど消費者と接する産業。' },
  '不動産業': { element: '土', tenGods: ['正財', '正官'], description: '土地・オフィス・住宅の開発と資産運用を担う産業。' },
  '倉庫・運輸関連業': { element: '土', tenGods: ['正財', '印綬'], description: '物流拠点・保管・港湾荷役など安定流通を支える産業。' },

  // === 金 ===
  '鉄鋼': { element: '金', tenGods: ['比肩', '偏官'], description: 'あらゆる構造物やものづくりを支える基幹金属産業。' },
  '非鉄金属': { element: '金', tenGods: ['偏官', '偏印'], description: '電線・アルミ・貴金属・半導体材料を扱う高度素材産業。' },
  '金属製品': { element: '金', tenGods: ['比肩', '正財'], description: '建材・缶・精密金属パーツを製造する堅実なものづくり産業。' },
  '機械': { element: '金', tenGods: ['比肩', '傷官'], description: '産業用ロボット・工作機械・重機などの精密技術産業。' },
  '輸送用機器': { element: '金', tenGods: ['比肩', '正官'], description: '自動車・二輪・船舶・鉄道車両など日本の象徴的製造業。' },
  '精密機器': { element: '金', tenGods: ['傷官', '偏印'], description: '光学・計測・医療機器など極限の精度を追求する産業。' },
  '銀行業': { element: '金', tenGods: ['正財', '正官'], description: '預金・融資・決済を通じて経済の血流を支える金融中核産業。' },
  '証券、商品先物取引業': { element: '金', tenGods: ['偏財', '偏官'], description: '資本市場・資産運用・投資銀行業務を担う機動的な金融産業。' },
  '保険業': { element: '金', tenGods: ['正財', '印綬'], description: 'リスクに備え安心と長期資産を支える信頼重視の金融産業。' },
  'その他金融業': { element: '金', tenGods: ['偏財', '正財'], description: 'リース・決済・信販・融資など多様な金融サービス産業。' },

  // === 水 ===
  '化学': { element: '水', tenGods: ['印綬', '偏印'], description: '分子設計と素材開発で幅広い産業を陰から支える化学産業。' },
  'ゴム製品': { element: '水', tenGods: ['比肩', '偏官'], description: 'タイヤ・工業用ゴムなど柔軟性と耐久性を併せ持つ産業。' },
  '陸運業': { element: '水', tenGods: ['正官', '正財'], description: '鉄道・バス・宅配網など人や荷物の流れを支える生活インフラ。' },
  '海運業': { element: '水', tenGods: ['偏官', '劫財'], description: '世界の海を舞台に国際貿易の動脈を担うダイナミック産業。' },
  '情報・通信業': { element: '水', tenGods: ['偏印', '傷官'], description: '通信インフラ・IT・AI・SaaS・メディアなど知恵と流通の産業。' },
};

export interface JpxCompactData {
  source: string;
  asOf: string;
  count: number;
  markets: string[];
  sectors: string[];
  sizes: string[];
  rows: Array<[string, string, number, number, number]>; // [code, name, marketIdx, sectorIdx, sizeIdx]
}

function sizeToRank(sizeLabel: string, market: StockMarket): number {
  if (sizeLabel === 'TOPIX Core30') return 6;
  if (sizeLabel === 'TOPIX Large70') return 5;
  if (sizeLabel === 'TOPIX Mid400') return 4;
  if (sizeLabel === 'TOPIX Small 1') return 3;
  if (sizeLabel === 'TOPIX Small 2') return 2;
  return market === 'プライム' ? 2 : 1;
}

export function parseJpxCompactData(json: JpxCompactData): StockCatalogItem[] {
  return json.rows.map(([code, name, marketIdx, sectorIdx, sizeIdx]) => {
    const rawMarket = json.markets[marketIdx] ?? 'スタンダード';
    const market: StockMarket =
      rawMarket === 'プライム' || rawMarket === 'スタンダード' || rawMarket === 'グロース'
        ? rawMarket
        : 'スタンダード';
    const sector = json.sectors[sectorIdx] ?? 'サービス業';
    const sizeLabel = json.sizes[sizeIdx] ?? '';
    const sizeRank = sizeToRank(sizeLabel, market);

    const mapping = SECTOR_33_MAPPING[sector] ?? {
      element: '土' as Element,
      tenGods: ['正財', '偏財'] as const,
      description: '東証上場企業。',
    };

    const tenGodSet = new Set<CoreTenGod>(mapping.tenGods);
    if (sizeRank >= 5) tenGodSet.add('正官');
    else if (market === 'グロース') tenGodSet.add('偏印');
    else if (market === 'スタンダード' && tenGodSet.size < 3) tenGodSet.add('正財');

    const styleTag =
      sizeLabel === 'TOPIX Core30'
        ? '超大型・Core30'
        : sizeLabel === 'TOPIX Large70'
        ? '大型優良・Large70'
        : sizeLabel === 'TOPIX Mid400'
        ? '中大型・Mid400'
        : sizeLabel === 'TOPIX Small 1'
        ? '中小型・Small1'
        : sizeLabel === 'TOPIX Small 2'
        ? '小型・Small2'
        : market === 'グロース'
        ? '成長・グロース'
        : market;

    return {
      code,
      name,
      strokeName: name,
      element: mapping.element,
      sector,
      market,
      sizeLabel: sizeLabel || undefined,
      sizeRank,
      styleTag,
      summary: `${market}上場（${sector}）。${mapping.description}`,
      matchingTenGods: Array.from(tenGodSet),
      yahooUrl: `https://finance.yahoo.co.jp/quote/${code}.T`,
    };
  });
}
