// ============================================================
// ТЕМА
// ============================================================
function toggleTheme() {
  document.body.classList.toggle('dark');
  document.getElementById('themeToggle').textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
  updateMatrixColors();
}

let matrixCtx, matrixCanvas, matrixColumns = [], matrixFontSize = 20;
const matrixChars = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789'.split('');
let matrixColors = { text: '', fade: '', glow: null };

function updateMatrixColors() {
  if (document.body.classList.contains('dark')) {
    matrixColors = { text: 'rgba(0, 255, 65, 0.8)', fade: 'rgba(0, 0, 0, 0.2)', glow: '0 0 8px #00ff41' };
  } else {
    matrixColors = { text: 'rgba(0, 0, 0, 0.45)', fade: 'rgba(255, 255, 255, 0.08)', glow: null };
  }
}

// ============================================================
// МАТРИЦА
// ============================================================
(function matrixEffect() {
  matrixCanvas = document.getElementById('matrixCanvas');
  matrixCtx = matrixCanvas.getContext('2d');
  function resize() {
    matrixCanvas.width = window.innerWidth; matrixCanvas.height = window.innerHeight;
    const cols = Math.floor(matrixCanvas.width / matrixFontSize);
    matrixColumns = Array(cols).fill(0).map(() => ({
      y: Math.random() * matrixCanvas.height / matrixFontSize, speed: 0.3 + Math.random() * 0.5, char: matrixChars[Math.floor(Math.random() * matrixChars.length)],
    }));
  }
  resize(); window.addEventListener('resize', resize);
  (function draw() {
    matrixCtx.fillStyle = matrixColors.fade; matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixCtx.font = matrixFontSize + 'px "Segoe UI", sans-serif';
    matrixColumns.forEach((col, i) => {
      const x = i * matrixFontSize, y = col.y * matrixFontSize;
      if (Math.random() < 0.012) col.char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      matrixCtx.shadowBlur = matrixColors.glow ? 8 : 0;
      if (matrixColors.glow) matrixCtx.shadowColor = '#00ff41';
      matrixCtx.fillStyle = matrixColors.text; matrixCtx.fillText(col.char, x, y);
      col.y += col.speed * 0.15;
      if (y > matrixCanvas.height + matrixFontSize * 2) { col.y = -Math.random() * 20; col.speed = 0.3 + Math.random() * 0.5; col.char = matrixChars[Math.floor(Math.random() * matrixChars.length)]; }
    });
    matrixCtx.shadowBlur = 0; requestAnimationFrame(draw);
  })();
})();
updateMatrixColors();

// ============================================================
// ЗАГОЛОВОК
// ============================================================
let titleDatabase = [], currentTitleWord = { jp: '日本語', ru: 'Японский язык', trainer: 'トレーナー' }, titleJa = true;

function cleanTranslation(str) {
  if (!str) return '—';
  let clean = str.replace(/^\([^)]*\)\s*/g, '').trim();
  clean = clean.split(':')[0].trim(); 
  return clean || '—';
}

function initTitleDatabase() {
  try {
    if (window.KANA_WORDS && Array.isArray(window.KANA_WORDS)) {
      titleDatabase = window.KANA_WORDS.filter(i => i.reading && i.glossary_ru && i.glossary_ru.length > 0 && i.reading.length <= 5);
    }
    if (titleDatabase.length === 0) throw new Error();
    loadRandomWordForTitle();
  } catch (e) {
    titleDatabase = [{ reading: 'ねこ', glossary_ru: ['Кошка'] }, { reading: 'いぬ', glossary_ru: ['Собака'] }, { reading: 'そら', glossary_ru: ['Небо'] }];
    loadRandomWordForTitle();
  } finally {
    const loader = document.getElementById('loader');
    if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.style.display = 'none', 500); }
  }
}

function loadRandomWordForTitle() {
  const btn = document.getElementById('refreshTitleBtn');
  btn.style.opacity = '0.1';
  if (!titleDatabase.length) return;
  const entry = titleDatabase[Math.floor(Math.random() * titleDatabase.length)];
  let ru = cleanTranslation(entry.glossary_ru[0]);
  currentTitleWord = { jp: entry.reading, ru: ru.charAt(0).toUpperCase() + ru.slice(1), trainer: 'トレーナー' };
  updateTitle();
  btn.style.opacity = '0.25';
}

