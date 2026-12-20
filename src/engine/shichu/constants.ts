export type Element = '木' | '火' | '土' | '金' | '水';
export type Polarity = '陽' | '陰';

export const ELEMENTS: readonly Element[] = ['木', '火', '土', '金', '水'] as const;

export const ELEMENT_INFO: Readonly<
  Record<
    Element,
    {
      name: string;
      color: string;
      bgColor: string;
      luckyColor: string;
      direction: string;
      season: string;
      keywords: string;
      description: string;
      advice: string;
    }
  >
> = {
  木: {
    name: '木（もく）',
    color: '#2F6F4E',
    bgColor: '#EAF3EC',
    luckyColor: '翠・若草・深緑',
    direction: '東',
    season: '春',
    keywords: '成長・仁愛・企画・発展',
    description: '樹木が天へ伸びるように、向上心と柔軟性、慈しみの心を司る気。新しい流れを生み出し育て上げる力があります。',
    advice: '観葉植物や自然のある場所で英気を養い、朝の時間帯に学ぶ・発信する習慣を取り入れると運気が伸びます。',
  },
  火: {
    name: '火（か）',
    color: '#B43A2A',
    bgColor: '#F9ECE9',
    luckyColor: '朱・茜・深紅',
    direction: '南',
    season: '夏',
    keywords: '情熱・礼節・表現・拡散',
    description: '太陽や灯火のように周囲を照らし、華やかな表現力・直感・礼儀を司る気。人を惹きつけ盛り上げるエネルギーを持ちます。',
    advice: '暖かい色合いや照明、人前での発信・創作活動にツキがあります。感情が高ぶるときは深呼吸で整えましょう。',
  },
  土: {
    name: '土（ど）',
    color: '#9A7234',
    bgColor: '#F6EFE2',
    luckyColor: '黄土・琥珀・生成り',
    direction: '中央',
    season: '土用',
    keywords: '信頼・包容・安定・育成',
    description: '大地のように万物を支え受け入れる、誠実さと粘り強さを司る気。人と人、知恵と実践を結びつける要の役割を担います。',
    advice: '陶器や自然素材、丁寧な暮らしと食習慣が運の土台を厚くします。継続と約束の履行が大きな財を招きます。',
  },
  金: {
    name: '金（ごん）',
    color: '#736D60',
    bgColor: '#F0EFEA',
    luckyColor: '白練・銀・シャンパン',
    direction: '西',
    season: '秋',
    keywords: '義理・決断・審美・結実',
    description: '研ぎ澄まされた刃や鉱物のように、秩序・美意識・的確な判断力を司る気。物事を精査し形にまとめる力に優れます。',
    advice: '身辺の整理整頓、上質な小物や金属製のアクセサリーが集中力と品格を高めます。言葉は簡潔かつ誠実に。',
  },
  水: {
    name: '水（すい）',
    color: '#233547',
    bgColor: '#E9EEF2',
    luckyColor: '深藍・群青・墨黒',
    direction: '北',
    season: '冬',
    keywords: '知恵・柔軟・洞察・流通',
    description: '川や海のように自在に形を変えながら万物を潤す、知性と深い洞察力を司る気。情報・人縁・財の流れを読み解きます。',
    advice: '読書・内省・水辺でのリフレッシュが直感を冴え渡らせます。抱え込みすぎず、信頼できる相手と対話すると吉。',
  },
};

export const HEAVENLY_STEMS = [
  '甲',
  '乙',
  '丙',
  '丁',
  '戊',
  '己',
  '庚',
  '辛',
  '壬',
  '癸',
] as const;
export type HeavenlyStem = (typeof HEAVENLY_STEMS)[number];

export const EARTHLY_BRANCHES = [
  '子',
  '丑',
  '寅',
  '卯',
  '辰',
  '巳',
  '午',
  '未',
  '申',
  '酉',
  '戌',
  '亥',
] as const;
export type EarthlyBranch = (typeof EARTHLY_BRANCHES)[number];

