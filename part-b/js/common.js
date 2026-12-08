// common.js - קוד משותף לכל העמודים: הרשאות, כותרת, הודעות ושגיאות בטפסים

// עמוד שדורש התחברות - מפנה לעמוד הכניסה אם המשתמש לא מחובר
function requireLogin() {
  if (!isLoggedIn()) {
    location.href = 'index.html';
  }
}

// עמוד שדורש פרופיל מלא - מפנה לשאלון אם עדיין לא מילא אותו
function requireProfile() {
  if (!getProfile()) {
    location.href = 'profile.html';
  }
}

// מספר ההתאמות ההדדיות: סימנתי עניין וגם הצד השני סימן
function countMutual() {
  const interests = getInterests();
  return CANDIDATES.filter(c => c.likesMe && interests.includes(c.id)).length;
}

// עדכון המונה ליד "התאמות הדדיות" בתפריט
function updateMutualBadge() {
  const badge = document.getElementById('mutualBadge');
  if (!badge) return;
  const count = countMutual();
  badge.textContent = count;
  badge.hidden = count === 0;
}

// מחברת את כפתור "יציאה" בתפריט ומעדכנת את מונה ההתאמות ההדדיות
function setupHeader() {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setLoggedIn(false);
      location.href = 'index.html';
    });
  }
  updateMutualBadge();
}

// הודעה קצרה שמופיעה בתחתית המסך ונעלמת אחרי 3 שניות
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// --- שגיאות בטפסים ---
// לכל שדה יש <small id="<fieldId>-error"> שבו מוצגת השגיאה
function setError(fieldId, message) {
  const errorEl = document.getElementById(fieldId + '-error');
  if (errorEl) errorEl.textContent = message;
  const field = document.getElementById(fieldId);
  if (field) field.classList.add('invalid');
}

// מקבלת טופס, ומוחקת ממנו את כל הודעות השגיאה ואת הסימון האדום של השדות
function clearErrors(container) {
  container.querySelectorAll('.error').forEach(el => (el.textContent = ''));
  container.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
}

// ריצה אוטומטית בכל עמוד (הסקריפט נטען בסוף ה-body)
setupHeader();