function updateTitle() {
  document.getElementById('title').textContent = titleJa ? `${currentTitleWord.jp} ・ ${currentTitleWord.trainer}` : `${currentTitleWord.ru} Тренажёр`;
}
document.getElementById('title').addEventListener('click', () => { titleJa = !titleJa; updateTitle(); });
initTitleDatabase();

// ============================================================
// КОНВЕРТАЦИЯ И ВАЛИДАЦИЯ
// ============================================================
function kanaToRomaji(kana) {
  let res = '', i = 0;
  while (i < kana.length) {
    const ch = kana[i], next = kana[i + 1];
    if (ch === 'ー') { if (res && 'aiueo'.includes(res.slice(-1))) res += ':'; i++; continue; }
    if (COMBO_ROMAJI[ch + (next || '')]) {
      if (res.endsWith('っ') || res.endsWith('ッ')) { res = res.slice(0, -1); if ('kstpch'.includes(COMBO_ROMAJI[ch + next][0])) res += COMBO_ROMAJI[ch + next][0]; }
      res += COMBO_ROMAJI[ch + next]; i += 2; continue;
    }
    if (ch === 'っ' || ch === 'ッ') { if (next && KANA_TO_ROMAJI[next] && 'kstpch'.includes(KANA_TO_ROMAJI[next][0])) res += KANA_TO_ROMAJI[next][0]; i++; continue; }
    const r = KANA_TO_ROMAJI[ch];
    if (r !== undefined) {
      if (r === 'o' && res.endsWith('o') && !res.endsWith('o:')) res = res.slice(0, -1) + 'o:';
      else if (r === 'u' && res.endsWith('u') && !res.endsWith('u:')) res = res.slice(0, -1) + 'u:';
      else if (r === 'i' && res.endsWith('i') && !res.endsWith('i:')) res = res.slice(0, -1) + 'i:';
      else if (r === 'a' && res.endsWith('a') && !res.endsWith('a:')) res = res.slice(0, -1) + 'a:';
      else if (r === 'e' && res.endsWith('e') && !res.endsWith('e:')) res = res.slice(0, -1) + 'e:';
      else res += r;
    } else res += ch;
    i++;
  }
  return res;
}

function normalizeAnswer(s) {
  let t = s.toLowerCase().trim().replace(/\s+/g, '').replace(/-/g, ':');
  return t.replace(/oo/g, 'o:').replace(/uu/g, 'u:').replace(/ii/g, 'i:').replace(/aa/g, 'a:').replace(/ee/g, 'e:')
          .replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu').replace(/hu/g, 'fu')
          .replace(/zi/g, 'ji').replace(/sya/g, 'sha').replace(/syu/g, 'shu').replace(/syo/g, 'sho')
          .replace(/tya/g, 'cha').replace(/tyu/g, 'chu').replace(/tyo/g, 'cho').replace(/dzu/g, 'zu').replace(/dji/g, 'ji');
}

// ============================================================
// СОСТОЯНИЕ
// ============================================================
const state = { alphabet: 'hiragana', mode: 'syllables', selectedRows: new Set(), questions: [], currentQ: null, currentQIdx: 0, errors: 0, correct: 0, maxErrors: 3, questionCount: 10, answered: false, gameActive: false, wordsCache: { hiragana: null, katakana: null }, wordsLoading: false };

// ============================================================
// НАСТРОЙКИ
// ============================================================
function renderRows() {
  const grid = document.getElementById('rowsGrid'), rows = KANA_DATA[state.alphabet];
  grid.innerHTML = rows.map((row, idx) => {
    const firstKana = row.kana.filter(k => k)[0], romajiLabel = row.romaji.filter(r => r).join(' / ');
    return `<div class="row-toggle ${state.selectedRows.has(idx) ? 'selected' : ''}" onclick="toggleRow(${idx})"><span class="kana">${firstKana}</span><span class="romaji">${romajiLabel}</span></div>`;
  }).join('');
}