export const STEM_INFO: Readonly<
  Record<
    HeavenlyStem,
    {
      reading: string;
      element: Element;
      polarity: Polarity;
      symbol: string;
      natureTitle: string;
      personality: string;
      workStyle: string;
      loveStyle: string;
    }
  >
> = {
  甲: {
    reading: 'きのえ',
    element: '木',
    polarity: '陽',
    symbol: '大樹',
    natureTitle: 'まっすぐに天を仰ぐ大樹の人',
    personality:
      '正義感と向上心に満ち、一度決めた目標へ堂々と歩み続ける開拓者です。曲がったことが苦手で、周囲の頼りになる支柱として慕われます。一方で融通が利きにくくなる場面もあるため、しなやかな折れ合いを意識するとさらに器が大きくなります。',
    workStyle: '企画の立ち上げ、リーダーシップ、教育、専門職など「育てて伸ばす」領域で力を発揮します。',
    loveStyle: '誠実で一途。相手を守りたいという責任感が強く、尊敬し合える長期的な関係を築きます。',
  },
  乙: {
    reading: 'きのと',
    element: '木',
    polarity: '陰',
    symbol: '草花',
    natureTitle: '風になびきながら根を張る草花の人',
    personality:
      '柔らかな物腰と優れた協調性の奥に、どんな逆境にも屈しない粘り強さを秘めています。場の空気を読み、自然と人を和ませる調整役として重宝されます。自分の本音を後回しにしすぎないことが、心の余裕と運気の安定に繋がります。',
    workStyle: 'デザイン・創作・サポート・交渉・コミュニティ運営など、柔軟性と美意識が活きる仕事が向きます。',
    loveStyle: '細やかな愛情と気配りで相手に寄り添います。安心できる環境と丁寧な言葉のやり取りが絆を深めます。',
  },
  丙: {
    reading: 'ひのえ',
    element: '火',
    polarity: '陽',
    symbol: '太陽',
    natureTitle: '万物を分け隔てなく照らす太陽の人',
    personality:
      '明るく華やかな存在感を持ち、周囲に希望と活力を与えるムードメーカーです。率直で隠し事が少なく、直感と情熱で新しい扉を開きます。気分の波や勢い任せの判断を少し整えることで、大きな信頼と持続的な成功を得られます。',
    workStyle: '広報・発信・エンタメ・営業・講師など、自分の熱意がそのまま価値になる舞台で輝きます。',
    loveStyle: '情熱的で分かりやすく、一緒にいて明るい恋を好みます。相手への感謝を言葉にし続けると円満です。',
  },
  丁: {
    reading: 'ひのと',
    element: '火',
    polarity: '陰',
    symbol: '灯火',
    natureTitle: '暗闇を静かに導く灯火の人',
    personality:
      '穏やかで繊細な感性を持ち、人の心の微細な変化に気づける思慮深さの持ち主です。普段は控えめでも、内面には揺るぎない情熱と美意識を燃やしています。ひとりの充電時間を大切にすることで、独自の洞察力が研ぎ澄まされます。',
    workStyle: '研究・執筆・芸術・カウンセリング・専門技術など、緻密さと世界観が求められる仕事に最適です。',
    loveStyle: '深く静かな愛情を注ぎ、心で通じ合える相手を求めます。誠実さと精神的な共鳴を何より重視します。',
  },
  戊: {
    reading: 'つちのえ',
    element: '土',
    polarity: '陽',
    symbol: '山岳',
    natureTitle: '揺るがず万物を抱く山岳の人',
    personality:
      'どっしりとした落ち着きと包容力があり、自然と人の集まる安心感の象徴です。面倒見がよく約束を重んじますが、変化を慎重に見極めすぎて出遅れることもあります。信頼する人の意見を取り入れて動き出すと運勢が大きく開けます。',
    workStyle: '経営・不動産・管理・インフラ・相談役など、長期的な信頼と基盤づくりを担う分野で実力を発揮します。',
    loveStyle: '寛容で家庭的。派手さよりも揺るがない信頼関係を大切にし、守るべき相手がいるほど力を発揮します。',
  },
  己: {
    reading: 'つちのと',
    element: '土',
    polarity: '陰',
    symbol: '田園',
    natureTitle: '豊かな実りを育む田園の人',
    personality:
      '実務能力と学習意欲に優れ、知識や人脈を丁寧に耕して成果へ結びつける堅実家です。親しみやすく幅広い層と調和できますが、頼まれごとを抱え込みやすい面もあります。優先順位を定めることで多才さが存分に花開きます。',
    workStyle: '育成・編集・事務統括・飲食・教育・福祉など、人の成長や日常を豊かに支える仕事が適職です。',
    loveStyle: '家庭的なぬくもりと細やかなサポートで愛を育みます。互いの生活リズムや価値観の調和が鍵です。',
  },
  庚: {
    reading: 'かのえ',
    element: '金',
    polarity: '陽',
    symbol: '鋼鉄',
    natureTitle: '鍛錬によって輝く鋼鉄の人',
    personality:
      '決断力と行動力が際立ち、困難な場面ほど力を発揮する頼もしい開拓者です。筋を通す潔さがあり、曖昧なことを好みません。強さが表に出すぎるときは、相手の立場にひと呼吸寄り添う余裕が人望をさらに厚くします。',
    workStyle: '改革推進・法務・IT・製造・スポーツ・独立事業など、結果と突破力が問われる場で活躍します。',
    loveStyle: '飾らない誠実さと義理堅さがあります。対等に尊重し合い、共に成長できるパートナーシップが理想です。',
  },
  辛: {
    reading: 'かのと',
    element: '金',
    polarity: '陰',
    symbol: '宝石',
    natureTitle: '磨かれるほどに気品を増す宝石の人',
    personality:
      '鋭い審美眼と高いプライド、繊細な気品を備えています。細部まで妥協しないこだわりが、洗練された成果と独自の存在感を生み出します。完璧を求めすぎて自分を責めすぎず、小さな達成も素直に讃えることが開運の秘訣です。',
    workStyle: '美容・宝飾・デザイン・金融・分析・品質管理など、精密さとセンスが光る専門分野に向きます。',
    loveStyle: '品格と誠意を重んじ、少し時間をかけて心を開きます。言葉と態度に一貫性のある相手に惹かれます。',
  },
  壬: {
    reading: 'みずのえ',
    element: '水',
    polarity: '陽',
    symbol: '大海',
    natureTitle: '広大な知恵と包容力を持つ大海の人',
    personality:
      'スケールの大きな発想力と柔軟な適応力を持ち、新しい世界や人々を軽やかに受け入れます。束縛を嫌い自由な探究心で人生を切り開く反面、方向性が散漫になりやすい面も。核となるテーマを一つ定めると大きな影響力を築けます。',
    workStyle: '貿易・メディア・企画・コンサル・旅や流通に関わる仕事など、広域に情報や人を繋ぐ分野が最適です。',
    loveStyle: 'おおらかで自由を尊重します。刺激と知的な会話を楽しめる関係が長続きの秘訣です。',
  },
  癸: {
    reading: 'みずのと',
    element: '水',
    polarity: '陰',
    symbol: '雨露',
    natureTitle: '静かに大地を潤す雨露の人',
    personality:
      '知恵と共感力に恵まれ、控えめながらも周囲の状況を的確に見抜く観察者です。献身的で学びの吸収が早く、着実に信頼を積み上げます。先の不安を考えすぎるときは、目の前の小さな一歩に意識を戻すと心が軽くなります。',
    workStyle: '調査・企画・医療・カウンセリング・文章・学術など、丁寧な洞察と奉仕精神が活きる仕事が向きます。',
    loveStyle: '優しく献身的で、心の繋がりを深く求めます。穏やかで安心できる対話の時間が愛を育てます。',
  },
};

