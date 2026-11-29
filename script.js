// ============================================================
// ТЕМА (Светлая / Тёмная)
// ============================================================
function toggleTheme() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
  updateMatrixColors();
}

let matrixCtx = null;
let matrixCanvas = null;
let matrixColumns = [];
let matrixFontSize = 20;
const matrixChars = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789'.split('');
let matrixColors = {
  text: 'rgba(0, 0, 0, 0.45)', fade: 'rgba(255, 255, 255, 0.08)', glow: null
};

function updateMatrixColors() {
  if (document.body.classList.contains('dark')) {
    matrixColors.text = 'rgba(0, 255, 65, 0.8)';
    matrixColors.fade = 'rgba(0, 0, 0, 0.2)';
    matrixColors.glow = '0 0 8px #00ff41';
  } else {
    matrixColors.text = 'rgba(0, 0, 0, 0.45)';
    matrixColors.fade = 'rgba(255, 255, 255, 0.08)';
    matrixColors.glow = null;
  }
}

// ============================================================
// ЭФФЕКТ МАТРИЦЫ
// ============================================================
(function matrixEffect() {
  matrixCanvas = document.getElementById('matrixCanvas');
  matrixCtx = matrixCanvas.getContext('2d');

  function resize() {
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
    const cols = Math.floor(matrixCanvas.width / matrixFontSize);
    matrixColumns = new Array(cols).fill(0).map(() => ({
      y: Math.random() * matrixCanvas.height / matrixFontSize,
      speed: 0.3 + Math.random() * 0.5,
      char: matrixChars[Math.floor(Math.random() * matrixChars.length)],
    }));
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    matrixCtx.fillStyle = matrixColors.fade;
    matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixCtx.font = matrixFontSize + 'px "Segoe UI", "Hiragino Sans", "Yu Gothic", sans-serif';
    
    for (let i = 0; i < matrixColumns.length; i++) {
      const col = matrixColumns[i];
      const x = i * matrixFontSize;
      const y = col.y * matrixFontSize;
      if (Math.random() < 0.012) {
        col.char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      }
      if (matrixColors.glow) {
        matrixCtx.shadowColor = '#00ff41'; matrixCtx.shadowBlur = 8;
      } else { matrixCtx.shadowBlur = 0; }
      matrixCtx.fillStyle = matrixColors.text;
      matrixCtx.fillText(col.char, x, y);
      
      col.y += col.speed * 0.15;
      if (y > matrixCanvas.height + matrixFontSize * 2) {
        col.y = -Math.random() * 20;
        col.speed = 0.3 + Math.random() * 0.5;
        col.char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      }
    }
    matrixCtx.shadowBlur = 0;
    requestAnimationFrame(draw);
  }
  draw();
})();

updateMatrixColors();

// ============================================================
// ЗАГРУЗКА СЛОВ ДЛЯ ЗАГОЛОВКА
// ============================================================
let titleDatabase = [];
let currentTitleWord = { jp: '日本語', ru: 'Японский язык', trainer: 'トレーナー' };
let titleJa = true;

function initTitleDatabase() {
  try {
    if (window.KANA_WORDS && Array.isArray(window.KANA_WORDS)) {
      titleDatabase = window.KANA_WORDS.filter(item => 
        item.reading && item.glossary_ru && item.glossary_ru.length > 0 && item.reading.length <= 5
      );
    }
    if (titleDatabase.length > 0) {
      loadRandomWordForTitle();
    } else {
      throw new Error("Данные не найдены");
    }
  } catch (e) {
    console.warn('Не удалось прочитать словарь. Используем фолбэк.', e);
    titleDatabase = [
      { reading: 'ねこ', glossary_ru: ['Кошка'] },
      { reading: 'いぬ', glossary_ru: ['Собака'] },
      { reading: 'そら', glossary_ru: ['Небо'] }
    ];
    loadRandomWordForTitle();
  } finally {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => { loader.style.display = 'none'; }, 500);
    }
  }
}

