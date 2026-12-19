import type { Element } from '../engine/shichu/constants';

export type SnsGenre = 'creator' | 'business' | 'gaming' | 'daily' | 'fortune';
export type SnsVibe = 'wafu' | 'stylish' | 'friendly' | 'cool' | 'mystical';
export type SnsGoal = 'popular' | 'revenue' | 'creative' | 'stability';

export const SNS_GENRE_LABELS: Readonly<Record<SnsGenre, string>> = {
  creator: '創作・クリエイター',
  business: 'ビジネス・情報発信',
  gaming: 'ゲーム・配信',
  daily: '日常・ライフスタイル',
  fortune: '占い・癒やし',
};

export const SNS_VIBE_LABELS: Readonly<Record<SnsVibe, string>> = {
  wafu: '和風・雅',
  stylish: 'おしゃれ・洗練',
  friendly: '親しみやすい',
  cool: 'クール・知的',
  mystical: '神秘的',
};

export const SNS_GOAL_LABELS: Readonly<Record<SnsGoal, string>> = {
  popular: '人気・拡散運',
  revenue: '収益・事業運',
  creative: '表現・才能運',
  stability: '安定・信頼運',
};

export interface VocabPart {
  text: string;
  reading: string;
  meaning: string;
  element: Element;
  genres: readonly SnsGenre[];
  vibes: readonly SnsVibe[];
}