export const BRANCH_INFO: Readonly<
  Record<
    EarthlyBranch,
    {
      reading: string;
      element: Element;
      polarity: Polarity;
      season: string;
      short: string;
      description: string;
    }
  >
> = {
  子: {
    reading: 'ね',
    element: '水',
    polarity: '陽',
    season: '真冬（23〜1時）',
    short: '始まりの種・知恵',
    description: '新しい生命が静かに宿る始まりの気。鋭い観察力と柔軟な順応力を持ち、情報や縁を広げる力に恵まれます。',
  },
  丑: {
    reading: 'うし',
    element: '土',
    polarity: '陰',
    season: '晩冬（1〜3時）',
    short: '忍耐・着実な蓄積',
    description: '春を待つ凍土のように粘り強く力を蓄える気。誠実で地道な努力を続け、確かな基盤と信頼を築きます。',
  },
  寅: {
    reading: 'とら',
    element: '木',
    polarity: '陽',
    season: '初春（3〜5時）',
    short: '芽吹き・行動力',
    description: '勢いよく春へ飛び出す開拓の気。決断力とバイタリティに溢れ、新しい挑戦や企画の先頭に立つ力があります。',
  },
  卯: {
    reading: 'う',
    element: '木',
    polarity: '陰',
    season: '仲春（5〜7時）',
    short: '調和・優しさ',
    description: '草木が柔らかに門を開く穏やかな成長の気。愛嬌と協調性に優れ、人の心を和ませながら縁を広げます。',
  },
  辰: {
    reading: 'たつ',
    element: '土',
    polarity: '陽',
    season: '晩春（7〜9時）',
    short: '飛躍・理想',
    description: '雲を呼んで天へ昇る龍の気。スケールの大きな発想力と統率力を備え、変化を追い風に変えて発展します。',
  },
  巳: {
    reading: 'み',
    element: '火',
    polarity: '陰',
    season: '初夏（9〜11時）',
    short: '探究・洗練',
    description: '静かな情熱と鋭い洞察力を秘めた初夏の気。粘り強く本質を究め、専門性や美意識で強い存在感を放ちます。',
  },
  午: {
    reading: 'うま',
    element: '火',
    polarity: '陽',
    season: '真夏（11〜13時）',
    short: '華やかさ・情熱',
    description: '太陽が真上に輝く陽気なエネルギー。明朗で行動が速く、表現力と周囲を照らす推進力に優れています。',
  },
  未: {
    reading: 'ひつじ',
    element: '土',
    polarity: '陰',
    season: '晩夏（13〜15時）',
    short: '包容・成熟',
    description: '豊かな実りを育てる温かな大地の気。穏やかな思いやりと堅実さがあり、チームや家庭を優しく支えます。',
  },
  申: {
    reading: 'さる',
    element: '金',
    polarity: '陽',
    season: '初秋（15〜17時）',
    short: '機転・多才',
    description: '変化に素早く応じる器用さと知略の気。好奇心旺盛で飲み込みが早く、複数の分野で軽やかに成果を出します。',
  },
  酉: {
    reading: 'とり',
    element: '金',
    polarity: '陰',
    season: '仲秋（17〜19時）',
    short: '審美眼・収穫',
    description: '実りを美しく整えて刈り取る収穫の気。繊細なセンスと正確さを持ち、質を高める仕事や表現で輝きます。',
  },
  戌: {
    reading: 'いぬ',
    element: '土',
    polarity: '陽',
    season: '晩秋（19〜21時）',
    short: '誠実・守護',
    description: '約束と信頼を守り抜く義理堅い気。責任感が強く、大切な人や理念を最後まで支え抜く強さがあります。',
  },
  亥: {
    reading: 'い',
    element: '水',
    polarity: '陰',
    season: '初冬（21〜23時）',
    short: '一途・再生',
    description: '一年のエネルギーを静かに納め次へ繋ぐ気。真っ直ぐな情熱と深い集中力を備え、決めた道へ一直線に進みます。',
  },
};