function loadRandomWordForTitle() {
  const btn = document.getElementById('refreshTitleBtn');
  btn.style.opacity = '0.1';

  if (titleDatabase.length === 0) return;

  const randomEntry = titleDatabase[Math.floor(Math.random() * titleDatabase.length)];
  const jpText = randomEntry.reading;
  
  let ruText = randomEntry.glossary_ru[0] || 'Слово';
  ruText = ruText.replace(/\([^)]*\)/g, '').trim(); 
  ruText = ruText.split(';')[0].split(',')[0].trim();
  ruText = ruText.charAt(0).toUpperCase() + ruText.slice(1);

  currentTitleWord = { jp: jpText, ru: ruText, trainer: 'トレーナー' };
  
  updateTitle();
  btn.style.opacity = '0.25';
}

function updateTitle() {
  const titleEl = document.getElementById('title');
  if (titleJa) {
    titleEl.textContent = `${currentTitleWord.jp} ・ ${currentTitleWord.trainer}`;
  } else {
    titleEl.textContent = `${currentTitleWord.ru} Тренажёр`;
  }
}

document.getElementById('title').addEventListener('click', function () {
  titleJa = !titleJa;
  updateTitle();
});

initTitleDatabase();

// ============================================================
// ДАННЫЕ КАНЫ (С НИГОРИ)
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

// Связь базовых строк с их нигори/паннигори
const ROW_GROUPS = {
  'ka': ['ga'],
  'sa': ['za'],
  'ta': ['da'],
  'ha': ['ba', 'pa']
};

const FALLBACK_WORDS = {
  hiragana: [
    { word: 'ねこ', romaji: 'neko' }, { word: 'いぬ', romaji: 'inu' },
    { word: 'やま', romaji: 'yama' }, { word: 'かわ', romaji: 'kawa' },
    { word: 'うみ', romaji: 'umi' }, { word: 'そら', romaji: 'sora' },
    { word: 'ほし', romaji: 'hoshi' }, { word: 'つき', romaji: 'tsuki' },
    { word: 'はな', romaji: 'hana' }, { word: 'みず', romaji: 'mizu' },
    { word: 'かぜ', romaji: 'kaze' }, { word: 'あめ', romaji: 'ame' },
    { word: 'ゆき', romaji: 'yuki' }, { word: 'とり', romaji: 'tori' },
    { word: 'さかな', romaji: 'sakana' }, { word: 'ひと', romaji: 'hito' },
    { word: 'こころ', romaji: 'kokoro' }, { word: 'ゆめ', romaji: 'yume' },
    { word: 'ともだち', romaji: 'tomodachi' }, { word: 'せんせい', romaji: 'sensei' },
    { word: 'えき', romaji: 'eki' }, { word: 'くるま', romaji: 'kuruma' },
    { word: 'いえ', romaji: 'ie' }, { word: 'まど', romaji: 'mado' },
    { word: 'いす', romaji: 'isu' }, { word: 'つくえ', romaji: 'tsukue' },
    { word: 'ほん', romaji: 'hon' }, { word: 'かさ', romaji: 'kasa' },
    { word: 'くつ', romaji: 'kutsu' }, { word: 'かばん', romaji: 'kaban' },
    { word: 'とけい', romaji: 'tokei' }, { word: 'おかね', romaji: 'okane' },
    { word: 'おおきい', romaji: 'o:kii' }, { word: 'とおい', romaji: 'to:i' },
    { word: 'こおり', romaji: 'ko:ri' }, { word: 'きいろい', romaji: 'ki:roi' }
  ],
  katakana: [
    { word: 'コーヒー', romaji: 'ko:hi:' }, { word: 'テレビ', romaji: 'terebi' },
    { word: 'ラジオ', romaji: 'rajio' }, { word: 'カメラ', romaji: 'kamera' },
    { word: 'パン', romaji: 'pan' }, { word: 'バス', romaji: 'basu' },
    { word: 'タクシー', romaji: 'takushi:' }, { word: 'ホテル', romaji: 'hoteru' },
    { word: 'メニュー', romaji: 'menyu:' }, { word: 'ピザ', romaji: 'piza' },
    { word: 'ケーキ', romaji: 'ke:ki' }, { word: 'アイス', romaji: 'aisu' },
    { word: 'ワイン', romaji: 'wain' }, { word: 'ビール', romaji: 'bi:ru' },
    { word: 'ジュース', romaji: 'ju:su' }, { word: 'ノート', romaji: 'no:to' },
    { word: 'ペン', romaji: 'pen' }, { word: 'ゲーム', romaji: 'ge:mu' },
    { word: 'スポーツ', romaji: 'supo:tsu' }, { word: 'テニス', romaji: 'tenisu' },
    { word: 'スーパー', romaji: 'su:pa:' }, { word: 'コーラ', romaji: 'ko:ra' },
    { word: 'メーカー', romaji: 'me:ka:' }, { word: 'サービス', romaji: 'sa:bisu' }
  ]
};