function toggleRow(idx) {
  if (state.selectedRows.has(idx)) state.selectedRows.delete(idx); else state.selectedRows.add(idx);
  renderRows(); updateLoadStatus(); if(document.activeElement) document.activeElement.blur();
}

function clearAllRows() { state.selectedRows.clear(); renderRows(); updateLoadStatus(); }

function selectAllRows(select) {
  const rows = KANA_DATA[state.alphabet];
  state.selectedRows.clear();
  if (select) {
    rows.forEach((row, idx) => {
      state.selectedRows.add(idx);
      if (ROW_GROUPS[row.row]) ROW_GROUPS[row.row].forEach(g => { const i = rows.findIndex(r => r.row === g); if (i !== -1) state.selectedRows.add(i); });
    });
  }
  renderRows(); updateLoadStatus(); if(document.activeElement) document.activeElement.blur();
}

function switchAlphabet(a) { 
  if (state.alphabet === a) return; 
  state.alphabet = a; 
  document.getElementById('tabHira').classList.toggle('btn-active', a === 'hiragana'); 
  document.getElementById('tabKata').classList.toggle('btn-active', a === 'katakana'); 
  clearAllRows(); if(document.activeElement) document.activeElement.blur(); 
}

function switchMode(m) { 
  state.mode = m; 
  document.getElementById('modeSyllables').classList.toggle('btn-active', m === 'syllables'); 
  document.getElementById('modeWords').classList.toggle('btn-active', m === 'words'); 
  updateLoadStatus(); 
  if (m === 'words') loadWordsIfNeeded(); 
  if(document.activeElement) document.activeElement.blur(); 
}

function updateLoadStatus() {
  const el = document.getElementById('loadStatus');
  if (state.mode !== 'words') { el.textContent = ''; return; }
  if (state.wordsLoading) { el.textContent = 'Загрузка слов…'; return; }
  
  const allowed = getSelectedAllowedSet();
  let count = 0;
  if (window.KANA_WORDS) window.KANA_WORDS.forEach(e => { if (e.reading && isKanaOnly(e.reading) && wordUsesAllowed(e.reading, allowed)) count++; });
  el.textContent = count === 0 ? 'Нет слов под выбранные строки' : `Доступно слов: ${count}`;
}

function getSelectedAllowedSet() {
  const rows = KANA_DATA[state.alphabet], allowed = new Set();
  rows.forEach((r, i) => { if (state.selectedRows.has(i)) r.kana.forEach(k => { if (k) allowed.add(k); }); });
  return allowed;
}

function wordUsesAllowed(word, allowedSet) {
  const rows = KANA_DATA[state.alphabet], yaSel = state.selectedRows.has(rows.findIndex(r => r.row === 'ya'));
  return [...word].every(ch => allowedSet.has(ch) || ['っ','ッ','ー'].includes(ch) || (['ゃ','ゅ','ょ','ャ','ュ','ョ'].includes(ch) && yaSel));
}

function wordUsesSelectedRows(word) { return wordUsesAllowed(word, getSelectedAllowedSet()); }
function isKanaOnly(s) { return /^[\u3040-\u309F\u30A0-\u30FF\u30FCー]+$/.test(s); }

// ============================================================
// ГЕНЕРАЦИЯ СЛОВ
// ============================================================
function buildSyllablePool() {
  const rows = KANA_DATA[state.alphabet], nIdx = rows.findIndex(r => r.row === 'n'), nSel = state.selectedRows.has(nIdx), nKana = state.alphabet === 'hiragana' ? 'ん' : 'ン', pool = [];
  rows.forEach((row, idx) => {
    if (!state.selectedRows.has(idx)) return;
    row.kana.forEach((k, i) => { if (k && !(k === nKana && !nSel)) pool.push({ display: k, answer: row.romaji[i] }); });
  });
  return pool;
}

