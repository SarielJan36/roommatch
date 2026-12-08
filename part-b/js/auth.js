// auth.js - עמוד כניסה / הרשמה

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const MAX_FAILED_LOGINS = 5;
let failedLogins = 0;

// אם כבר מחובר - אין סיבה להישאר בעמוד הזה
if (isLoggedIn()) {
  location.href = getProfile() ? 'matches.html' : 'profile.html';
}

// מעבר בין הטאבים "כניסה" ו"הרשמה"
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const showLogin = tab.dataset.tab === 'login';
    loginForm.classList.toggle('hidden', !showLogin);
    registerForm.classList.toggle('hidden', showLogin);
  });
});

// מקבלת טקסט ומחזירה true אם הוא בנוי כמו כתובת אימייל: תווים, @, תווים, נקודה ועוד תווים.
// הבדיקה נעשית עם ביטוי רגולרי (regex)
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// כניסה - בחלק ג' הבדיקה תתבצע בשרת
loginForm.addEventListener('submit', event => {
  event.preventDefault();
  clearErrors(loginForm);
  document.getElementById('loginGeneral').textContent = '';

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  let valid = true;

  if (!isValidEmail(email)) {
    setError('loginEmail', 'נא להזין כתובת אימייל תקינה');
    valid = false;
  }
  if (password === '') {
    setError('loginPassword', 'נא להזין סיסמה');
    valid = false;
  }
  if (!valid) return;

  const user = getUser();
  if (!user || user.email !== email || user.password !== password) {
    failedLogins++;
    document.getElementById('loginPassword').value = '';
    // הודעה כללית - לא חושפים אם האימייל קיים
    document.getElementById('loginGeneral').textContent = 'אימייל או סיסמה שגויים';
    if (failedLogins >= MAX_FAILED_LOGINS) lockLogin();
    return;
  }

  setLoggedIn(true);
  location.href = getProfile() ? 'matches.html' : 'profile.html';
});

// אחרי 5 ניסיונות כושלים - המתנה של דקה
function lockLogin() {
  const button = document.getElementById('loginBtn');
  button.disabled = true;
  document.getElementById('loginGeneral').textContent = 'יותר מדי ניסיונות. נסו שוב בעוד דקה.';
  setTimeout(() => {
    button.disabled = false;
    failedLogins = 0;
    document.getElementById('loginGeneral').textContent = '';
  }, 60 * 1000);
}

// הרשמה
registerForm.addEventListener('submit', event => {
  event.preventDefault();
  clearErrors(registerForm);

  const user = {
    firstName: document.getElementById('regFirstName').value.trim(),
    lastName: document.getElementById('regLastName').value.trim(),
    email: document.getElementById('regEmail').value.trim(),
    phone: document.getElementById('regPhone').value.trim(),
    password: document.getElementById('regPassword').value
  };
  let valid = true;

  if (user.firstName.length < 2) {
    setError('regFirstName', 'שם פרטי - לפחות 2 אותיות');
    valid = false;
  }
  if (user.lastName.length < 2) {
    setError('regLastName', 'שם משפחה - לפחות 2 אותיות');
    valid = false;
  }
  if (!isValidEmail(user.email)) {
    setError('regEmail', 'נא להזין כתובת אימייל תקינה');
    valid = false;
  }
  if (!/^05\d-?\d{7}$/.test(user.phone)) {
    setError('regPhone', 'מספר נייד ישראלי, למשל 050-1234567');
    valid = false;
  }
  if (user.password.length < 6) {
    setError('regPassword', 'הסיסמה צריכה להכיל לפחות 6 תווים');
    valid = false;
  }
  if (!document.getElementById('regTerms').checked) {
    setError('regTerms', 'יש לאשר את תנאי השימוש');
    valid = false;
  }
  if (!valid) return;

  // משתמש חדש מתחיל נקי. (בחלק ג' הסיסמה תישמר מוצפנת בשרת, לא בדפדפן)
  clearAppData();
  saveUser(user);
  setLoggedIn(true);
  location.href = 'profile.html';
});

// כניסה מהירה עם משתמשת לדוגמה שכבר מילאה שאלון
document.getElementById('demoBtn').addEventListener('click', () => {
  clearAppData();
  saveUser(DEMO_USER);
  saveProfile(DEMO_PROFILE);
  setLoggedIn(true);
  location.href = 'matches.html';
});