// 蔵干テーブル（余気, 中気, 本気）※末尾が本気
export const HIDDEN_STEMS: Readonly<Record<EarthlyBranch, readonly HeavenlyStem[]>> = {
  子: ['癸'],
  丑: ['癸', '辛', '己'],
  寅: ['戊', '丙', '甲'],
  卯: ['乙'],
  辰: ['乙', '癸', '戊'],
  巳: ['戊', '庚', '丙'],
  午: ['己', '丁'],
  未: ['丁', '乙', '己'],
  申: ['戊', '壬', '庚'],
  酉: ['辛'],
  戌: ['辛', '丁', '戊'],
  亥: ['甲', '壬'],
};

// 通変星マスター
export const TEN_GODS = [
  '比肩',
  '劫財',
  '食神',
  '傷官',
  '偏財',
  '正財',
  '偏官',
  '正官',
  '偏印',
  '印綬',
] as const;
export type TenGod = (typeof TEN_GODS)[number] | '日主';

export const TEN_GOD_INFO: Readonly<
  Record<TenGod, { reading: string; short: string; description: string; theme: string }>
> = {
  日主: {
    reading: 'にっしゅ',
    short: 'あなた自身',
    theme: '本質・核',
    description: '命式の中心となる魂の気質。他の柱との関係性から人生のテーマを読み解きます。',
  },
  比肩: {
    reading: 'ひけん',
    short: '自立・信念',
    theme: '独立とマイペース',
    description: '自分の軸を貫く強さと独立心。専門性を磨き自らの足で立つときに大きく開花します。',
  },
  劫財: {
    reading: 'ごうざい',
    short: '協調・野心',
    theme: '集団と突破力',
    description: '仲間と競い高め合う実行力と大きな目標を描く器。組織づくりや共同事業で強みを発揮します。',
  },
  食神: {
    reading: 'しょくじん',
    short: '表現・衣食住',
    theme: 'ゆとりと発信',
    description: '自然体の魅力・楽しみ・創造力を司る吉星。食・芸術・発信を通じて福と人縁を招きます。',
  },
  傷官: {
    reading: 'しょうかん',
    short: '感性・鋭さ',
    theme: '美意識と才能',
    description: '卓越したセンスと洞察力、革新的な表現力を授ける星。言葉や作品の完成度を飛躍的に高めます。',
  },
  偏財: {
    reading: 'へんざい',
    short: '人脈・流動',
    theme: '交流と商才',
    description: '人・情報・お金を大きく循環させる社交の星。フットワークと気配りで多彩な機会を掴みます。',
  },
  正財: {
    reading: 'せいざい',
    short: '堅実・誠実',
    theme: '信用と蓄積',
    description: 'コツコツと信用と財を築き上げる堅実な吉星。家庭運・管理能力・長期的な安定に恵まれます。',
  },
  偏官: {
    reading: 'へんかん',
    short: '行動・勇気',
    theme: '挑戦と決断',
    description: '瞬発力と責任感で困難を切り開く実行の星。変化の多い現場や開拓的な役割で光ります。',
  },
  正官: {
    reading: 'せいかん',
    short: '品格・規律',
    theme: '名誉と信頼',
    description: '誠実さと社会的な信頼を司る正統の吉星。秩序を守り周囲の期待に応えることで地位を高めます。',
  },
  偏印: {
    reading: 'へんいん',
    short: '知恵・独創',
    theme: '閃きと探究',
    description: '型にはまらない発想と鋭い直感を持つ知性の星。企画・占い・IT・海外など独自領域で冴え渡ります。',
  },
  印綬: {
    reading: 'いんじゅ',
    short: '学問・守護',
    theme: '教養と受容',
    description: '学びを深め周囲を温かく導く知恵の吉星。資格・研究・執筆・教育を通じて大きな後押しを得ます。',
  },
};