function generateWordsFromSyllables(alphabet, count = 25) {
  const rows = KANA_DATA[alphabet], nIdx = rows.findIndex(r => r.row === 'n'), nSel = state.selectedRows.has(nIdx), nKana = alphabet === 'hiragana' ? 'ん' : 'ン', pool = buildSyllablePool().map(s => s.display);
  if (pool.length < 2) return [];
  const vowels = new Set(alphabet === 'hiragana' ? ['あ','い','う','え','お'] : ['ア','イ','ウ','エ','オ']), consonants = pool.filter(k => !vowels.has(k) && k !== nKana), words = new Set();
  let attempts = 0;
  while (words.size < count && attempts < count * 30) {
    attempts++;
    const len = 2 + Math.floor(Math.random() * 2);
    let w = '';
    for (let i = 0; i < len; i++) w += (i === 0 && consonants.length ? consonants : pool)[Math.floor(Math.random() * (i === 0 && consonants.length ? consonants.length : pool.length))];
    if (Math.random() < 0.2 && w.length) { if (alphabet === 'katakana') w += 'ー'; else { const h = { 'あ':'あ', 'い':'い', 'う':'う', 'え':'え', 'お':'お' }; if (h[w.slice(-1)]) w += h[w.slice(-1)]; } }
    if (nSel && Math.random() < 0.15) w += nKana;
    if (w.length >= 2) words.add(w);
  }
  return [...words].map(w => ({ word: w, romaji: kanaToRomaji(w) }));
}

// ============================================================
// ЗАГРУЗКА СЛОВ
// ============================================================
async function loadWordsIfNeeded() {
  if (state.mode !== 'words' || state.wordsCache[state.alphabet] || state.wordsLoading) return;
  state.wordsLoading = true; updateLoadStatus();
  try {
    if (!titleDatabase.length) { await new Promise(r => setTimeout(r, 1000)); if (!titleDatabase.length) throw new Error(); }
    const collected = new Map(), allowed = getSelectedAllowedSet();
    for (const e of window.KANA_WORDS || []) {
      if (e.reading && isKanaOnly(e.reading) && e.reading.length >= 2 && e.reading.length <= 10 && wordUsesAllowed(e.reading, allowed)) {
        if (!collected.has(e.reading)) {
          collected.set(e.reading, { romaji: kanaToRomaji(e.reading), translation: cleanTranslation(e.glossary_ru[0]) });
        }
      }
    }
    let words = [...collected.entries()].map(([word, data]) => ({ word, romaji: data.romaji, translation: data.translation }));
    if (words.length < 3) {
      const generated = generateWordsFromSyllables(state.alphabet, 25);
      words = [...words, ...generated.map(w => ({ ...w, translation: '—' }))];
    }
    state.wordsCache[state.alphabet] = words;
  } catch (e) {
    let words = (FALLBACK_WORDS[state.alphabet] || []).filter(w => wordUsesSelectedRows(w.word, state.alphabet)).map(w => ({ word: w.word, romaji: kanaToRomaji(w.word), translation: '—' }));
    if (words.length < 3) {
      const generated = generateWordsFromSyllables(state.alphabet, 25);
      words = [...words, ...generated.map(w => ({ ...w, translation: '—' }))];
    }
    state.wordsCache[state.alphabet] = words;
  }
  state.wordsLoading = false; updateLoadStatus();
}

// ============================================================
// ИГРА
// ============================================================
function startGame() { document.getElementById('startScreen').style.display = 'none'; document.getElementById('gameScreen').style.display = 'block'; clearAllRows(); }

function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

