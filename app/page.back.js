const DATA_INIT = {
  user: {
    name: "Учрал",
    avatar: "🐉",
    rank: "Улсын начин",
    rankIcon: "🦁",
    xp: 1240,
    nextRankXp: 2000,
    nextRank: "Улсын Аварга",
    streak: 14,
    position: 23,
    badges: []
  },
  modules: []
};

export function runApp() {
// ══════════════════════════════════════════
//   LOAD DATA
// ══════════════════════════════════════════
let DATA = null;

async function loadData() {
  try {
    const [userRes, modulesRes] = await Promise.all([
      fetch('/api/user', { cache: 'no-store' }),
      fetch('/api/modules', { cache: 'no-store' })
    ]);

    if (!userRes.ok || !modulesRes.ok) {
      throw new Error('API data татаж чадсангүй');
    }

    const user = await userRes.json();
    const modules = await modulesRes.json();

    if (user?.error || modules?.error) {
      throw new Error(user?.error || modules?.error);
    }

    DATA = {
      user: user || DATA_INIT.user,
      modules: Array.isArray(modules) ? modules : []
    };
  } catch (error) {
    console.error('API алдаа:', error);
    DATA = DATA_INIT;
  }

  init();
}

// ══════════════════════════════════════════
//   STATE
// ══════════════════════════════════════════
let curScreen = 'home';
let prevScreen = 'lessons';
let curModule = null;
let curLesson = null;
let quizState = { moduleId: null, qIndex: 0, score: 0, answered: false, sel: null };

// ══════════════════════════════════════════
//   INIT
// ══════════════════════════════════════════
function init() {
  const u = (DATA && DATA.user) || DATA_INIT.user;
  const pct = Math.round((u.xp / u.nextRankXp) * 100);

  document.getElementById('heroName').textContent = u.name;
  document.getElementById('heroRank').textContent = `${u.rankIcon} ${u.rank} · ${u.position}-р байр`;
  document.getElementById('heroNextRank').textContent = `${u.rank} → ${u.nextRank}`;
  document.getElementById('heroXpPct').textContent = `${pct}%`;
  document.getElementById('heroBar').style.width = pct + '%';

  document.getElementById('statStreak').textContent = u.streak;
  document.getElementById('statXp').textContent = u.xp.toLocaleString();
  document.getElementById('statRank').textContent = '#' + u.position;
  document.getElementById('streakNum').textContent = u.streak;
  document.getElementById('xpNum').textContent = u.xp.toLocaleString();
  document.getElementById('streakLabel').textContent = u.streak + ' өдөр';
  document.getElementById('sbName').textContent = u.name;
  document.getElementById('sbRank').textContent = `${u.rankIcon} ${u.rank} · #${u.position}`;
  document.getElementById('sbAv').textContent = u.avatar;

  // Module grid home
  const grid = document.getElementById('homeModGrid');
  if (grid) grid.innerHTML = '';
  const colors = ['mc1','mc2','mc3','mc4','mc5'];
  DATA.modules.forEach((m, i) => {
    const card = document.createElement('div');
    card.className = `card mod-card ${colors[i] || 'mc1'}`;
    card.onclick = () => openModule(m.id);
    card.innerHTML = `
      <span class="mod-icon">${m.icon}</span>
      <div class="mod-name">${m.title}</div>
      <div class="mod-track"><div class="mod-fill" style="width:${m.progress}%"></div></div>
      <div class="mod-pct">${m.progress}% · ${m.done}/${m.total}</div>
    `;
    grid.appendChild(card);
  });

  buildModuleTabs();
  buildQuizCats();

  if (DATA.modules.length > 0) {
    selectModule(DATA.modules[0].id);
  }
}

// ══════════════════════════════════════════
//   NAVIGATION
// ══════════════════════════════════════════
function goNav(id) {
  prevScreen = curScreen;
  curScreen = id;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  document.querySelectorAll('.sb-item').forEach(b => b.classList.remove('active'));
  const el = document.getElementById('sb-' + id);
  if (el) el.classList.add('active');

  const titles = { home: 'Нүүр хуудас', lessons: 'Хичээлийн Зам', quiz: 'Шалгалт', detail: 'Хичээл' };
  document.getElementById('tbPage').textContent = titles[id] || id;
  window.scrollTo(0, 0);
}

function openModule(id) {
  selectModule(id);
  goNav('lessons');
}

// ══════════════════════════════════════════
//   LESSONS
// ══════════════════════════════════════════
function buildModuleTabs() {
  const wrap = document.getElementById('moduleTabs');
  if (wrap) wrap.innerHTML = '';
  DATA.modules.forEach(m => {
    const tab = document.createElement('div');
    tab.className = 'mtab';
    tab.id = 'mtab-' + m.id;
    tab.innerHTML = `${m.icon} ${m.title}`;
    tab.onclick = () => selectModule(m.id);
    wrap.appendChild(tab);
  });
}

function selectModule(id) {
  curModule = id;
  const mod = DATA.modules.find(m => m.id === id);
  if (!mod) return;

  document.querySelectorAll('.mtab').forEach(t => t.classList.remove('active'));
  const tab = document.getElementById('mtab-' + id);
  if (tab) tab.classList.add('active');

  const list = document.getElementById('lessonList');
  list.innerHTML = '';
  const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
  if (lessons.length === 0) {
    list.innerHTML = '<div class="card empty">Энэ модульд хичээл байхгүй байна.</div>';
    clearPanel();
    return;
  }
  lessons.forEach((lesson) => {
    const row = document.createElement('div');
    row.className = `card lesson-row ${lesson.status}`;
    const starsHtml = lesson.stars > 0
      ? '★'.repeat(lesson.stars) + '☆'.repeat(3 - lesson.stars)
      : '—';
    const checkHtml = lesson.status === 'done'
      ? '<div class="lesson-check">✓</div>' : '';
    const lockHtml = lesson.status === 'locked' ? '🔒' : lesson.icon;

    row.innerHTML = `
      <div class="lesson-num ${lesson.status}">${lockHtml}${checkHtml}</div>
      <div class="lesson-info">
        <div class="lesson-title">${lesson.title}</div>
        <div class="lesson-meta">⏱ ${lesson.minutes} мин · ${lesson.level} шат</div>
        <div class="lesson-stars">${starsHtml}</div>
      </div>
      <div class="lesson-xp">+${lesson.xp} XP</div>
    `;
    row.onclick = () => {
      if (lesson.status === 'locked') {
        toast('🔒 Өмнөх хичээлийг дүүргэнэ үү', 'err');
        return;
      }
      selectLesson(lesson, mod);
    };
    list.appendChild(row);
  });

  clearPanel();
}

function selectLesson(lesson, mod) {
  curLesson = lesson;
  const modColors = { buh: '#5C1010', mori: '#0A1828', mal: '#0F2410', idee: '#2A1A05', bichig: '#1A0A2A' };
  document.getElementById('panelBg').style.background = `linear-gradient(135deg, ${modColors[mod.id] || '#2A1A0A'}, #1A0E05)`;
  document.getElementById('panelBg').textContent = lesson.icon;
  document.getElementById('panelCat').textContent = `${mod.icon} ${mod.title} · ${lesson.level} шат`;
  document.getElementById('panelTitle').textContent = lesson.title;
  document.getElementById('panelDesc').textContent = lesson.body.substring(0, 150) + '…';
  document.getElementById('panelChips').innerHTML = `
    <span class="chip chip-gold">⏱ ${lesson.minutes} мин</span>
    <span class="chip chip-blood">+${lesson.xp} XP</span>
    <span class="chip chip-sky">${lesson.level}</span>
  `;
  const btn = document.getElementById('panelBtn');
  btn.style.display = 'flex';
  btn.onclick = () => openDetail(lesson, mod);
}

function clearPanel() {
  document.getElementById('panelBg').textContent = '📜';
  document.getElementById('panelCat').textContent = 'Хичээл сонгоно уу';
  document.getElementById('panelTitle').textContent = '—';
  document.getElementById('panelDesc').textContent = 'Зүүн талаас хичээл дарж дэлгэрэнгүй мэдээлэл харна уу.';
  document.getElementById('panelChips').innerHTML = '';
  document.getElementById('panelBtn').style.display = 'none';
}

// ══════════════════════════════════════════
//   LESSON DETAIL
// ══════════════════════════════════════════
function openDetail(lesson, mod) {
  if (!lesson) {
    lesson = curLesson;
    const mod2 = DATA.modules.find(m => m.lessons.some(l => l.id === lesson?.id));
    mod = mod2;
  }
  if (!lesson) return;

  curLesson = lesson;
  const modColors = { buh: '#5C1010', mori: '#0A1828', mal: '#0F2410', idee: '#2A1A05', bichig: '#1A0A2A' };
  const bgColor = modColors[mod?.id] || '#2A1A0A';

  const factsHtml = (lesson.facts || []).map(f => `
    <div class="fact-item">
      <div class="fi-icon">${f.icon}</div>
      <div class="fi-label">${f.label}</div>
      <div class="fi-value">${f.value}</div>
    </div>
  `).join('');

  const stepsHtml = (lesson.steps || []).map((s, i) => `
    <div class="step-item">
      <div class="step-num">${i + 1}</div>
      <div class="step-text">${s}</div>
    </div>
  `).join('');

  const modTitle = mod ? `${mod.icon} ${mod.title}` : '';
  const modId = mod ? mod.id : '';
  const backTarget = prevScreen === 'detail' ? 'lessons' : prevScreen;

  document.getElementById('detailBody').innerHTML = `
    <div style="max-width:820px;margin:0 auto">
      <div class="back-btn" onclick="goNav('${backTarget}')">← Буцах</div>

      <div class="detail-hero">
        <div class="detail-hero-bg" style="background:linear-gradient(135deg,${bgColor},#1A0E05);font-size:80px">${lesson.icon}</div>
        <div class="detail-hero-overlay"></div>
        <div class="detail-hero-info">
          <div class="dhi-cat">${modTitle} · ${lesson.level} шат</div>
          <div class="dhi-title">${lesson.title}</div>
        </div>
      </div>

      <div class="chip-row">
        <span class="chip chip-gold">⏱ ${lesson.minutes} мин</span>
        <span class="chip chip-sky">📚 ${lesson.level} шат</span>
        <span class="chip chip-blood">+${lesson.xp} XP</span>
      </div>

      <div class="d-section">
        <div class="d-sec-title">Танилцуулга</div>
        <div class="d-body">${lesson.body}</div>
      </div>

      ${factsHtml ? `
      <div class="d-section">
        <div class="d-sec-title">Гол Баримтууд</div>
        <div class="fact-grid">${factsHtml}</div>
      </div>` : ''}

      ${stepsHtml ? `
      <div class="d-section">
        <div class="d-sec-title">Алхамаар Суралцах</div>
        <div class="steps">${stepsHtml}</div>
      </div>` : ''}

      ${lesson.tip ? `
      <div class="info-tip">
        <span class="it-icon">💡</span>
        <div class="it-text"><strong>Мэдсэн үү?</strong> ${lesson.tip}</div>
      </div>` : ''}

      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button class="btn-primary" onclick="startQuizFromLesson('${modId}')">⚔️ Шалгалт Өгөх</button>
        <button class="btn-secondary" onclick="goNav('lessons')">← Жагсаалт руу буцах</button>
      </div>
    </div>
  `;

  prevScreen = curScreen;
  goNav('detail');
}

// ══════════════════════════════════════════
//   QUIZ
// ══════════════════════════════════════════
function buildQuizCats() {
  const wrap = document.getElementById('quizCats');
  if (wrap) wrap.innerHTML = '';
  DATA.modules.forEach((m, i) => {
    const locked = i > 3;
    const card = document.createElement('div');
    card.className = `card qcat-card${locked ? ' locked' : ''}`;
    card.id = 'qcat-' + m.id;
    const quizCount = m.quiz ? m.quiz.length : 0;
    card.innerHTML = `
      <span class="qcat-icon">${m.icon}</span>
      <div>
        <div class="qcat-name">${m.title}</div>
        <div class="qcat-count">${quizCount} асуулт</div>
      </div>
      ${locked ? '<span class="qcat-lock">🔒</span>' : ''}
    `;
    card.onclick = () => {
      if (locked) { toast('🔒 Энэ ангилал түгжигдсэн', 'err'); return; }
      startQuiz(m.id);
    };
    wrap.appendChild(card);
  });
}

function startQuizFromLesson(modId) {
  startQuiz(modId);
  goNav('quiz');
}

function startQuiz(modId) {
  quizState = { moduleId: modId, qIndex: 0, score: 0, answered: false, sel: null };
  document.querySelectorAll('.qcat-card').forEach(c => c.classList.remove('qactive'));
  const el = document.getElementById('qcat-' + modId);
  if (el) el.classList.add('qactive');
  renderQuestion();
  goNav('quiz');
}

function renderQuestion() {
  const mod = DATA.modules.find(m => m.id === quizState.moduleId);
  if (!mod) { renderQuizPick(); return; }
  const qs = mod.quiz;
  if (!qs || qs.length === 0) { renderQuizPick(); return; }

  if (quizState.qIndex >= qs.length) {
    renderResult(mod);
    return;
  }

  const q = qs[quizState.qIndex];
  const pct = Math.round((quizState.qIndex / qs.length) * 100);
  const keys = ['А', 'Б', 'В', 'Г'];

  const optsHtml = q.opts.map((o, i) => `
    <div class="q-opt" id="opt-${i}" onclick="pickOpt(${i},${i === q.ans})">
      <div class="opt-key">${keys[i]}</div>
      <div class="opt-text">${o}</div>
    </div>
  `).join('');

  document.getElementById('quizMain').innerHTML = `
    <div class="card quiz-progress">
      <span class="qp-icon">${mod.icon}</span>
      <div class="qp-body">
        <div class="qp-label">${mod.title} · Асуулт ${quizState.qIndex + 1} / ${qs.length}</div>
        <div class="qp-track"><div class="qp-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="qp-score" id="qScore">+${quizState.score} XP</div>
    </div>

    <div class="card q-card">
      <div class="q-num">Асуулт ${quizState.qIndex + 1} / ${qs.length}</div>
      <div class="q-text">${q.q}</div>
      <div class="q-opts">${optsHtml}</div>
      <div class="explanation-box" id="expBox">${q.exp}</div>
      <button class="btn-check" id="checkBtn" onclick="checkQuiz()">Хариулт Шалгах ✦</button>
    </div>
  `;
  quizState.answered = false;
  quizState.sel = null;
}

function renderQuizPick() {
  document.getElementById('quizMain').innerHTML = `
    <div class="card" style="padding:32px;text-align:center">
      <div style="font-size:48px;margin-bottom:16px">⚔️</div>
      <div class="page-title-mn" style="font-size:20px;margin-bottom:8px">Ангилал сонгоно уу</div>
      <div class="page-subtitle">Баруун талаас хичээлийн ангилал сонгоно уу</div>
    </div>
  `;
}

function pickOpt(i, correct) {
  if (quizState.answered) return;
  document.querySelectorAll('.q-opt').forEach(o => o.classList.remove('sel'));
  document.getElementById('opt-' + i).classList.add('sel');
  quizState.sel = { i, correct };
}

function checkQuiz() {
  if (!quizState.sel) { toast('Хариулт сонгоно уу!', 'err'); return; }
  if (quizState.answered) {
    quizState.qIndex++;
    quizState.sel = null;
    renderQuestion();
    return;
  }

  quizState.answered = true;
  const { i, correct } = quizState.sel;
  const mod = DATA.modules.find(m => m.id === quizState.moduleId);
  const q = mod.quiz[quizState.qIndex];

  if (correct) {
    document.getElementById('opt-' + i).classList.replace('sel', 'correct');
    document.getElementById('opt-' + i).querySelector('.opt-key').textContent = '✓';
    quizState.score += 20;
    document.getElementById('qScore').textContent = `+${quizState.score} XP`;
    toast('🎉 Зөв хариулт! +20 XP', 'ok');
  } else {
    document.getElementById('opt-' + i).classList.replace('sel', 'wrong');
    document.getElementById('opt-' + i).querySelector('.opt-key').textContent = '✗';
    document.getElementById('opt-' + q.ans).classList.add('correct');
    document.getElementById('opt-' + q.ans).querySelector('.opt-key').textContent = '✓';
    const keyNames = ['А', 'Б', 'В', 'Г'];
    toast(`❌ Буруу. Зөв: ${keyNames[q.ans]}`, 'err');
  }

  document.getElementById('expBox').classList.add('show');
  const btn = document.getElementById('checkBtn');
  btn.textContent = quizState.qIndex + 1 < mod.quiz.length ? 'Дараагийн асуулт →' : 'Дүн харах ✦';
}

function renderResult(mod) {
  const total = mod.quiz.length;
  const maxScore = total * 20;
  const pct = Math.round((quizState.score / maxScore) * 100);
  const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '🦁' : pct >= 40 ? '⚔️' : '📚';
  const msg = pct >= 80 ? 'Гайхалтай! Та мэргэн болон тэнцлээ!' : pct >= 60 ? 'Сайн! Цааш ахих хэрэгтэй.' : 'Буцаж давтаж уншаарай.';

  document.getElementById('quizMain').innerHTML = `
    <div class="card" style="text-align:center;padding:40px 28px">
      <div style="font-size:72px;margin-bottom:16px">${emoji}</div>
      <div class="page-title-mn" style="font-size:22px;margin-bottom:8px">Шалгалт Дууслаа</div>
      <div class="page-subtitle" style="margin-bottom:20px">${msg}</div>
      <div style="font-family:'Cinzel',serif;font-size:48px;font-weight:900;color:var(--gold);margin-bottom:6px">${quizState.score} XP</div>
      <div style="font-size:13px;color:var(--stone2);margin-bottom:28px">${total} асуултаас ${Math.round(quizState.score/20)} зөв · ${pct}%</div>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        <button class="btn-primary" onclick="startQuiz('${mod.id}')">🔄 Дахин оролдох</button>
        <button class="btn-secondary" onclick="goNav('lessons')">📖 Хичээл үзэх</button>
      </div>
    </div>
  `;
}

// ══════════════════════════════════════════
//   TOAST
// ══════════════════════════════════════════
let toastTimer = null;
function toast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = type ? `show ${type}` : 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = '', 2600);
}

// ══════════════════════════════════════════
//   DATA HELPERS
// ══════════════════════════════════════════
function getAllLessons() {
  if (!DATA) return [];
  return DATA.modules.flatMap(m =>
    m.lessons.map(l => ({ ...l, moduleId: m.id, moduleTitle: m.title, moduleIcon: m.icon }))
  );
}

function getAllQuizzes() {
  if (!DATA) return [];
  return DATA.modules.flatMap(m =>
    (m.quiz || []).map(q => ({ ...q, moduleId: m.id, moduleTitle: m.title, moduleIcon: m.icon }))
  );
}

// ══════════════════════════════════════════
//   START
// ══════════════════════════════════════════
// Expose functions early so sidebar/button clicks work immediately.
window.goNav = goNav;
window.openModule = openModule;
window.openDetail = openDetail;
window.startQuizFromLesson = startQuizFromLesson;
window.startQuiz = startQuiz;
window.pickOpt = pickOpt;
window.checkQuiz = checkQuiz;

loadData();
}