// mutual.js - עמוד "התאמות הדדיות" עם שלושה טאבים

requireLogin();
requireProfile();

const me = getProfile();
const listEl = document.getElementById('mutualList');
let activeTab = 'mutual';

// מחלק את המועמדים הרלוונטיים לשלוש רשימות
function getLists() {
  const interests = getInterests();
  const hidden = getHidden();
  const relevant = CANDIDATES.filter(c => !hidden.includes(c.id) && passesFilters(me, c));
  return {
    mutual: relevant.filter(c => c.likesMe && interests.includes(c.id)),
    received: relevant.filter(c => c.likesMe && !interests.includes(c.id)),
    sent: relevant.filter(c => !c.likesMe && interests.includes(c.id))
  };
}

// כרטיס קצר לכל מועמד; התוכן בצד שמאל משתנה לפי הטאב
function renderItem(c) {
  const score = matchScore(me, c);
  let extra = '';
  if (activeTab === 'mutual') {
    extra = `<p>📞 <b>${c.firstName} ${c.lastName}</b> · ${c.phone}</p>`;
  } else if (activeTab === 'received') {
    extra = `<button type="button" class="btn btn-accent" data-id="${c.id}">גם אני מעוניין/ת</button>`;
  } else {
    extra = `<span class="muted">ממתין לתשובה</span>
             <button type="button" class="link-btn" data-id="${c.id}">ביטול</button>`;
  }
  return `<article class="card match-card">
    <div class="match-top">
      <div class="avatar">${c.firstName[0]}</div>
      <div class="match-info">
        <h2><a href="candidate.html?id=${c.id}">${c.firstName}, ${c.age}</a></h2>
        <span class="muted">${score}% התאמה · ${c.faculty}</span>
      </div>
    </div>
    <div class="match-actions">${extra}</div>
  </article>`;
}

const EMPTY_TEXT = {
  mutual: 'עוד אין התאמות הדדיות. סמנו "מעוניין/ת" במועמדים שמתאימים לכם.',
  received: 'אף אחד עוד לא סימן עניין בך. זה יגיע 🙂',
  sent: 'לא שלחת עניין לאף אחד שעדיין לא ענה.'
};

// מעדכנת את המספר בכל טאב ומציגה את רשימת הטאב הפעיל, או הודעה כשהיא ריקה
function render() {
  const lists = getLists();
  // מספר בכל טאב
  document.querySelectorAll('.tab').forEach(tab => {
    const name = tab.dataset.tab;
    const base = { mutual: 'הדדיות', received: 'התעניינו בי', sent: 'שלחתי' }[name];
    tab.textContent = `${base} (${lists[name].length})`;
  });
  const items = lists[activeTab];
  listEl.innerHTML = items.length
    ? items.map(renderItem).join('')
    : `<div class="card empty-state"><p class="muted">${EMPTY_TEXT[activeTab]}</p>
       <a class="btn" href="matches.html">להתאמות שלי</a></div>`;
}

// מעבר בין הטאבים: מסמנים את הטאב שנלחץ ומציגים את הרשימה שלו
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeTab = tab.dataset.tab;
    render();
  });
});

// "גם אני מעוניין/ת" או "ביטול" - שניהם מחליפים את מצב העניין
listEl.addEventListener('click', event => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  const id = Number(button.dataset.id);
  const nowInterested = toggleInterest(id);
  updateMutualBadge();
  showToast(nowInterested ? '🎉 התאמה הדדית! הפרטים בטאב "הדדיות"' : 'העניין בוטל');
  render();
});

render();
