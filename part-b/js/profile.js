// profile.js - שאלון הפרופיל בארבעה שלבים

requireLogin();

const form = document.getElementById('profileForm');
const TOTAL_STEPS = 4;
let currentStep = 1;

// ---------- בניית השדות שנוצרים מתוך הנתונים ----------

// מקבלת id של select ומערך ערכים, ויוצרת option לכל ערך
function fillSelect(selectId, values) {
  const select = document.getElementById(selectId);
  select.innerHTML = values.map(v => `<option value="${v}">${v}</option>`).join('');
}

// יוצרת checkbox לכל שכונה מתוך HOODS (מוגדר ב-data.js)
function buildHoods() {
  document.getElementById('hoods').innerHTML = Object.entries(HOODS)
    .map(([key, name]) => `<label class="option"><input type="checkbox" name="hoods" value="${key}"><span>${name}</span></label>`)
    .join('');
}

// שלב 3: שאלה לכל הרגל. סולם = 5 כפתורים, בחירה = כפתור לכל אפשרות
function buildHabitQuestions() {
  document.getElementById('habitsBox').innerHTML = TRAITS.map(trait => {
    const values = trait.type === 'scale' ? [1, 2, 3, 4, 5] : trait.options;
    const buttons = values
      .map(v => `<label class="option"><input type="radio" name="habit-${trait.key}" value="${v}"><span>${v}</span></label>`)
      .join('');
    const hint = trait.type === 'scale'
      ? `<div class="scale-hint"><span>${trait.low}</span><span>${trait.high}</span></div>`
      : '';
    return `<fieldset class="question"><legend>${trait.icon} ${trait.question}</legend>
              <div class="options">${buttons}</div>${hint}</fieldset>`;
  }).join('');
}

// שלב 4: בורר חשיבות לכל הרגל
function buildImportanceQuestions() {
  document.getElementById('importanceBox').innerHTML = TRAITS.map(trait => {
    const buttons = IMPORTANCE
      .map(level => `<label class="option"><input type="radio" name="imp-${trait.key}" value="${level.value}"><span>${level.label}</span></label>`)
      .join('');
    return `<fieldset class="question"><legend>${trait.icon} ${trait.label}</legend>
              <div class="options">${buttons}</div></fieldset>`;
  }).join('');
}

// ---------- קריאה ומילוי של ערכים ----------

// מקבלת שם של קבוצת כפתורים ומחזירה את הערך שנבחר, או null אם לא נבחר כלום
function getRadio(name) {
  const checked = form.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : null;
}