// ============================================================
// КОНВЕРТАЦИЯ КАНЫ В РОМАДЗИ
// ============================================================
const KANA_TO_ROMAJI = {};
const COMBO_ROMAJI = {
  'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho',
  'ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo',
  'ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo',
  'りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo',
  'じゃ':'ja','じゅ':'ju','じょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo',
  'ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo',
  'キャ':'kya','キュ':'kyu','キョ':'kyo','シャ':'sha','シュ':'shu','ショ':'sho',
  'チャ':'cha','チュ':'chu','チョ':'cho','ニャ':'nya','ニュ':'nyu','ニョ':'nyo',
  'ヒャ':'hya','ヒュ':'hyu','ヒョ':'hyo','ミャ':'mya','ミュ':'myu','ミョ':'myo',
  'リャ':'rya','リュ':'ryu','リョ':'ryo','ギャ':'gya','ギュ':'gyu','ギョ':'gyo',
  'ジャ':'ja','ジュ':'ju','ジョ':'jo','ビャ':'bya','ビュ':'byu','ビョ':'byo',
  'ピャ':'pya','ピュ':'pyu','ピョ':'pyo',
};
(function buildRomajiMap() {
  for (const alphabet of ['hiragana', 'katakana']) {
    for (const row of KANA_DATA[alphabet]) {
      for (let i = 0; i < row.kana.length; i++) {
        if (row.kana[i]) KANA_TO_ROMAJI[row.kana[i]] = row.romaji[i];
      }
    }
  }
  Object.assign(KANA_TO_ROMAJI, {
    'ゃ':'ya','ゅ':'yu','ょ':'yo','ャ':'ya','ュ':'yu','ョ':'yo',
    'っ':'','ッ':'','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o',
    'ァ':'a','ィ':'i','ゥ':'u','ェ':'e','ォ':'o'
  });
})();

function kanaToRomaji(kana) {
  let result = '';
  let i = 0;
  while (i < kana.length) {
    const ch = kana[i];
    const next = kana[i + 1];
    
    if (ch === 'ー') {
      if (result.length > 0 && 'aiueo'.includes(result[result.length - 1])) result += ':';
      i++;
      continue;
    }

    const combo = ch + (next || '');
    const comboRomaji = COMBO_ROMAJI[combo];
    if (comboRomaji) {
      if (result.endsWith('っ') || result.endsWith('ッ')) {
        result = result.slice(0, -1);
        const first = comboRomaji[0];
        if ('kstpch'.includes(first)) result += first;
      }
      result += comboRomaji;
      i += 2;
      continue;
    }

    if (ch === 'っ' || ch === 'ッ') {
      if (next && KANA_TO_ROMAJI[next]) {
        const r = KANA_TO_ROMAJI[next];
        if ('kstpch'.includes(r[0])) result += r[0];
      }
      i++;
      continue;
    }

    const r = KANA_TO_ROMAJI[ch];
    if (r !== undefined) {
      if (r === 'o' && result.endsWith('o') && !result.endsWith('o:')) result = result.slice(0, -1) + 'o:';
      else if (r === 'u' && result.endsWith('u') && !result.endsWith('u:')) result = result.slice(0, -1) + 'u:';
      else if (r === 'i' && result.endsWith('i') && !result.endsWith('i:')) result = result.slice(0, -1) + 'i:';
      else if (r === 'a' && result.endsWith('a') && !result.endsWith('a:')) result = result.slice(0, -1) + 'a:';
      else if (r === 'e' && result.endsWith('e') && !result.endsWith('e:')) result = result.slice(0, -1) + 'e:';
      else result += r;
    } else {
      result += ch;
    }
    i++;
  }
  return result;
}

