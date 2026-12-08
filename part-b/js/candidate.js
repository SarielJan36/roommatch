// candidate.js - פרופיל מועמד אחד ופירוק הציון שלו

requireLogin();
requireProfile();

const me = getProfile();
const view = document.getElementById('candidateView');
const candidateId = Number(new URLSearchParams(location.search).get('id'));
const candidate = CANDIDATES.find(c => c.id === candidateId);

// מועמד שלא קיים, הוסתר או לא עובר את הסינון - לא מציגים (כמו 404 בשרת)
function canView() {
  return candidate && !getHidden().includes(candidate.id) && passesFilters(me, candidate);
}

// שורה בטבלת הפירוק לכל הרגל
function breakdownRow(trait) {
  const mine = me.habits[trait.key];
  const theirs = candidate.habits[trait.key];
  const sim = similarity(trait, mine, theirs);
  const myImportance = IMPORTANCE.find(level => level.value === me.importance[trait.key]).label;
  return `<tr>
    <td>${trait.icon} ${trait.label}</td>
    <td>${valueText(trait, mine)}</td>
    <td>${valueText(trait, theirs)}</td>
    <td><div class="bar" title="${Math.round(sim * 100)}%"><i style="width:${sim * 100}%"></i></div></td>
    <td>${myImportance}</td>
  </tr>`;
}

// אזור הפעולה משתנה לפי המצב: לא סומן / ממתין / התאמה הדדית
function actionHtml() {
  const interested = getInterests().includes(candidate.id);
  if (interested && candidate.likesMe) {
    return `<div class="card contact-card">
      <h3>🎉 התאמה הדדית!</h3>
      <p><b>${candidate.firstName} ${candidate.lastName}</b> · 📞 ${candidate.phone}</p>
      <a class="btn btn-primary" target="_blank" rel="noopener"
         href="https://wa.me/972${candidate.phone.replace(/-/g, '').slice(1)}">שליחת הודעה בוואטסאפ</a>
    </div>`;
  }
  const label = interested ? '✓ ממתין לתשובה (לחצו לביטול)' : '♡ מעוניין/ת';
  return `<button type="button" id="interestBtn" class="btn btn-accent ${interested ? 'selected' : ''}">${label}</button>
    <p class="muted">🔒 הטלפון של שניכם ייחשף רק אם שניכם מעוניינים</p>`;
}

// בונה את כל עמוד המועמד. נקראת שוב אחרי כל לחיצה על "מעוניין/ת", כי התוכן משתנה
function render() {
  if (!canView()) {
    view.innerHTML = `<h1>הפרופיל לא נמצא</h1>
      <p class="muted">ייתכן שהמועמד הוסר, הושהה או שאינו מתאים לתנאי החיפוש שלך.</p>
      <a class="btn btn-primary" href="matches.html">חזרה להתאמות</a>`;
    return;
  }

  const score = matchScore(me, candidate);
  const level = scoreLevel(score);
  const { warning } = explainMatch(me, candidate);
  const hoods = candidate.hoods.map(h => HOODS[h]).join(', ');
  const moveIn = new Date(candidate.moveIn).toLocaleDateString('he-IL');

  view.innerHTML = `
    <div class="candidate-header">
      <div class="avatar">${candidate.firstName[0]}</div>
      <div class="candidate-main">
        <h1>${candidate.firstName}, ${candidate.age}</h1>
        <p class="muted">${candidate.faculty} · שנה ${candidate.year}</p>
        <p>"${candidate.about}"</p>
        <p>💰 ${candidate.budgetMin}-${candidate.budgetMax} ₪ · 📍 ${hoods} · 📅 כניסה ${moveIn}</p>
      </div>
      <div>
        <div class="ring big ${level.cls}" style="--p:${score}"><span>${score}%</span></div>
        <div class="level-label ${level.cls}">${level.label}</div>
      </div>
    </div>

    <h2 style="margin-top:20px">למה ${score}%?</h2>
    <table class="breakdown">
      <thead><tr><th>הרגל</th><th>אני</th><th>${candidate.firstName}</th><th>התאמה</th><th>חשוב לי</th></tr></thead>
      <tbody>${TRAITS.map(breakdownRow).join('')}</tbody>
    </table>
    ${warning ? `<p class="warning">⚠ שימו לב - ${warning}</p>` : ''}

    <div class="page-actions">
      <div id="actionArea">${actionHtml()}</div>
      <button type="button" id="blockBtn" class="link-btn">🚫 חסימה</button>
    </div>`;

  // המאזינים נוספים מחדש בכל רינדור כי הכפתורים נוצרים מחדש
  const interestBtn = document.getElementById('interestBtn');
  if (interestBtn) {
    interestBtn.addEventListener('click', () => {
      const nowInterested = toggleInterest(candidate.id);
      updateMutualBadge();
      if (nowInterested && candidate.likesMe) showToast('🎉 יש התאמה הדדית!');
      render();
    });
  }

  document.getElementById('blockBtn').addEventListener('click', () => {
    if (confirm(`לחסום את ${candidate.firstName}? הפרופיל לא יופיע לך יותר.`)) {
      hideCandidate(candidate.id);
      location.href = 'matches.html';
    }
  });
}

render();