// מקבלת שם וערך ומסמנת את הכפתור המתאים. עובדת גם על radio וגם על checkbox
function setRadio(name, value) {
  const input = form.querySelector(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}

// אוסף את כל התשובות לאובייקט פרופיל אחד
function collectProfile() {
  const profile = {
    firstName: document.getElementById('firstName').value.trim(),
    age: Number(document.getElementById('age').value),
    gender: getRadio('gender'),
    faculty: document.getElementById('faculty').value,
    year: document.getElementById('year').value,
    about: document.getElementById('about').value.trim(),
    budgetMin: Number(document.getElementById('budgetMin').value),
    budgetMax: Number(document.getElementById('budgetMax').value),
    hoods: [...form.querySelectorAll('input[name="hoods"]:checked')].map(input => input.value),
    moveIn: document.getElementById('moveIn').value,
    genderPref: document.getElementById('genderPref').value,
    habits: {},
    importance: {}
  };
  TRAITS.forEach(trait => {
    const habit = getRadio(`habit-${trait.key}`);
    // ערכי סולם נשמרים כמספר, ערכי בחירה כטקסט
    profile.habits[trait.key] = habit !== null && trait.type === 'scale' ? Number(habit) : habit;
    profile.importance[trait.key] = getRadio(`imp-${trait.key}`);
  });
  return profile;
}

// ממלא את הטופס מפרופיל שמור (עריכה) או מטיוטה
function fillForm(profile) {
  document.getElementById('firstName').value = profile.firstName || '';
  document.getElementById('age').value = profile.age || '';
  setRadio('gender', profile.gender);
  document.getElementById('faculty').value = profile.faculty || FACULTIES[0];
  document.getElementById('year').value = profile.year || YEARS[0];
  document.getElementById('about').value = profile.about || '';
  document.getElementById('budgetMin').value = profile.budgetMin || '';
  document.getElementById('budgetMax').value = profile.budgetMax || '';
  (profile.hoods || []).forEach(hood => setRadio('hoods', hood));
  document.getElementById('moveIn').value = profile.moveIn || '';
  document.getElementById('genderPref').value = profile.genderPref || 'any';
  TRAITS.forEach(trait => {
    if (profile.habits) setRadio(`habit-${trait.key}`, profile.habits[trait.key]);
    if (profile.importance) setRadio(`imp-${trait.key}`, profile.importance[trait.key]);
  });
  updateAboutCounter();
}

// ---------- בדיקות תקינות לכל שלב ----------

// מקבלת מספר שלב (1 עד 4), בודקת את השדות של השלב ומציגה שגיאה ליד כל שדה לא תקין.
// מחזירה true אם כל השדות בשלב תקינים
function validateStep(step) {
  const p = collectProfile();
  let valid = true;

  if (step === 1) {
    if (p.firstName.length < 2) { setError('firstName', 'נא להזין שם פרטי'); valid = false; }
    if (!(p.age >= 18 && p.age <= 40)) { setError('age', 'גיל בין 18 ל-40'); valid = false; }
    if (!p.gender) { setError('gender', 'נא לבחור מגדר'); valid = false; }
  }

  if (step === 2) {
    if (!(p.budgetMin >= 500 && p.budgetMin <= 6000)) { setError('budgetMin', 'סכום בין 500 ל-6,000 ₪'); valid = false; }
    if (!(p.budgetMax >= 500 && p.budgetMax <= 6000)) { setError('budgetMax', 'סכום בין 500 ל-6,000 ₪'); valid = false; }
    if (valid && p.budgetMin > p.budgetMax) { setError('budgetMax', 'המקסימום צריך להיות גדול מהמינימום'); valid = false; }
    if (p.hoods.length === 0) { setError('hoods', 'נא לבחור לפחות שכונה אחת'); valid = false; }

    const today = new Date();
    const inOneYear = new Date();
    inOneYear.setFullYear(today.getFullYear() + 1);
    const moveIn = new Date(p.moveIn);
    if (!p.moveIn) {
      setError('moveIn', 'נא לבחור תאריך כניסה');
      valid = false;
    } else if (moveIn < today || moveIn > inOneYear) {
      setError('moveIn', 'התאריך צריך להיות בעתיד, ועד שנה מהיום');
      valid = false;
    }
  }

  if (step === 3) {
    const missing = TRAITS.filter(t => p.habits[t.key] === null);
    if (missing.length > 0) {
      setError('habits', `נשארו ${missing.length} שאלות בלי תשובה: ${missing.map(t => t.label).join(', ')}`);
      valid = false;
    }
  }

  if (step === 4) {
    const missing = TRAITS.filter(t => p.importance[t.key] === null);
    const important = TRAITS.filter(t => p.importance[t.key] === '1' || p.importance[t.key] === '3');
    if (missing.length > 0) {
      setError('importance', `נא לבחור חשיבות גם ל: ${missing.map(t => t.label).join(', ')}`);
      valid = false;
    } else if (important.length < 3) {
      // בלי לפחות 3 הרגלים עם משקל, הציון לא יהיה משמעותי (ואפשר אפילו לחלק ב-0)
      setError('importance', 'סמנו לפחות 3 הרגלים כ"קצת" או "חשוב" - אחרת לא נוכל לחשב התאמה');
      valid = false;
    }
  }

  return valid;
}

// ---------- מעבר בין שלבים ----------

// מקבלת מספר שלב: מציגה רק אותו, מעדכנת את פס ההתקדמות ומחליטה אילו כפתורים יופיעו
function showStep(step) {
  currentStep = step;
  document.querySelectorAll('.step').forEach(fieldset => {
    fieldset.classList.toggle('hidden', Number(fieldset.dataset.step) !== step);
  });
  document.querySelectorAll('#progress li').forEach((li, index) => {
    li.classList.toggle('done', index + 1 < step);
    li.classList.toggle('current', index + 1 === step);
  });
  document.getElementById('prevBtn').style.visibility = step === 1 ? 'hidden' : 'visible';
  document.getElementById('nextBtn').classList.toggle('hidden', step === TOTAL_STEPS);
  document.getElementById('submitBtn').classList.toggle('hidden', step !== TOTAL_STEPS);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// כפתור "הבא": עוברים לשלב הבא רק אם השלב הנוכחי תקין
document.getElementById('nextBtn').addEventListener('click', () => {
  clearErrors(form);
  if (validateStep(currentStep)) {
    saveDraft(collectProfile()); // שמירת טיוטה - יציאה באמצע לא מוחקת כלום
    showStep(currentStep + 1);
  }
});

// כפתור "הקודם": חוזרים שלב אחד אחורה, בלי בדיקות
document.getElementById('prevBtn').addEventListener('click', () => {
  clearErrors(form);
  showStep(currentStep - 1);
});

// שליחת השאלון: שומרים את הפרופיל ועוברים לעמוד ההתאמות
form.addEventListener('submit', event => {
  event.preventDefault();
  clearErrors(form);
  // בודקים שוב את כל השלבים; אם יש שגיאה - חוזרים לשלב שלה
  for (let step = 1; step <= TOTAL_STEPS; step++) {
    if (!validateStep(step)) {
      showStep(step);
      return;
    }
  }
  saveProfile(collectProfile());
  location.href = 'matches.html?saved=1';
});

// מונה תווים חי לשדה "קצת עליי"
function updateAboutCounter() {
  const length = document.getElementById('about').value.length;
  document.getElementById('aboutCounter').textContent = `${length}/300`;
}
document.getElementById('about').addEventListener('input', updateAboutCounter);

// ---------- הפעלה ----------
fillSelect('faculty', FACULTIES);
fillSelect('year', YEARS);
buildHoods();
buildHabitQuestions();
buildImportanceQuestions();

const saved = getProfile() || getDraft();
if (saved) {
  fillForm(saved);
} else {
  fillForm({ firstName: getUser() ? getUser().firstName : '' });
}
showStep(1);