// 十二運（長生→養の順）
export const TWELVE_STAGES = [
  '長生',
  '沐浴',
  '冠帯',
  '建禄',
  '帝旺',
  '衰',
  '病',
  '死',
  '墓',
  '絶',
  '胎',
  '養',
] as const;
export type TwelveStage = (typeof TWELVE_STAGES)[number];

export const TWELVE_STAGE_INFO: Readonly<
  Record<TwelveStage, { reading: string; energy: number; short: string; description: string }>
> = {
  長生: { reading: 'ちょうせい', energy: 9, short: '芽吹き・成長', description: '伸びゆく春の芽吹き。素直な学習力と周囲の引き立てに恵まれる星。' },
  沐浴: { reading: 'もくよく', energy: 7, short: '自由・華やぎ', description: '自由な感性と華やかさ。枠にとらわれない発想と表現力で人を魅了する星。' },
  冠帯: { reading: 'かんたい', energy: 10, short: '向上心・勢い', description: '社会へ踏み出す凛々しい勢い。向上心と華やかな存在感を持つ星。' },
  建禄: { reading: 'けんろく', energy: 11, short: '実行・安定', description: '着実に足場を固め発展する力。現実的な実行力と安定感に優れた星。' },
  帝旺: { reading: 'ていおう', energy: 12, short: '頂点・統率', description: '頂点を極める強大なエネルギー。強い自立心と人を率いる器を宿す星。' },
  衰: { reading: 'すい', energy: 8, short: '円熟・知恵', description: '円熟した知恵と落ち着き。経験から学び穏やかに周囲を導く星。' },
  病: { reading: 'びょう', energy: 4, short: '想像力・繊細', description: '豊かな想像力と繊細な優しさ。芸術・企画・癒やしの分野で閃きが冴える星。' },
  死: { reading: 'し', energy: 2, short: '集中・洞察', description: '静かな集中と深い洞察力。物事の本質を極める職人気質の星。' },
  墓: { reading: 'ぼ', energy: 5, short: '探究・蓄積', description: '知識や財を守り育てる探究心。コツコツと深い蓄積を作る星。' },
  絶: { reading: 'ぜつ', energy: 1, short: '直感・変革', description: '枠を超えた直感と変化の力。ゼロから新しい発想を生む自由人の星。' },
  胎: { reading: 'たい', energy: 3, short: '企画・可能性', description: '無限の可能性を宿す企画力。好奇心旺盛で多角的に挑戦する星。' },
  養: { reading: 'よう', energy: 6, short: '調和・愛され', description: '周囲から愛され育まれる福徳。穏やかな調和力と引き立て運の星。' },
};