// ============================================================
// ВАЛИДАЦИЯ ОТВЕТА
// ============================================================
function normalizeAnswer(s) {
  let t = s.toLowerCase().trim();
  t = t.replace(/\s+/g, '');
  t = t.replace(/-/g, ':');
  t = t.replace(/oo/g, 'o:').replace(/uu/g, 'u:').replace(/ii/g, 'i:').replace(/aa/g, 'a:').replace(/ee/g, 'e:');
  
  t = t.replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu').replace(/hu/g, 'fu')
       .replace(/zi/g, 'ji').replace(/sya/g, 'sha').replace(/syu/g, 'shu').replace(/syo/g, 'sho')
       .replace(/tya/g, 'cha').replace(/tyu/g, 'chu').replace(/tyo/g, 'cho')
       .replace(/dzu/g, 'zu').replace(/dji/g, 'ji');

  return t;
}

// ============================================================
// СОСТОЯНИЕ
// ============================================================
const state = {
  alphabet: 'hiragana',
  mode: 'syllables',
  selectedRows: new Set(),
  questions: [],
  currentQ: 0,
  errors: 0,
  correct: 0,
  maxErrors: 3,
  questionCount: 10,
  timeLimit: 0,
  timeLeft: 0,
  timerId: null,
  answered: false,
  gameActive: false,
  wordsCache: { hiragana: null, katakana: null },
  wordsLoading: false,
};

// ============================================================
// НАСТРОЙКИ И ЛОГИКА ГРУПП
// ============================================================
function renderRows() {
  const grid = document.getElementById('rowsGrid');
  const rows = KANA_DATA[state.alphabet];
  grid.innerHTML = '';
  rows.forEach((row, idx) => {
    const firstKana = row.kana.filter(k => k)[0];
    const romajiLabel = row.romaji.filter(r => r).join(' / ');
    const div = document.createElement('div');
    div.className = 'row-toggle' + (state.selectedRows.has(idx) ? ' selected' : '');
    div.innerHTML = `<span class="kana">${firstKana}</span><span class="romaji">${romajiLabel}</span>`;
    div.onclick = () => {
      if (state.selectedRows.has(idx)) state.selectedRows.delete(idx);
      else state.selectedRows.add(idx);
      renderRows();
    };
    grid.appendChild(div);
  });
}

function clearAllRows() {
  state.selectedRows.clear();
  renderRows();
}

// Функция выбора всех строк (с авто-выбором групп)
function selectAllRows(select) {
  const rows = KANA_DATA[state.alphabet];
  state.selectedRows.clear();
  if (select) {
    rows.forEach((row, idx) => {
      state.selectedRows.add(idx);
      // Если выбрали базовую, выбираем и группу
      if (ROW_GROUPS[row.row]) {
        ROW_GROUPS[row.row].forEach(groupName => {
          const groupIdx = rows.findIndex(r => r.row === groupName);
          if (groupIdx !== -1) state.selectedRows.add(groupIdx);
        });
      }
    });
  }
  renderRows();
}

function switchAlphabet(alphabet) {
  if (state.alphabet === alphabet) return;
  state.alphabet = alphabet;
  document.getElementById('tabHira').classList.toggle('btn-active', alphabet === 'hiragana');
  document.getElementById('tabKata').classList.toggle('btn-active', alphabet === 'katakana');
  clearAllRows();
  updateLoadStatus();
}

function switchMode(mode) {
  state.mode = mode;
  document.getElementById('modeSyllables').classList.toggle('btn-active', mode === 'syllables');
  document.getElementById('modeWords').classList.toggle('btn-active', mode === 'words');
  updateLoadStatus();
  if (mode === 'words') loadWordsIfNeeded();
}

function updateLoadStatus() {
  const el = document.getElementById('loadStatus');
  if (state.mode !== 'words') { el.textContent = ''; return; }
  if (state.wordsLoading) { el.textContent = 'Загрузка слов из словаря…'; return; }
  
  // Считаем, сколько слов подходит под выбранные строки (для инфо)
  let count = 0;
  if (window.KANA_WORDS) {
    for (const entry of window.KANA_WORDS) {
      if (entry.reading && isKanaOnly(entry.reading) && wordUsesSelectedRows(entry.reading, state.alphabet)) {
        count++;
      }
    }
  }
  
  if (count === 0) {
    el.textContent = 'Нет слов под выбранные строки (будут сгенерированы)';
  } else {
    el.textContent = `Доступно слов: ${count}`;
  }
}