async function beginPlay() {
  const err = document.getElementById('setupError'); err.textContent = '';
  state.questionCount = Math.max(1, parseInt(document.getElementById('questionCount').value) || 10);
  state.maxErrors = Math.max(0, parseInt(document.getElementById('maxErrors').value) || 0);
  if (!state.selectedRows.size) { err.textContent = 'Выберите хотя бы одну строку.'; return; }

  let pool;
  if (state.mode === 'syllables') {
    pool = buildSyllablePool().map(s => ({ display: s.display, answer: s.answer, translation: s.answer }));
  } else {
    if (!state.wordsCache[state.alphabet]) await loadWordsIfNeeded();
    let words = (state.wordsCache[state.alphabet] || []).filter(w => wordUsesSelectedRows(w.word, state.alphabet));
    if (words.length < 3) words = [...words, ...generateWordsFromSyllables(state.alphabet, 25).map(w => ({ ...w, translation: '—' }))];
    if (!words.length) { err.textContent = 'Не удалось получить слова.'; return; }
    pool = words.map(w => ({ display: w.word, answer: w.romaji, translation: w.translation }));
  }

  const qs = []; const shuffled = shuffle(pool);
  for (let i = 0; i < state.questionCount; i++) qs.push(shuffled[i % shuffled.length]);
  state.questions = shuffle(qs); state.currentQIdx = 0; state.errors = 0; state.correct = 0; state.answered = false; state.gameActive = true;

  document.getElementById('setupScreen').style.display = 'none';
  document.getElementById('playArea').style.display = 'block';
  document.getElementById('resultScreen').classList.add('hidden');
  showQuestion();
}

function wrapKana(word) {
  let html = '', i = 0;
  while (i < word.length) {
    const ch = word[i], next = word[i + 1];
    if (COMBO_ROMAJI[ch + (next || '')]) { html += `<span class="kana-char">${ch + next}</span>`; i += 2; continue; }
    html += `<span class="kana-char">${ch}</span>`;
    i++;
  }
  return html;
}

function showQuestion() {
  if (state.currentQIdx >= state.questions.length || state.errors >= state.maxErrors) return endGame(state.errors < state.maxErrors);
  state.answered = false;
  
  state.currentQ = state.questions[state.currentQIdx];
  const prompt = document.getElementById('promptDisplay');
  prompt.innerHTML = wrapKana(state.currentQ.display);
  prompt.classList.toggle('word-prompt', state.mode === 'words');
  
  const input = document.getElementById('answerInput'); input.value = ''; input.className = ''; input.disabled = false;
  if (window.innerWidth > 800) input.focus();
  document.getElementById('feedback').textContent = ''; updateStats();
}

function updateStats() {
  document.getElementById('statQ').textContent = `${state.currentQIdx + 1}/${state.questions.length}`;
  document.getElementById('statErr').textContent = `${state.errors}/${state.maxErrors}`;
  document.getElementById('progressFill').style.width = (state.currentQIdx / state.questions.length) * 100 + '%';
}

function nextQuestion() {
  state.currentQIdx++;
  showQuestion();
}

function checkAnswer() {
  if (!state.gameActive || state.answered) return;
  const input = document.getElementById('answerInput'), val = input.value.trim();
  if (!val) return;
  
  const q = state.currentQ, ok = normalizeAnswer(val) === normalizeAnswer(q.answer);
  state.answered = true; const fb = document.getElementById('feedback');

  if (ok) {
    state.correct++; input.classList.add('correct'); fb.style.color = document.body.classList.contains('dark') ? '#00ff41' : '#43a047'; fb.textContent = 'Верно!';
    setTimeout(nextQuestion, 550);
  } else {
    state.errors++; input.classList.add('wrong'); fb.style.color = document.body.classList.contains('dark') ? '#ff3333' : '#e53935'; fb.textContent = `Неверно. Правильно: ${q.answer}`; updateStats();
    if (state.errors >= state.maxErrors) setTimeout(() => endGame(false), 1000);
    else setTimeout(nextQuestion, 1400);
  }
}

function endGame(completed) {
  state.gameActive = false; document.getElementById('playArea').style.display = 'none'; document.getElementById('resultScreen').classList.remove('hidden');
  const acc = state.currentQIdx > 0 ? Math.round((state.correct / state.currentQIdx) * 100) : 0;
  document.getElementById('resultTitle').textContent = completed ? 'Игра завершена!' : 'Игра окончена';
  document.getElementById('resCorrect').textContent = state.correct; document.getElementById('resErrors').textContent = state.errors; document.getElementById('resAccuracy').textContent = acc + '%';
}

function abortGame() { if (confirm('Прервать игру?')) { state.gameActive = false; backToSetup(); } }