// 干支ペア（天干と地支の五行関係）の解説を生成
export function describeStemBranchRelation(stem: HeavenlyStem, branch: EarthlyBranch): string {
  const sElem = STEM_INFO[stem].element;
  const bElem = BRANCH_INFO[branch].element;
  if (sElem === bElem) {
    return `天干「${stem}（${sElem}）」と地支「${branch}（${bElem}）」が同じ五行で重なるため、「${sElem}」のテーマが真っ直ぐ強く表れやすい干支です。`;
  }
  if (generates(bElem, sElem)) {
    return `土台となる地支「${branch}（${bElem}）」が天干「${stem}（${sElem}）」を生み育てる相生関係。無理なく追い風を受けやすい調和の干支です。`;
  }
  if (generates(sElem, bElem)) {
    return `天干「${stem}（${sElem}）」の想いや力を、現実の地支「${branch}（${bElem}）」へ注ぎ出して形にしやすい、発信・表現向きの干支です。`;
  }
  if (controls(bElem, sElem)) {
    return `地支「${branch}（${bElem}）」が天干「${stem}（${sElem}）」を引き締める関係。鍛錬や変化を通じて実力と器が磨かれる干支です。`;
  }
  return `天干「${stem}（${sElem}）」が現実の地支「${branch}（${bElem}）」を整え導く関係。自らの意志と計画で状況を動かしていきやすい干支です。`;
}

// 四つの柱（年柱・月柱・日柱・時柱）の意味
export const PILLAR_MEANINGS: Readonly<
  Record<
    '年柱' | '月柱' | '日柱' | '時柱',
    { short: string; ageRange: string; description: string }
  >