// ============================================================
// ФИЛЬТР СЛОВ
// ============================================================
function wordUsesSelectedRows(word, alphabet) {
  const rows = KANA_DATA[alphabet];
  const allowed = new Set();
  rows.forEach((row, idx) => {
    if (state.selectedRows.has(idx)) {
      row.kana.forEach(k => { if (k) allowed.add(k); });
    }
  });
  const alwaysAllowed = new Set(['っ', 'ッ', 'ー']);
  const yaRowIndex = rows.findIndex(r => r.row === 'ya');
  const yaSelected = yaRowIndex >= 0 && state.selectedRows.has(yaRowIndex);
  const smallYa = new Set(['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ']);
  for (const ch of word) {
    if (allowed.has(ch)) continue;
    if (alwaysAllowed.has(ch)) continue;
    if (smallYa.has(ch) && yaSelected) continue;
    return false;
  }
  return true;
}

// ============================================================
// ГЕНЕРАЦИЯ СЛОВ
// ============================================================
function buildSyllablePool() {
  const rows = KANA_DATA[state.alphabet];
  const nRowIndex = rows.findIndex(r => r.row === 'n');
  const nSelected = nRowIndex >= 0 && state.selectedRows.has(nRowIndex);
  const nKana = state.alphabet === 'hiragana' ? 'ん' : 'ン';
  const pool = [];
  rows.forEach((row, idx) => {
    if (!state.selectedRows.has(idx)) return;
    row.kana.forEach((k, i) => {
      if (k) {
        if (k === nKana && !nSelected) return;
        pool.push({ display: k, answer: row.romaji[i] });
      }
    });
  });
  return pool;
}

function generateWordsFromSyllables(alphabet, count = 25) {
  const rows = KANA_DATA[alphabet];
  const nRowIndex = rows.findIndex(r => r.row === 'n');
  const nSelected = nRowIndex >= 0 && state.selectedRows.has(nRowIndex);
  const nKana = alphabet === 'hiragana' ? 'ん' : 'ン';
  const pool = buildSyllablePool().map(s => s.display);
  if (pool.length < 2) return [];

  const vowels = new Set(alphabet === 'hiragana'
    ? ['あ','い','う','え','お'] : ['ア','イ','ウ','エ','オ']);
  const nKanaSet = new Set([nKana]);
  const consonants = pool.filter(k => !vowels.has(k) && !nKanaSet.has(k));
  const all = pool;

  const words = new Set();
  let attempts = 0;
  while (words.size < count && attempts < count * 30) {
    attempts++;
    const len = 2 + Math.floor(Math.random() * 2);
    let w = '';
    for (let i = 0; i < len; i++) {
      const src = (i === 0 && consonants.length > 0) ? consonants : all;
      w += src[Math.floor(Math.random() * src.length)];
    }
    if (Math.random() < 0.2 && w.length > 0) {
      if (alphabet === 'katakana') {
        w += 'ー';
      } else {
        const last = w[w.length - 1];
        const hiraVowels = { 'あ':'あ', 'い':'い', 'う':'う', 'え':'え', 'お':'お' };
        if (hiraVowels[last]) w += hiraVowels[last];
      }
    }
    if (nSelected && Math.random() < 0.15) w += nKana;
    if (w.length >= 2) words.add(w);
  }
  return [...words].map(w => ({ word: w, romaji: kanaToRomaji(w) }));
}

// ============================================================
// ЗАГРУЗКА СЛОВ ДЛЯ ИГРЫ (БЕРЕТ ТОЛЬКО КАНУ ИЗ KANA_WORDS)
// ============================================================
async function loadWordsIfNeeded() {
  if (state.mode !== 'words') return;
  const alphabet = state.alphabet;
  if (state.wordsCache[alphabet] || state.wordsLoading) return;

  state.wordsLoading = true;
  updateLoadStatus();

  try {
    if (titleDatabase.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (titleDatabase.length === 0) throw new Error('База не загружена');
    }

    const collected = new Map();
    
    for (const entry of window.KANA_WORDS || []) {
      const reading = entry.reading; 
      if (!reading || !isKanaOnly(reading)) continue;
      if (reading.length < 2 || reading.length > 10) continue;
      if (!wordUsesSelectedRows(reading, alphabet)) continue;
      
      const romaji = kanaToRomaji(reading);
      if (!romaji) continue;
      
      if (!collected.has(reading)) collected.set(reading, romaji);
    }

    let words = [...collected.entries()].map(([word, romaji]) => ({ word, romaji }));

    if (words.length < 3) {
      words = [...words, ...generateWordsFromSyllables(alphabet, 25)];
    }

    state.wordsCache[alphabet] = words;
    
  } catch (e) {
    console.warn('Ошибка загрузки слов для игры:', e);
    let words = (FALLBACK_WORDS[alphabet] || [])
      .filter(w => wordUsesSelectedRows(w.word, alphabet));
    if (words.length < 3) {
      words = [...words, ...generateWordsFromSyllables(alphabet, 25)];
    }
    state.wordsCache[alphabet] = words;
  }

  state.wordsLoading = false;
  updateLoadStatus();
}

