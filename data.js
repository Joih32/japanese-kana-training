// ============================================================
// ДАННЫЕ КАНЫ И РОМАДЗИ
// ============================================================
const KANA_DATA = {
  hiragana: [
    { row: 'a',   kana: ['あ','い','う','え','お'],   romaji: ['a','i','u','e','o'] },
    { row: 'ka',  kana: ['か','き','く','け','こ'],   romaji: ['ka','ki','ku','ke','ko'] },
    { row: 'sa',  kana: ['さ','し','す','せ','そ'],   romaji: ['sa','shi','su','se','so'] },
    { row: 'ta',  kana: ['た','ち','つ','て','と'],   romaji: ['ta','chi','tsu','te','to'] },
    { row: 'na',  kana: ['な','に','ぬ','ね','の'],   romaji: ['na','ni','nu','ne','no'] },
    { row: 'ha',  kana: ['は','ひ','ふ','へ','ほ'],   romaji: ['ha','hi','fu','he','ho'] },
    { row: 'ma',  kana: ['ま','み','む','め','も'],   romaji: ['ma','mi','mu','me','mo'] },
    { row: 'ya',  kana: ['や','','ゆ','','よ'],        romaji: ['ya','','yu','','yo'] },
    { row: 'ra',  kana: ['ら','り','る','れ','ろ'],   romaji: ['ra','ri','ru','re','ro'] },
    { row: 'wa',  kana: ['わ','','','','を'],          romaji: ['wa','','','','wo'] },
    { row: 'n',   kana: ['ん'],                        romaji: ['n'] },
    { row: 'ga',  kana: ['が','ぎ','ぐ','げ','ご'],   romaji: ['ga','gi','gu','ge','go'] },
    { row: 'za',  kana: ['ざ','じ','ず','ぜ','ぞ'],   romaji: ['za','ji','zu','ze','zo'] },
    { row: 'da',  kana: ['だ','ぢ','づ','で','ど'],   romaji: ['da','ji','zu','de','do'] },
    { row: 'ba',  kana: ['ば','び','ぶ','べ','ぼ'],   romaji: ['ba','bi','bu','be','bo'] },
    { row: 'pa',  kana: ['ぱ','ぴ','ぷ','ぺ','ぽ'],   romaji: ['pa','pi','pu','pe','po'] },
  ],
  katakana: [
    { row: 'a',   kana: ['ア','イ','ウ','エ','オ'],   romaji: ['a','i','u','e','o'] },
    { row: 'ka',  kana: ['カ','キ','ク','ケ','コ'],   romaji: ['ka','ki','ku','ke','ko'] },
    { row: 'sa',  kana: ['サ','シ','ス','セ','ソ'],   romaji: ['sa','shi','su','se','so'] },
    { row: 'ta',  kana: ['タ','チ','ツ','テ','ト'],   romaji: ['ta','chi','tsu','te','to'] },
    { row: 'na',  kana: ['ナ','ニ','ヌ','ネ','ノ'],   romaji: ['na','ni','nu','ne','no'] },
    { row: 'ha',  kana: ['ハ','ヒ','フ','ヘ','ホ'],   romaji: ['ha','hi','fu','he','ho'] },
    { row: 'ma',  kana: ['マ','ミ','ム','メ','モ'],   romaji: ['ma','mi','mu','me','mo'] },
    { row: 'ya',  kana: ['ヤ','','ユ','','ヨ'],        romaji: ['ya','','yu','','yo'] },
    { row: 'ra',  kana: ['ラ','リ','ル','レ','ロ'],   romaji: ['ra','ri','ru','re','ro'] },
    { row: 'wa',  kana: ['ワ','','','','ヲ'],          romaji: ['wa','','','','wo'] },
    { row: 'n',   kana: ['ン'],                        romaji: ['n'] },
    { row: 'ga',  kana: ['ガ','ギ','グ','ゲ','ゴ'],   romaji: ['ga','gi','gu','ge','go'] },
    { row: 'za',  kana: ['ザ','ジ','ズ','ゼ','ゾ'],   romaji: ['za','ji','zu','ze','zo'] },
    { row: 'da',  kana: ['ダ','ヂ','ヅ','デ','ド'],   romaji: ['da','ji','zu','de','do'] },
    { row: 'ba',  kana: ['バ','ビ','ブ','ベ','ボ'],   romaji: ['ba','bi','bu','be','bo'] },
    { row: 'pa',  kana: ['パ','ピ','プ','ペ','ポ'],   romaji: ['pa','pi','pu','pe','po'] },
  ]
};

const ROW_GROUPS = { 'ka': ['ga'], 'sa': ['za'], 'ta': ['da'], 'ha': ['ba', 'pa'] };

const KANA_TO_ROMAJI = {};
const COMBO_ROMAJI = {
  'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho','ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo','りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo','じゃ':'ja','じゅ':'ju','じょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo','ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo',
  'キャ':'kya','キュ':'kyu','キョ':'kyo','シャ':'sha','シュ':'shu','ショ':'sho','チャ':'cha','チュ':'chu','チョ':'cho','ニャ':'nya','ニュ':'nyu','ニョ':'nyo','ヒャ':'hya','ヒュ':'hyu','ヒョ':'hyo','ミャ':'mya','ミュ':'myu','ミョ':'myo','リャ':'rya','リュ':'ryu','リョ':'ryo','ギャ':'gya','ギュ':'gyu','ギョ':'gyo','ジャ':'ja','ジュ':'ju','ジョ':'jo','ビャ':'bya','ビュ':'byu','ビョ':'byo','ピャ':'pya','ピュ':'pyu','ピョ':'pyo',
};

(function buildMap() {
  for (const alpha of ['hiragana', 'katakana']) {
    KANA_DATA[alpha].forEach(r => r.kana.forEach((k, i) => { if (k) KANA_TO_ROMAJI[k] = r.romaji[i]; }));
  }
  Object.assign(KANA_TO_ROMAJI, { 'ゃ':'ya','ゅ':'yu','ょ':'yo','ャ':'ya','ュ':'yu','ョ':'yo','っ':'','ッ':'','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o','ァ':'a','ィ':'i','ゥ':'u','ェ':'e','ォ':'o' });
})();

const FALLBACK_WORDS = {
  hiragana: ['ねこ','いぬ','やま','かわ','うみ','そら','ほし','つき','はな','みず','かぜ','あめ','ゆき','とり','さかな','ひと','こころ','ゆめ','ともだち','せんせい','えき','くるま','いえ','まど','いす','つくえ','ほん','かさ','くつ','かばん','とけい','おかね'].map(w => ({ word: w, romaji: '' })),
  katakana: ['コーヒー','テレビ','ラジオ','カメラ','パン','バス','タクシー','ホテル','メニュー','ピザ','ケーキ','アイス','ワイン','ビール','ジュース','ノート','ペン','ゲーム','スポーツ','テニス','スーパー','コーラ','メーカー','サービス'].map(w => ({ word: w, romaji: '' }))
};