> = {
  年柱: {
    short: 'ルーツ・幼年期',
    ageRange: '0〜20歳頃',
    description:
      '生まれ育った環境や家系、社会全体に対する第一印象を表します。人生前半の土台となる運気です。',
  },
  月柱: {
    short: '仕事・才能の中心',
    ageRange: '20〜40歳頃',
    description:
      '四柱推命で最も重視される柱のひとつ。社会的な役割・仕事運・適職・発揮しやすい才能の中心を示します。',
  },
  日柱: {
    short: '本質・配偶者',
    ageRange: '40〜60歳頃',
    description:
      'あなたの素の性格・魂の核（日主）と、身近なパートナー・家庭運・恋愛傾向を表します。',
  },
  時柱: {
    short: '晩年・目標',
    ageRange: '60歳以降',
    description:
      '人生の後半戦や最終的な到達点、仕事以外のプライベートな顔・目下や子どもとの縁を表します。',
  },
};

// 初心者にもわかりやすい四柱推命の基本用語集
export const SHICHU_GLOSSARY: ReadonlyArray<{ term: string; short: string; description: string }> = [
  {
    term: '命式（めいしき）',
    short: '生まれ持った運の設計図',
    description: '生年月日時を「年・月・日・時」の4つの柱（干支）に置き換えた一覧表です。その人の気質や強み、運の流れが詰まっています。',
  },
  {
    term: '天干（てんかん）',
    short: '精神・外に出る気質',
    description: '命式の上段に並ぶ甲〜癸の10種類。考え方や理想、周囲から見えやすい雰囲気を表します。',
  },
  {
    term: '地支（ちし）',
    short: '現実・環境・行動',
    description: '命式の下段に並ぶ子〜亥（十二支）の12種類。季節や環境、実際の行動パターン、現実世界の運気を表します。',
  },
  {
    term: '蔵干（ぞうかん）',
    short: '内面に秘めた本音',
    description: '地支の中に隠れている天干のこと。普段は表に出にくくても、内面の価値観や人生のここ一番で強く働く力です。',
  },
  {
    term: '日主（にっしゅ）',
    short: 'あなた自身を表す核',
    description: '日柱の上段（天干）にある漢字のこと。四柱推命ではこの日主を基準に、他のすべての星との関係（通変星・十二運）を読み解きます。',
  },
  {
    term: '通変星（つうへんせい）',
    short: '才能・性質・人との関わり方',
    description: '日主と他の天干との関係から導く10種類の星。得意な役割・行動のクセ・人間関係や仕事での強みが分かります。',
  },
  {
    term: '中心星（ちゅうしんせい）',
    short: '命式を代表するメインの星',
    description: '月柱の蔵干（本気）から導く通変星。社会的な顔や仕事で最も活きやすい主軸の才能を表します。',
  },
  {
    term: '十二運（じゅうにうん）',
    short: 'エネルギーの質と強さ',
    description: '人の一生（誕生〜成熟〜再生）になぞらえて、運気の勢いやエネルギーの使い方を12段階で表したものです。',
  },
  {
    term: '五行（ごぎょう）',
    short: '木・火・土・金・水の5要素',
    description: '自然界の気の流れを5つに分けたもの。過不足を知り、足りない気を暮らしや名前・SNS名で補うと調和が整います。',
  },
  {
    term: '空亡（くうぼう／天中殺）',
    short: '見直しと充電の時期',
    description: '干支の巡りで天の気が抜ける2つの干支。悪い時期ではなく、大きな新規挑戦より学び・整理・基盤づくりに最適な充電期間です。',
  },
  {
    term: '大運（たいうん）',
    short: '10年ごとの人生の季節',
    description: '年干の陰陽と性別から順行・逆行を決め、約10年ごとに移り変わる大きな環境運・人生テーマの流れを見ます。',
  },
  {
    term: '年運（ねんうん）',
    short: '1年ごとの運気テーマ',
    description: 'その年の干支から読み解く1年間の追い風やテーマ。大運という「季節」の中で吹く「今年の風」のようなものです。',
  },
];