function exitToMenu() {
  state.gameActive = false; document.getElementById('playArea').style.display = 'none'; document.getElementById('resultScreen').classList.add('hidden'); document.getElementById('setupScreen').style.display = 'block'; document.getElementById('gameScreen').style.display = 'none'; document.getElementById('startScreen').style.display = 'flex'; document.getElementById('setupError').textContent = '';
}

// НОВАЯ ФУНКЦИЯ: Возврат именно в настройки (на экран выбора строк)
function backToSetup() {
  state.gameActive = false;
  document.getElementById('playArea').style.display = 'none';
  document.getElementById('resultScreen').classList.add('hidden');
  
  document.getElementById('setupScreen').style.display = 'block';
  document.getElementById('gameScreen').style.display = 'block';
  document.getElementById('startScreen').style.display = 'none';
  
  document.getElementById('setupError').textContent = '';
}

// ============================================================
// ГОРЯЧИЕ КЛАВИШИ
// ============================================================
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') {
    if (e.target.id === 'answerInput' && e.key === 'Enter') { e.preventDefault(); checkAnswer(); }
    return;
  }

  if (e.key === ' ' || e.key === 'Enter') e.preventDefault();

  const startScreen = document.getElementById('startScreen');
  const setupScreen = document.getElementById('setupScreen');
  const playArea = document.getElementById('playArea');
  const resultScreen = document.getElementById('resultScreen');

  if (startScreen.style.display !== 'none' && startScreen.style.display !== '') {
    if (e.key === ' ' || e.key === 'Enter') startGame();
    return;
  }

  if (setupScreen.style.display === 'block') {
    if (e.key === ' ' || e.key === 'Enter') beginPlay();
    else if (e.key === 'Escape') exitToMenu();
    return;
  }

  if (!resultScreen.classList.contains('hidden')) {
    if (e.key === ' ' || e.key === 'Enter') beginPlay();
    else if (e.key === 'Escape') backToSetup(); // ИЗМЕНЕНО: Теперь Esc ведет в настройки
    return;
  }

  if (playArea.style.display === 'block') {
    if (e.key === 'Escape') abortGame();
  }
});

// ============================================================
// TOOLTIP
// ============================================================
let isShiftPressed = false;
document.addEventListener('keydown', e => { if (e.key === 'Shift') isShiftPressed = true; });
document.addEventListener('keyup', e => { if (e.key === 'Shift') isShiftPressed = false; });

const tooltip = document.getElementById('tooltip');
document.addEventListener('mouseover', (e) => {
  if (e.target.classList.contains('kana-char') && state.currentQ) {
    let textToShow = isShiftPressed ? '—' : state.currentQ.translation;
    
    if (isShiftPressed) {
      const charText = e.target.textContent;
      textToShow = COMBO_ROMAJI[charText] || KANA_TO_ROMAJI[charText] || charText;
      if (charText === 'っ' || charText === 'ッ') textToShow = 'пауза';
    }
    
    if (textToShow) {
      tooltip.textContent = textToShow;
      tooltip.style.opacity = '1';
      const r = e.target.getBoundingClientRect();
      tooltip.style.left = (r.left + r.width / 2) + 'px';
      tooltip.style.top = r.top + 'px';
    }
  }
});

document.addEventListener('mouseout', (e) => {
  if (e.target.classList.contains('kana-char')) tooltip.style.opacity = '0';
});

document.addEventListener('keydown', e => {
  if (e.key === 'Shift') {
    const hovered = document.querySelector('.kana-char:hover');
    if (hovered && state.currentQ) {
      const charText = hovered.textContent;
      let romaji = COMBO_ROMAJI[charText] || KANA_TO_ROMAJI[charText] || charText;
      if (charText === 'っ' || charText === 'ッ') romaji = 'пауза';
      tooltip.textContent = romaji; tooltip.style.opacity = '1';
    }
  }
});
document.addEventListener('keyup', e => {
  if (e.key === 'Shift') {
    const hovered = document.querySelector('.kana-char:hover');
    if (hovered && state.currentQ) {
      tooltip.textContent = state.currentQ.translation; tooltip.style.opacity = '1';
    }
  }
});

// ============================================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================================
renderRows();

window.addEventListener('load', () => {
  if (document.activeElement) document.activeElement.blur();
});