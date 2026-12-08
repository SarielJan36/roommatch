// matches.js - עמוד "ההתאמות שלי": מציג את תוצאת השירות המרכזי

requireLogin();
requireProfile();

const profile = getProfile();
const allMatches = getMatches(profile); // מחושב פעם אחת, הסינון בעמוד רק מסתיר

const listEl = document.getElementById('matchList');
const emptyEl = document.getElementById('emptyState');
const minScoreInput = document.getElementById('minScore');
const hoodSelect = document.getElementById('hoodFilter');
const sortSelect = document.getElementById('sortBy');

// אפשרויות סינון שכונה: רק השכונות שבחרתי בפרופיל
hoodSelect.innerHTML = '<option value="all">כל השכונות שלי</option>' +
  profile.hoods.map(hood => `<option value="${hood}">${HOODS[hood]}</option>`).join('');

// סינון ומיון לפי מה שנבחר בפאנל
function getVisibleMatches() {
  const minScore = Number(minScoreInput.value);
  const hood = hoodSelect.value;
  const hidden = getHidden();

  const visible = allMatches.filter(m =>
    m.score >= minScore &&
    !hidden.includes(m.candidate.id) &&
    (hood === 'all' || m.candidate.hoods.includes(hood))
  );

  if (sortSelect.value === 'budget') visible.sort((a, b) => a.candidate.budgetMin - b.candidate.budgetMin);
  if (sortSelect.value === 'age') visible.sort((a, b) => a.candidate.age - b.candidate.age);
  // ברירת המחדל: getMatches כבר מחזיר ממוין לפי ציון
  return visible;
}

// HTML של כרטיס מועמד אחד
function renderCard(match, index) {
  const c = match.candidate;
  const level = scoreLevel(match.score);
  const interested = getInterests().includes(c.id);
  const chips = match.reasons.map(r => `<span class="chip">${r}</span>`).join('');
  const warning = match.warning ? `<p class="warning">⚠ שימו לב - ${match.warning}</p>` : '';

  return `
    <article class="card match-card" data-id="${c.id}" style="animation-delay:${index * 0.05}s">
      <div class="match-top">
        <div class="avatar">${c.firstName[0]}</div>
        <div class="match-info">
          <h2>${c.firstName}, ${c.age}</h2>
          <span class="muted">${c.faculty} · שנה ${c.year} · ${c.budgetMin}-${c.budgetMax} ₪</span>
        </div>
        <div>
          <div class="ring ${level.cls}" style="--p:${match.score}"><span>${match.score}</span></div>
          <div class="level-label ${level.cls}">${level.label}</div>
        </div>
      </div>
      <div>${chips}${warning}</div>
      <div class="match-actions">
        <a class="btn" href="candidate.html?id=${c.id}">לפרופיל</a>
        <button type="button" class="btn btn-accent ${interested ? 'selected' : ''}" data-action="interest">
          ${interested ? '✓ שלחת עניין' : '♡ מעוניין/ת'}
        </button>
        <button type="button" class="link-btn" data-action="hide">לא רלוונטי</button>
      </div>
    </article>`;
}

// מציגה מחדש את רשימת ההתאמות לפי הסינון: הכותרת, הכרטיסים, ומצב ריק כשאין תוצאות
function render() {
  document.getElementById('minScoreValue').textContent = minScoreInput.value;
  const visible = getVisibleMatches();
  document.getElementById('resultsTitle').textContent =
    visible.length === 0 ? 'אין התאמות כרגע'
      : visible.length === 1 ? 'נמצאה התאמה אחת בשבילך'
      : `נמצאו ${visible.length} התאמות בשבילך`;
  listEl.innerHTML = visible.map(renderCard).join('');
  emptyEl.classList.toggle('hidden', visible.length > 0);
  if (visible.length === 0) renderEmptyState();
}

// מצב ריק: מסבירים למה ומציעים מה לעשות
function renderEmptyState() {
  // אם יש התאמות אבל הסינון בעמוד הסתיר את כולן
  if (allMatches.length > 0) {
    emptyEl.innerHTML = `<h2>אין תוצאות לסינון הזה</h2>
      <p class="muted">נסו להוריד את הציון המינימלי או לבחור "כל השכונות שלי".</p>`;
    return;
  }
  // אין אף מועמד שעובר את הסינון הקשיח - מציעים הרחבה של החיפוש
  const suggestions = suggestRelaxations(profile);
  const buttons = suggestions
    .map((s, i) => `<button type="button" class="btn" data-suggestion="${i}">${s.text}</button>`)
    .join('');
  emptyEl.innerHTML = `<h2>עוד לא מצאנו התאמות 🙁</h2>
    <p class="muted">אף מועמד לא עומד בכל התנאים שלך (תקציב, שכונה, תאריך ו"חובה").</p>
    ${suggestions.length ? '<p>שינוי קטן יכול לעזור:</p>' : '<p>נסו לעדכן את הפרופיל.</p>'}
    <div class="suggestions">${buttons}</div>`;

  emptyEl.querySelectorAll('[data-suggestion]').forEach(button => {
    button.addEventListener('click', () => {
      const change = suggestions[Number(button.dataset.suggestion)].change;
      saveProfile({ ...profile, ...change });
      location.reload();
    });
  });
}

// לחיצות בתוך הרשימה (event delegation - מאזין אחד לכל הכרטיסים)
listEl.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('.match-card');
  const id = Number(card.dataset.id);

  if (button.dataset.action === 'interest') {
    const nowInterested = toggleInterest(id);
    button.classList.toggle('selected', nowInterested);
    button.textContent = nowInterested ? '✓ שלחת עניין' : '♡ מעוניין/ת';
    updateMutualBadge();

    const candidate = CANDIDATES.find(c => c.id === id);
    if (nowInterested && candidate.likesMe) {
      openMatchModal(candidate);
    } else if (nowInterested) {
      showToast(`שלחת עניין ל${candidate.firstName}. נעדכן כשתהיה תשובה.`);
    }
  }

  if (button.dataset.action === 'hide') {
    card.classList.add('removing'); // אנימציית יציאה, ואז רינדור מחדש
    setTimeout(() => {
      hideCandidate(id);
      render();
    }, 300);
  }
});

// מקבלת מועמד ופותחת את חלון "יש התאמה הדדית" עם השם שלו
function openMatchModal(candidate) {
  document.getElementById('matchModalText').textContent =
    `גם ${candidate.firstName} סימן/ה עניין בך. עכשיו אפשר לראות את פרטי הקשר.`;
  document.getElementById('matchModal').classList.remove('hidden');
}

// סגירת חלון ההתאמה ההדדית
document.getElementById('closeModalBtn').addEventListener('click', () => {
  document.getElementById('matchModal').classList.add('hidden');
});

// כל שינוי בפאנל הסינון מרענן את הרשימה מיד, בלי טעינת עמוד
minScoreInput.addEventListener('input', render);
hoodSelect.addEventListener('change', render);
sortSelect.addEventListener('change', render);

render();

// הגענו מהשאלון אחרי שמירה
if (new URLSearchParams(location.search).get('saved') === '1') {
  showToast(`הפרופיל נשמר · נמצאו ${allMatches.length} התאמות`);
}