// 各天干の「長生」にあたる地支インデックス（陽干は順行、陰干は逆行）
const CHANGSHENG_INDEX: Readonly<Record<HeavenlyStem, number>> = {
  甲: 11, // 亥
  乙: 6,  // 午
  丙: 2,  // 寅
  丁: 9,  // 酉
  戊: 2,  // 寅
  己: 9,  // 酉
  庚: 5,  // 巳
  辛: 0,  // 子
  壬: 8,  // 申
  癸: 3,  // 卯
};

export function getTwelveStage(dayStem: HeavenlyStem, branch: EarthlyBranch): TwelveStage {
  const start = CHANGSHENG_INDEX[dayStem];
  const branchIdx = EARTHLY_BRANCHES.indexOf(branch);
  const isYang = STEM_INFO[dayStem].polarity === '陽';
  const offset = isYang
    ? (branchIdx - start + 12) % 12
    : (start - branchIdx + 12) % 12;
  return TWELVE_STAGES[offset];
}

// 五行相生・相剋判定
export function generates(from: Element, to: Element): boolean {
  const cycle: Record<Element, Element> = {
    木: '火',
    火: '土',
    土: '金',
    金: '水',
    水: '木',
  };
  return cycle[from] === to;
}

export function controls(from: Element, to: Element): boolean {
  const cycle: Record<Element, Element> = {
    木: '土',
    土: '水',
    水: '火',
    火: '金',
    金: '木',
  };
  return cycle[from] === to;
}

export function getTenGod(dayStem: HeavenlyStem, otherStem: HeavenlyStem): TenGod {
  const day = STEM_INFO[dayStem];
  const other = STEM_INFO[otherStem];
  const samePolarity = day.polarity === other.polarity;

  if (day.element === other.element) {
    return samePolarity ? '比肩' : '劫財';
  }
  if (generates(day.element, other.element)) {
    return samePolarity ? '食神' : '傷官';
  }
  if (controls(day.element, other.element)) {
    return samePolarity ? '偏財' : '正財';
  }
  if (controls(other.element, day.element)) {
    return samePolarity ? '偏官' : '正官';
  }
  return samePolarity ? '偏印' : '印綬';
}

// 空亡（六十干支の旬から算出）
export function getEmptyBranches(stem: HeavenlyStem, branch: EarthlyBranch): [EarthlyBranch, EarthlyBranch] {
  const s = HEAVENLY_STEMS.indexOf(stem);
  const b = EARTHLY_BRANCHES.indexOf(branch);
  const xunStartBranch = (b - s + 12) % 12;
  return [
    EARTHLY_BRANCHES[(xunStartBranch + 10) % 12],
    EARTHLY_BRANCHES[(xunStartBranch + 11) % 12],
  ];
}

// 干合ペア
export const STEM_COMBINATIONS: ReadonlyArray<[HeavenlyStem, HeavenlyStem, Element]> = [
  ['甲', '己', '土'],
  ['乙', '庚', '金'],
  ['丙', '辛', '水'],
  ['丁', '壬', '木'],
  ['戊', '癸', '火'],
];

// 支合ペア
export const BRANCH_HARMONIES: ReadonlyArray<[EarthlyBranch, EarthlyBranch]> = [
  ['子', '丑'],
  ['寅', '亥'],
  ['卯', '戌'],
  ['辰', '酉'],
  ['巳', '申'],
  ['午', '未'],
];

// 三合グループ
export const BRANCH_SANHE: ReadonlyArray<[EarthlyBranch, EarthlyBranch, EarthlyBranch, Element]> = [
  ['申', '子', '辰', '水'],
  ['亥', '卯', '未', '木'],
  ['寅', '午', '戌', '火'],
  ['巳', '酉', '丑', '金'],
];

// 冲（対冲）ペア
export const BRANCH_CLASHES: ReadonlyArray<[EarthlyBranch, EarthlyBranch]> = [
  ['子', '午'],
  ['丑', '未'],
  ['寅', '申'],
  ['卯', '酉'],
  ['辰', '戌'],
  ['巳', '亥'],
];