function isKanaOnly(str) {
  return /^[\u3040-\u309F\u30A0-\u30FF\u30FCー]+$/.test(str);
}

// ============================================================
// ИГРОВАЯ ЛОГИКА
// ============================================================
function startGame() {
  document.getElementById('startScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'block';
  clearAllRows();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function updateTimerDisplay() {
  const m = Math.floor(state.timeLeft / 60);
  const s = state.timeLeft % 60;
  document.getElementById('statTime').textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
}

async function beginPlay() {
  const setupErr = document.getElementById('setupError');
  setupErr.textContent = '';

  state.questionCount = Math.max(1, parseInt(document.getElementById('questionCount').value) || 10);
  state.maxErrors = Math.max(0, parseInt(document.getElementById('maxErrors').value) || 0);
  state.timeLimit = Math.max(0, parseInt(document.getElementById('timeLimit').value) || 0);

  if (state.selectedRows.size === 0) {
    setupErr.textContent = 'Выберите хотя бы одну строку слева.';
    return;
  }

  let pool;
  if (state.mode === 'syllables') {
    pool = buildSyllablePool();
    if (pool.length === 0) {
      setupErr.textContent = 'В выбранных строках нет слогов.';
      return;
    }
  } else {
    if (!state.wordsCache[state.alphabet]) {
      await loadWordsIfNeeded();
    }
    let words = state.wordsCache[state.alphabet] || [];
    words = words.filter(w => wordUsesSelectedRows(w.word, state.alphabet));
    if (words.length < 3) {
      words = [...words, ...generateWordsFromSyllables(state.alphabet, 25)];
    }
    if (words.length === 0) {
      setupErr.textContent = 'Не удалось получить слова под выбранные строки. Расширьте выбор или используйте режим «Слоги».';
      return;
    }
    pool = words.map(w => ({ display: w.word, answer: w.romaji }));
  }

  const questions = [];
  const shuffled = shuffle(pool);
  for (let i = 0; i < state.questionCount; i++) {
    questions.push(shuffled[i % shuffled.length]);
  }
  state.questions = shuffle(questions);
  state.currentQ = 0;
  state.errors = 0;
  state.correct = 0;
  state.answered = false;
  state.gameActive = true;

  document.getElementById('setupScreen').style.display = 'none';
  document.getElementById('playArea').style.display = 'block';
  document.getElementById('resultScreen').classList.add('hidden');

  // Таймер
  if (state.timeLimit > 0) {
    document.getElementById('timerWrapper').style.display = 'block';
    state.timeLeft = state.timeLimit;
    updateTimerDisplay();
    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      state.timeLeft--;
      updateTimerDisplay();
      if (state.timeLeft <= 0) {
        clearInterval(state.timerId);
        endGame(false, true);
      }
    }, 1000);
  } else {
    document.getElementById('timerWrapper').style.display = 'none';
  }

  showQuestion();
}

function wrapKanaWithTooltip(word) {
  let html = '';
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    const next = word[i + 1];
    
    const combo = ch + (next || '');
    if (COMBO_ROMAJI[combo]) {
      html += `<span class="kana-char" data-romaji="${COMBO_ROMAJI[combo]}">${combo}</span>`;
      i += 2;
      continue;
    }
    
    if (KANA_TO_ROMAJI[ch] !== undefined) {
      let romaji = KANA_TO_ROMAJI[ch];
      if (ch === 'っ' || ch === 'ッ') romaji = 'пауза';
      html += `<span class="kana-char" data-romaji="${romaji}">${ch}</span>`;
    } else {
      html += `<span class="kana-char">${ch}</span>`;
    }
    i++;
  }
  return html;
}