export const SNS_PREFIXES: readonly VocabPart[] = [
  // 和風・雅
  { text: '翠', reading: 'すい', meaning: '若葉のように瑞々しい成長', element: '木', genres: ['creator', 'daily', 'fortune'], vibes: ['wafu', 'mystical'] },
  { text: '蒼', reading: 'あお', meaning: '澄み渡る空と深い知性', element: '水', genres: ['creator', 'gaming', 'fortune'], vibes: ['wafu', 'cool', 'mystical'] },
  { text: '茜', reading: 'あかね', meaning: '夕焼けの温もりと情熱', element: '火', genres: ['creator', 'daily', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '白', reading: 'しろ', meaning: '凛とした気品と清らかさ', element: '金', genres: ['creator', 'business', 'fortune'], vibes: ['wafu', 'stylish', 'cool'] },
  { text: '琥珀', reading: 'こはく', meaning: '時を重ねた豊かさと信頼', element: '土', genres: ['business', 'daily', 'fortune'], vibes: ['wafu', 'stylish', 'mystical'] },
  { text: '月', reading: 'つき', meaning: '静かに光を届ける感性', element: '水', genres: ['creator', 'fortune', 'gaming'], vibes: ['wafu', 'mystical'] },
  { text: '星', reading: 'ほし', meaning: '希望を導く閃きと人気', element: '火', genres: ['creator', 'fortune', 'daily', 'gaming'], vibes: ['wafu', 'stylish', 'mystical'] },
  { text: '風', reading: 'かぜ', meaning: '軽やかに縁を運ぶ自由', element: '木', genres: ['daily', 'creator', 'business'], vibes: ['wafu', 'cool'] },
  { text: '桜', reading: 'さくら', meaning: '人を惹きつける華やぎ', element: '木', genres: ['daily', 'creator', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '霞', reading: 'かすみ', meaning: '幽玄で記憶に残る余韻', element: '水', genres: ['creator', 'fortune'], vibes: ['wafu', 'mystical'] },
  { text: '陽', reading: 'はる', meaning: '周囲を照らす明るさと活力', element: '火', genres: ['daily', 'business', 'gaming'], vibes: ['wafu', 'friendly'] },
  { text: '凪', reading: 'なぎ', meaning: '心が静まる安心と調和', element: '水', genres: ['daily', 'fortune', 'creator'], vibes: ['wafu', 'stylish', 'cool'] },
  { text: '栞', reading: 'しおり', meaning: '大切な知恵へ戻る道標', element: '木', genres: ['business', 'daily', 'creator'], vibes: ['wafu', 'friendly'] },
  { text: '柚', reading: 'ゆず', meaning: '爽やかな香りと親しみ', element: '木', genres: ['daily', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '紬', reading: 'つむぎ', meaning: '言葉や縁を丁寧に紡ぐ', element: '土', genres: ['creator', 'business', 'fortune'], vibes: ['wafu', 'stylish'] },
  { text: '琴', reading: 'こと', meaning: '響き合う美意識と繊細さ', element: '金', genres: ['creator', 'fortune'], vibes: ['wafu', 'stylish'] },
  { text: '柊', reading: 'ひいらぎ', meaning: '凛として守る芯の強さ', element: '木', genres: ['gaming', 'creator', 'fortune'], vibes: ['wafu', 'cool'] },
  { text: '宵', reading: 'よい', meaning: '夜のとばりに宿る神秘', element: '水', genres: ['gaming', 'creator', 'fortune'], vibes: ['wafu', 'mystical'] },
  { text: '凛', reading: 'りん', meaning: '澄んだ品格と決断力', element: '金', genres: ['business', 'creator', 'gaming'], vibes: ['wafu', 'cool', 'stylish'] },
  { text: '和', reading: 'なごみ', meaning: '調和と穏やかな信頼', element: '土', genres: ['daily', 'business', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '燈', reading: 'ともし', meaning: '暗闇を照らす温かな灯火', element: '火', genres: ['fortune', 'creator', 'daily'], vibes: ['wafu', 'mystical'] },
  { text: '穂', reading: 'ほの', meaning: '実り豊かな成長と恵み', element: '土', genres: ['daily', 'business'], vibes: ['wafu', 'friendly'] },
  { text: '鏡', reading: 'かがみ', meaning: '本質を澄ませて映す洞察', element: '金', genres: ['fortune', 'business', 'creator'], vibes: ['wafu', 'mystical', 'cool'] },
  // おしゃれ・洗練 / 英字系
  { text: 'Lune', reading: 'るね', meaning: '月光のような静かな魅力', element: '水', genres: ['creator', 'daily', 'fortune'], vibes: ['stylish', 'mystical'] },
  { text: 'Sora', reading: 'そら', meaning: '広がる視野と自由な発信', element: '木', genres: ['creator', 'daily', 'gaming', 'business'], vibes: ['stylish', 'friendly', 'cool'] },
  { text: 'Mina', reading: 'みな', meaning: '澄んだ水面と親しみ', element: '水', genres: ['daily', 'creator', 'business'], vibes: ['stylish', 'friendly'] },
  { text: 'Noa', reading: 'のあ', meaning: '軽やかで記憶に残る響き', element: '土', genres: ['creator', 'gaming', 'daily'], vibes: ['stylish', 'friendly', 'cool'] },
  { text: 'Ren', reading: 'れん', meaning: '研ぎ澄まされた芯の強さ', element: '金', genres: ['gaming', 'business', 'creator'], vibes: ['stylish', 'cool'] },
  { text: 'Aoi', reading: 'あおい', meaning: '清々しく伸びやかな品格', element: '木', genres: ['creator', 'daily', 'gaming'], vibes: ['stylish', 'friendly', 'wafu'] },
  { text: 'Haru', reading: 'はる', meaning: '春のように温かい始まり', element: '火', genres: ['daily', 'creator', 'business'], vibes: ['stylish', 'friendly'] },
  { text: 'Kuro', reading: 'くろ', meaning: '洗練された存在感と知性', element: '水', genres: ['gaming', 'creator', 'business'], vibes: ['cool', 'stylish', 'mystical'] },
  { text: 'Sol', reading: 'そる', meaning: '太陽の輝きと推進力', element: '火', genres: ['business', 'creator', 'fortune'], vibes: ['stylish', 'cool', 'mystical'] },
  { text: 'Ver', reading: 'ゔぇる', meaning: '新緑の再生と創造', element: '木', genres: ['creator', 'business', 'daily'], vibes: ['stylish', 'cool'] },
  { text: 'Aria', reading: 'ありあ', meaning: '心に残る旋律と表現力', element: '金', genres: ['creator', 'gaming', 'daily'], vibes: ['stylish', 'mystical'] },
  { text: 'Nagi', reading: 'なぎ', meaning: '静穏と洗練された余白', element: '水', genres: ['daily', 'business', 'fortune'], vibes: ['stylish', 'cool'] },
  { text: 'Kiri', reading: 'きり', meaning: '静謐で知的・ミステリアス', element: '金', genres: ['gaming', 'creator', 'fortune'], vibes: ['cool', 'mystical'] },
  { text: 'Terra', reading: 'てら', meaning: '確かな大地と揺るがぬ信頼', element: '土', genres: ['business', 'fortune', 'daily'], vibes: ['stylish', 'cool', 'mystical'] },
  { text: 'Mori', reading: 'もり', meaning: '深い緑と豊かな包容力', element: '木', genres: ['daily', 'creator', 'fortune'], vibes: ['friendly', 'stylish', 'wafu'] },
  { text: 'Hina', reading: 'ひな', meaning: '愛らしく温かい陽だまり', element: '火', genres: ['daily', 'gaming', 'creator'], vibes: ['friendly', 'stylish'] },
  // 親しみやすいひらがな・カタカナ系
  { text: 'ひより', reading: 'ひより', meaning: '穏やかな晴れの日の心地よさ', element: '火', genres: ['daily', 'fortune'], vibes: ['friendly', 'wafu'] },
  { text: 'こはる', reading: 'こはる', meaning: '小春日和の温かな親しみ', element: '火', genres: ['daily', 'creator', 'fortune'], vibes: ['friendly', 'wafu'] },
  { text: 'みどり', reading: 'みどり', meaning: '自然体の癒やしと成長', element: '木', genres: ['daily', 'fortune', 'creator'], vibes: ['friendly', 'wafu'] },
  { text: 'つむぎ', reading: 'つむぎ', meaning: 'ご縁を丁寧に編み上げる', element: '土', genres: ['creator', 'daily', 'fortune'], vibes: ['friendly', 'wafu'] },
  { text: 'みなと', reading: 'みなと', meaning: '人や情報が集まる安心の港', element: '水', genres: ['business', 'daily', 'gaming'], vibes: ['friendly', 'cool'] },
  { text: 'ここね', reading: 'ここね', meaning: '心の音色を優しく届ける', element: '土', genres: ['fortune', 'daily', 'creator'], vibes: ['friendly'] },
  { text: 'かなた', reading: 'かなた', meaning: '遠い未来を描く広い視野', element: '木', genres: ['gaming', 'creator', 'business'], vibes: ['cool', 'friendly'] },
  { text: 'すみれ', reading: 'すみれ', meaning: '可憐で芯のある美意識', element: '木', genres: ['daily', 'creator', 'fortune'], vibes: ['friendly', 'wafu', 'mystical'] },
  { text: 'しずく', reading: 'しずく', meaning: '一滴から広がる深い洞察', element: '水', genres: ['fortune', 'creator', 'daily'], vibes: ['wafu', 'mystical', 'friendly'] },
  { text: 'あかり', reading: 'あかり', meaning: '希望を灯す温かい存在', element: '火', genres: ['fortune', 'daily', 'business'], vibes: ['friendly', 'wafu'] },
  { text: 'れおん', reading: 'れおん', meaning: '頼もしさと明るい存在感', element: '火', genres: ['gaming', 'business', 'daily'], vibes: ['cool', 'friendly'] },
  { text: 'しろね', reading: 'しろね', meaning: '澄んだ空気感と凛とした個性', element: '金', genres: ['gaming', 'creator', 'fortune'], vibes: ['cool', 'mystical', 'wafu'] },
  { text: 'アル', reading: 'ある', meaning: '軽やかで親しみやすい響き', element: '金', genres: ['gaming', 'daily', 'creator'], vibes: ['friendly', 'stylish'] },
  { text: 'ノア', reading: 'のあ', meaning: '新しい流れに乗る感性', element: '土', genres: ['gaming', 'creator', 'fortune'], vibes: ['stylish', 'mystical', 'friendly'] },
  { text: 'ルナ', reading: 'るな', meaning: '神秘的で愛される月の象徴', element: '水', genres: ['fortune', 'gaming', 'creator'], vibes: ['mystical', 'stylish'] },
  { text: 'ミレイ', reading: 'みれい', meaning: '凛とした洗練と気品', element: '金', genres: ['business', 'creator', 'daily'], vibes: ['stylish', 'cool'] },
  { text: 'セナ', reading: 'せな', meaning: '爽快なスピード感と知性', element: '金', genres: ['gaming', 'business'], vibes: ['cool', 'stylish'] },
  { text: 'カエデ', reading: 'かえで', meaning: '彩りと季節感ある温もり', element: '木', genres: ['daily', 'creator', 'gaming'], vibes: ['wafu', 'friendly'] },
  { text: 'ユキ', reading: 'ゆき', meaning: '清らかで落ち着いた信頼感', element: '水', genres: ['daily', 'creator', 'gaming'], vibes: ['cool', 'friendly', 'wafu'] },
  { text: 'リツ', reading: 'りつ', meaning: '律動と秩序ある美しさ', element: '金', genres: ['business', 'creator', 'gaming'], vibes: ['cool', 'stylish'] },
];

export const SNS_SUFFIXES: readonly VocabPart[] = [
  // 共通・和風
  { text: '堂', reading: 'どう', meaning: '格式と信頼が集まる場', element: '土', genres: ['business', 'fortune', 'creator'], vibes: ['wafu'] },
  { text: '庵', reading: 'あん', meaning: '心落ち着く穏やかな隠れ家', element: '土', genres: ['fortune', 'daily', 'creator'], vibes: ['wafu', 'mystical'] },
  { text: '舎', reading: 'しゃ', meaning: '知恵と創作を育む拠点', element: '土', genres: ['business', 'creator', 'daily'], vibes: ['wafu', 'stylish'] },
  { text: '屋', reading: 'や', meaning: '親しみやすく頼れる専門店', element: '土', genres: ['daily', 'business', 'creator'], vibes: ['wafu', 'friendly'] },
  { text: '館', reading: 'かん', meaning: '豊かな世界観を収める空間', element: '土', genres: ['fortune', 'creator', 'gaming'], vibes: ['wafu', 'mystical'] },
  { text: '月', reading: 'つき', meaning: '静謐で記憶に残る余韻', element: '水', genres: ['fortune', 'creator', 'gaming'], vibes: ['wafu', 'mystical'] },
  { text: '羽', reading: 'はね', meaning: '軽やかに広がり飛躍する力', element: '木', genres: ['creator', 'daily', 'fortune'], vibes: ['wafu', 'mystical', 'friendly'] },
  { text: '音', reading: 'ね', meaning: '心に届く響きと表現', element: '金', genres: ['creator', 'fortune', 'daily'], vibes: ['wafu', 'stylish'] },
  { text: '葉', reading: 'は', meaning: '瑞々しい成長と広がり', element: '木', genres: ['daily', 'creator', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '影', reading: 'かげ', meaning: '奥行きのある独自の世界観', element: '水', genres: ['gaming', 'creator', 'fortune'], vibes: ['wafu', 'cool', 'mystical'] },
  { text: '光', reading: 'こう', meaning: '希望と注目を集める輝き', element: '火', genres: ['fortune', 'business', 'creator'], vibes: ['wafu', 'mystical'] },
  { text: '泉', reading: 'いずみ', meaning: '尽きない知恵と発想の源', element: '水', genres: ['creator', 'business', 'fortune'], vibes: ['wafu', 'mystical'] },
  { text: '舟', reading: 'ふね', meaning: '未来へと渡る順調な旅路', element: '木', genres: ['daily', 'fortune', 'business'], vibes: ['wafu'] },
  { text: '窓', reading: 'まど', meaning: '新しい視点と景色を開く', element: '土', genres: ['daily', 'creator', 'business'], vibes: ['wafu', 'stylish'] },
  { text: '星', reading: 'せい', meaning: '導きと華やぎを放つ光', element: '火', genres: ['fortune', 'gaming', 'creator'], vibes: ['wafu', 'mystical'] },
  { text: '彩', reading: 'いろ', meaning: '日常や作品に彩りを添える', element: '火', genres: ['creator', 'daily'], vibes: ['wafu', 'friendly'] },
  { text: '雫', reading: 'しずく', meaning: '静かな共感と潤い', element: '水', genres: ['fortune', 'creator'], vibes: ['wafu', 'mystical'] },
  { text: '記', reading: 'き', meaning: '丁寧な記録と知的な蓄積', element: '木', genres: ['business', 'daily', 'creator'], vibes: ['wafu', 'cool'] },
  { text: '録', reading: 'ろく', meaning: '確かな知見を紡ぐ記録', element: '金', genres: ['business', 'creator'], vibes: ['wafu', 'cool'] },
  { text: '縁', reading: 'えん', meaning: '良縁を引き寄せる結びつき', element: '木', genres: ['fortune', 'business', 'daily'], vibes: ['wafu', 'friendly'] },
  // かな・カタカナ・英字
  { text: 'の記', reading: 'のき', meaning: '穏やかで物語性ある発信', element: '木', genres: ['daily', 'creator', 'business'], vibes: ['wafu', 'friendly'] },
  { text: 'の音', reading: 'のおと', meaning: '耳に残る優しい世界観', element: '金', genres: ['creator', 'daily', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '日和', reading: 'びより', meaning: '心が和らぐ温かい日々', element: '火', genres: ['daily', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: '時間', reading: 'じかん', meaning: 'ゆったり楽しむ上質なひととき', element: '火', genres: ['daily', 'fortune', 'business'], vibes: ['friendly', 'stylish'] },
  { text: '部屋', reading: 'べや', meaning: '気軽に立ち寄れる居場所', element: '土', genres: ['daily', 'gaming', 'fortune'], vibes: ['friendly'] },
  { text: 'ノート', reading: 'のーと', meaning: '役立つ学びと記録の帳面', element: '木', genres: ['business', 'daily', 'creator'], vibes: ['friendly', 'stylish', 'cool'] },
  { text: 'ラボ', reading: 'らぼ', meaning: '探究心と専門性の拠点', element: '金', genres: ['business', 'creator', 'gaming'], vibes: ['cool', 'stylish'] },
  { text: 'アトリエ', reading: 'あとりえ', meaning: '感性を形にする創作の場', element: '火', genres: ['creator', 'fortune', 'daily'], vibes: ['stylish'] },
  { text: 'ログ', reading: 'ろぐ', meaning: '実践と経験の軽やかな記録', element: '水', genres: ['business', 'gaming', 'daily'], vibes: ['cool', 'stylish', 'friendly'] },
  { text: 'ちゃんねる', reading: 'ちゃんねる', meaning: '親しみやすい配信空間', element: '火', genres: ['gaming', 'daily'], vibes: ['friendly'] },
  { text: 'ch', reading: 'ちゃんねる', meaning: 'すっきり洗練された配信名', element: '火', genres: ['gaming', 'business', 'daily'], vibes: ['stylish', 'cool', 'friendly'] },
  { text: 'Lab', reading: 'らぼ', meaning: '知的で先進的な研究拠点', element: '金', genres: ['business', 'creator', 'gaming'], vibes: ['cool', 'stylish'] },
  { text: 'Note', reading: 'のーと', meaning: '洗練された情報発信の帳面', element: '木', genres: ['business', 'daily', 'creator'], vibes: ['stylish', 'cool'] },
  { text: 'Log', reading: 'ろぐ', meaning: '簡潔でスタイリッシュな記録', element: '水', genres: ['business', 'gaming', 'daily'], vibes: ['cool', 'stylish'] },
  { text: 'Art', reading: 'あーと', meaning: '創造性と美意識の結晶', element: '火', genres: ['creator'], vibes: ['stylish', 'cool'] },
  { text: 'Room', reading: 'るーむ', meaning: '心地よく集える空間', element: '土', genres: ['daily', 'fortune', 'gaming'], vibes: ['stylish', 'friendly'] },
  { text: 'Works', reading: 'わーくす', meaning: '確かな制作実績とプロ意識', element: '金', genres: ['creator', 'business'], vibes: ['stylish', 'cool'] },
  { text: 'Desk', reading: 'ですく', meaning: '整理された知的な仕事場', element: '土', genres: ['business', 'daily'], vibes: ['cool', 'stylish'] },
  { text: 'Days', reading: 'でいず', meaning: '等身大の心地よい日常', element: '火', genres: ['daily', 'creator'], vibes: ['stylish', 'friendly'] },
  { text: '占い', reading: 'うらない', meaning: '明確で検索されやすい鑑定名', element: '水', genres: ['fortune'], vibes: ['wafu', 'friendly', 'mystical'] },
  { text: '暦', reading: 'ごよみ', meaning: '時と運気を読み解く知恵', element: '火', genres: ['fortune', 'daily'], vibes: ['wafu', 'mystical'] },
  { text: '星詠み', reading: 'ほしよみ', meaning: '神秘的で印象深い活動名', element: '火', genres: ['fortune'], vibes: ['wafu', 'mystical'] },
  { text: 'まる', reading: 'まる', meaning: '円満さと親しみやすさの象徴', element: '土', genres: ['daily', 'gaming', 'creator'], vibes: ['friendly'] },
  { text: 'ん', reading: 'ん', meaning: '柔らかく記憶に残る語尾', element: '水', genres: ['daily', 'gaming'], vibes: ['friendly'] },
  { text: 'こ', reading: 'こ', meaning: '可憐で親しみやすい語尾', element: '木', genres: ['daily', 'creator', 'fortune'], vibes: ['friendly'] },
  { text: 'ね', reading: 'ね', meaning: '音色のように優しい響き', element: '金', genres: ['creator', 'fortune', 'daily'], vibes: ['friendly', 'wafu', 'mystical'] },
  { text: 'り', reading: 'り', meaning: 'すっきりと澄んだ余韻', element: '金', genres: ['creator', 'daily', 'gaming'], vibes: ['stylish', 'cool'] },
  { text: 'み', reading: 'み', meaning: '柔らかさと親近感を添える', element: '水', genres: ['daily', 'fortune'], vibes: ['friendly'] },
  { text: 'の', reading: 'の', meaning: '上品でやわらかな結び', element: '土', genres: ['daily', 'creator', 'fortune'], vibes: ['wafu', 'friendly'] },
  { text: 'か', reading: 'か', meaning: '香り立つような軽やかさ', element: '火', genres: ['daily', 'creator'], vibes: ['wafu', 'friendly'] },
  { text: 'さ', reading: 'さ', meaning: '爽やかで端正な響き', element: '木', genres: ['daily', 'business'], vibes: ['cool', 'friendly'] },
];

// ベース名アレンジ用の接尾・接頭パーツ（画数調整に幅広く対応できるよう1〜18画まで網羅）
export const ARRANGE_MODIFIERS: readonly Array<{
  type: 'prefix' | 'suffix' | 'wrap' | 'delim';
  text: string;
  label: string;
  element?: Element;
}> = [
  { type: 'suffix', text: 'の', label: 'やわらかな余韻' },
  { type: 'suffix', text: 'ん', label: '親しみやすい語尾' },
  { type: 'suffix', text: 'こ', label: '愛らしい印象' },
  { type: 'suffix', text: 'り', label: 'すっきり澄んだ響き' },
  { type: 'suffix', text: 'まる', label: '円満・愛され系' },
  { type: 'suffix', text: 'み', label: '優しい響き' },
  { type: 'suffix', text: 'ね', label: '穏やかな余韻' },
  { type: 'suffix', text: 'る', label: '軽やかな語尾' },
  { type: 'suffix', text: '屋', label: '親しみある屋号風', element: '土' },
  { type: 'suffix', text: '堂', label: '格式ある鑑定・屋号風', element: '土' },
  { type: 'suffix', text: '舎', label: '洗練された創作拠点', element: '土' },
  { type: 'suffix', text: '庵', label: '和風で落ち着いた雰囲気', element: '土' },
  { type: 'suffix', text: '月', label: '神秘的で美しい響き', element: '水' },
  { type: 'suffix', text: '星', label: '希望と人気運', element: '火' },
  { type: 'suffix', text: '光', label: '明るい発信運', element: '火' },
  { type: 'suffix', text: '風', label: '軽やかな拡散運', element: '木' },
  { type: 'suffix', text: '羽', label: '飛躍と自由', element: '木' },
  { type: 'suffix', text: '音', label: '心に届く表現', element: '金' },
  { type: 'suffix', text: '葉', label: '成長と瑞々しさ', element: '木' },
  { type: 'suffix', text: '泉', label: '尽きない発想', element: '水' },
  { type: 'suffix', text: '記', label: '丁寧な記録・発信', element: '木' },
  { type: 'suffix', text: 'ログ', label: 'スマートな活動記録', element: '水' },
  { type: 'suffix', text: 'ラボ', label: '探究・専門アカウント', element: '金' },
  { type: 'suffix', text: 'ノート', label: '学び・情報発信系', element: '木' },
  { type: 'suffix', text: 'ch', label: '配信・動画向け', element: '火' },
  { type: 'suffix', text: 'Log', label: '洗練された記録系', element: '水' },
  { type: 'suffix', text: 'Lab', label: '知的・専門系', element: '金' },
  { type: 'suffix', text: 'Note', label: 'おしゃれな発信系', element: '木' },
  { type: 'suffix', text: 'Room', label: '心地よい空間系', element: '土' },
  { type: 'suffix', text: '日和', label: '温かな日常系', element: '火' },
  { type: 'suffix', text: '時間', label: 'ゆとりある癒やし系', element: '火' },
  { type: 'suffix', text: '部屋', label: '気軽に集う場', element: '土' },
  { type: 'prefix', text: '星', label: '人気・華やぎをプラス', element: '火' },
  { type: 'prefix', text: '月', label: '神秘性をプラス', element: '水' },
  { type: 'prefix', text: '風', label: '爽やかさをプラス', element: '木' },
  { type: 'prefix', text: '白', label: '気品と清潔感', element: '金' },
  { type: 'prefix', text: '蒼', label: '知性と深み', element: '水' },
  { type: 'prefix', text: '翠', label: '成長と癒やし', element: '木' },
  { type: 'prefix', text: '陽', label: '明るさと活力', element: '火' },
  { type: 'prefix', text: '凛', label: '凛々しい印象', element: '金' },
  { type: 'delim', text: '・', label: '和モダンな中黒' },
  { type: 'delim', text: '_', label: 'SNSで定番の区切り' },
  { type: 'delim', text: '.', label: 'ミニマルなドット区切り' },
  { type: 'wrap', text: '☆', label: '華やかな星アクセント' },
  { type: 'wrap', text: '・', label: '上品な中黒装飾' },
];
