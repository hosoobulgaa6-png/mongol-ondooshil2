export const APP_HTML = `
<div id="app">

<!-- ══════════ SIDEBAR ══════════ -->
<nav class="sidebar" id="sidebar">
  <div class="sb-header">
    <div class="sb-emblem">📜</div>
    <span class="sb-title-mn">Монгол өв соёл</span>
    <div class="sb-title-big">Монгол<br>Ондоошил</div>
  </div>

  <div class="sidebar-nav">
    <div class="sb-section">Үндсэн цэс</div>
    <div class="sb-item active" id="sb-home"    onclick="goNav('home')">    <span class="sb-icon">🏠</span> Нүүр хуудас</div>
    <div class="sb-item"        id="sb-lessons" onclick="goNav('lessons')"> <span class="sb-icon">📖</span> Хичээлүүд</div>
    <div class="sb-item"        id="sb-quiz"    onclick="goNav('quiz')">    <span class="sb-icon">⚔️</span> Шалгалт</div>
  </div>

  <div class="sb-footer">
    <div class="sb-user" onclick="goNav('home')">
      <div class="sb-av" id="sbAv">🐉</div>
      <div>
        <div class="sb-user-name" id="sbName">Б.Хосоо</div>
        <div class="sb-user-rank" id="sbRank">🦁 Начин цол · #23</div>
      </div>
    </div>
  </div>
</nav>

<!-- ══════════ MAIN ══════════ -->
<div class="main">

  <!-- TOP BAR -->
  <div class="topbar">
    <div class="tb-breadcrumb" id="breadcrumb">
      <span>Монгол Ондоошил</span>
      <span class="sep">✦</span>
      <span id="tbPage">Нүүр хуудас</span>
    </div>
    <div class="tb-right">
      <div class="tb-streak"><span>🔥</span><span class="num" id="streakNum">14</span><span class="lbl">өдөр</span></div>
      <div class="tb-xp"><span>⚡</span><span class="num" id="xpNum">1,240</span><span class="lbl">XP</span></div>
    </div>
  </div>

  <!-- ══ HOME ══ -->
  <div class="screen active" id="screen-home">
    <div class="page-body">

      <div class="home-hero">
        <div class="hero-tag">Тавтай морилогтун — Монгол Ондоошил Сургалтын Систем</div>
        <div class="hero-name" id="heroName">Б.Хосоо</div>
        <div class="hero-rank" id="heroRank">🦁 Улсын Начин · 23-р байр</div>
        <div class="hero-xp-wrap">
          <div class="hero-xp-row">
            <span class="hero-xp-label" id="heroNextRank">Улсын Начин → Улсын Аварга</span>
            <span class="hero-xp-val" id="heroXpPct">62%</span>
          </div>
          <div class="xp-track"><div class="xp-bar" id="heroBar" style="width:62%"></div></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="card stat-card s1">
          <div class="stat-icon">🔥</div>
          <div class="stat-num" id="statStreak">14</div>
          <div class="stat-lbl">Өдрийн дараалал</div>
        </div>
        <div class="card stat-card s2">
          <div class="stat-icon">⚡</div>
          <div class="stat-num" id="statXp">1,240</div>
          <div class="stat-lbl">Нийт XP</div>
        </div>
        <div class="card stat-card s3">
          <div class="stat-icon">🏆</div>
          <div class="stat-num" id="statRank">#23</div>
          <div class="stat-lbl">Цол</div>
        </div>
      </div>

      <div class="orn-divider">
        <div class="orn-line"></div>
        <div class="orn-center">Хичээлийн сонголтууд</div>
        <div class="orn-line"></div>
      </div>

      <div class="mod-grid" id="homeModGrid"></div>

      <div class="orn-divider" style="margin-top:32px">
        <div class="orn-line"></div>
        <div class="orn-center">Энэ Долоо Хоног</div>
        <div class="orn-line"></div>
      </div>

      <div class="card week-card">
        <div class="week-title">🔥 Хичээллсэн өдрүүд — <span id="streakLabel">14 өдөр</span></div>
        <div class="week-days">
          <div class="wd"><div class="wdc done">✓</div><div class="wdl">ДА</div></div>
          <div class="wd"><div class="wdc done">✓</div><div class="wdl">МЯ</div></div>
          <div class="wd"><div class="wdc done">✓</div><div class="wdl">ЛХ</div></div>
          <div class="wd"><div class="wdc done">✓</div><div class="wdl">ПҮ</div></div>
          <div class="wd"><div class="wdc done">✓</div><div class="wdl">БА</div></div>
          <div class="wd"><div class="wdc today">!!</div><div class="wdl">БЯ</div></div>
          <div class="wd"><div class="wdc">—</div><div class="wdl">НЯ</div></div>
        </div>
      </div>
    </div>
  </div>

  <!-- ══ LESSONS ══ -->
  <div class="screen" id="screen-lessons">
    <div class="page-body">
      <div class="page-title-wrap">
        <div class="page-title-mn">Хичээлийн Зам</div>
        <div class="page-subtitle">Бүх 5 чиглэл · 96 хичээл</div>
      </div>

      <div class="module-tabs" id="moduleTabs"></div>

      <div class="lessons-layout">
        <div class="lesson-list" id="lessonList"></div>
        <div class="lesson-panel">
          <div class="card" id="lessonPanel">
            <div class="panel-hero">
              <div class="panel-hero-bg" id="panelBg" style="background: linear-gradient(135deg,#F5EDD8,#E0CCA0)">📜</div>
              <div class="panel-hero-overlay"></div>
              <div class="panel-hero-info">
                <div class="ph-cat" id="panelCat">Хичээл ээ сонгоно уу</div>
                <div class="ph-title" id="panelTitle">—</div>
              </div>
            </div>
            <div class="panel-body">
              <div class="panel-chips" id="panelChips"></div>
              <div class="panel-desc" id="panelDesc">Хичээл дээр дарж дэлгэрэнгүй мэдээлэл харна уу.</div>
              <button class="btn-primary" id="panelBtn" onclick="openDetail(null)" style="width:100%;justify-content:center;display:none">Хичээл Эхлэх ✦</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ══ LESSON DETAIL ══ -->
  <div class="screen" id="screen-detail">
    <div class="page-body" id="detailBody"></div>
  </div>

  <!-- ══ QUIZ ══ -->
  <div class="screen" id="screen-quiz">
    <div class="page-body">
      <div class="page-title-wrap">
        <div class="page-title-mn">Шалгалт</div>
        <div class="page-subtitle">Мэдлэгээ шалган авсан оноогоор, XP цуглуул</div>
      </div>

      <div class="quiz-layout">
        <div id="quizMain">
          <!-- Dynamically filled -->
        </div>
        <div>
          <div class="orn-divider" style="margin-bottom:14px">
            <div class="orn-line"></div>
            <div class="orn-center" style="font-size:8px">Ангилал</div>
            <div class="orn-line"></div>
          </div>
          <div class="quiz-cats" id="quizCats"></div>
        </div>
      </div>
    </div>
  </div>

</div><!-- /main -->
</div><!-- /app -->

<div id="toast"></div>
`;