function showQuestion() {
  if (state.currentQ >= state.questions.length) { endGame(true); return; }
  if (state.errors > state.maxErrors) { endGame(false); return; }

  state.answered = false;
  const q = state.questions[state.currentQ];
  const prompt = document.getElementById('promptDisplay');
  prompt.innerHTML = wrapKanaWithTooltip(q.display);
  prompt.classList.toggle('word-prompt', state.mode === 'words');

  const input = document.getElementById('answerInput');
  input.value = '';
  input.className = '';
  input.disabled = false;
  
  if (window.innerWidth > 800) {
    input.focus();
  }
  
  document.getElementById('feedback').textContent = '';

  updateStats();
}

function updateStats() {
  document.getElementById('statQ').textContent = `${state.currentQ + 1}/${state.questions.length}`;
  document.getElementById('statErr').textContent = `${state.errors}/${state.maxErrors}`;
  const total = state.questions.length;
  const pct = total > 0 ? ((state.currentQ) / total) * 100 : 0;
  document.getElementById('progressFill').style.width = pct + '%';
}

function checkAnswer() {
  if (!state.gameActive || state.answered) return;
  const input = document.getElementById('answerInput');
  const val = input.value.trim();
  if (!val) return;

  const q = state.questions[state.currentQ];
  const ok = normalizeAnswer(val) === normalizeAnswer(q.answer);

  state.answered = true;
  const feedback = document.getElementById('feedback');

  if (ok) {
    state.correct++;
    input.classList.add('correct');
    feedback.style.color = '#43a047';
    if (document.body.classList.contains('dark')) feedback.style.color = '#00ff41';
    feedback.textContent = 'Верно!';
    setTimeout(() => {
      state.currentQ++;
      showQuestion();
    }, 550);
  } else {
    state.errors++;
    input.classList.add('wrong');
    feedback.style.color = '#e53935';
    if (document.body.classList.contains('dark')) feedback.style.color = '#ff3333';
    feedback.textContent = `Неверно. Правильно: ${q.answer}`;
    updateStats();
    if (state.errors > state.maxErrors) {
      setTimeout(() => endGame(false), 1000);
    } else {
      setTimeout(() => {
        state.currentQ++;
        showQuestion();
      }, 1400);
    }
  }
}

document.getElementById('answerInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    checkAnswer();
  }
});

function endGame(completed, isTimeUp = false) {
  state.gameActive = false;
  clearInterval(state.timerId);
  document.getElementById('playArea').style.display = 'none';
  const rs = document.getElementById('resultScreen');
  rs.classList.remove('hidden');

  const total = state.currentQ;
  const accuracy = total > 0 ? Math.round((state.correct / total) * 100) : 0;

  if (isTimeUp) {
    document.getElementById('resultTitle').textContent = 'Время вышло!';
  } else {
    document.getElementById('resultTitle').textContent = completed ? 'Игра завершена!' : 'Игра окончена';
  }
  document.getElementById('resCorrect').textContent = state.correct;
  document.getElementById('resErrors').textContent = state.errors;
  document.getElementById('resAccuracy').textContent = accuracy + '%';
}

function abortGame() {
  if (confirm('Вы уверены, что хотите прервать игру?')) {
    state.gameActive = false;
    clearInterval(state.timerId);
    exitToMenu();
  }
}

function exitToMenu() {
  state.gameActive = false;
  clearInterval(state.timerId);
  document.getElementById('playArea').style.display = 'none';
  document.getElementById('resultScreen').classList.add('hidden');
  document.getElementById('setupScreen').style.display = 'block';
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('startScreen').style.display = 'flex';
  document.getElementById('setupError').textContent = '';
}

// ============================================================
// ЛОГИКА ВСПЛЫВАЮЩЕЙ ПОДСКАЗКИ (TOOLTIP)
// ============================================================
const tooltip = document.getElementById('tooltip');

document.addEventListener('mouseover', (e) => {
  if (e.target.classList.contains('kana-char') && e.target.dataset.romaji) {
    tooltip.textContent = e.target.dataset.romaji;
    tooltip.style.opacity = '1';
    
    const rect = e.target.getBoundingClientRect();
    tooltip.style.left = (rect.left + rect.width / 2) + 'px';
    tooltip.style.top = rect.top + 'px';
  }
});

document.addEventListener('mouseout', (e) => {
  if (e.target.classList.contains('kana-char')) {
    tooltip.style.opacity = '0';
  }
});

// Инициализация
renderRows();