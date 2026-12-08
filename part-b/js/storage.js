// storage.js - שמירה וקריאה מ-localStorage של הדפדפן.
// בחלק ג' הפונקציות האלה יוחלפו בקריאות לשרת, ושאר הקוד לא ישתנה.

const KEYS = {
  user: 'rm_user',           // פרטי ההרשמה
  loggedIn: 'rm_logged_in',  // האם המשתמש מחובר
  profile: 'rm_profile',     // הפרופיל המלא מהשאלון
  draft: 'rm_draft',         // טיוטה של שאלון שלא הושלם
  interests: 'rm_interests', // מזהי מועמדים שסימנתי "מעוניין/ת"
  hidden: 'rm_hidden'        // מזהי מועמדים שהוסתרו או נחסמו
};

// מקבלת מפתח וערך ברירת מחדל. קוראת את הערך מ-localStorage והופכת אותו מטקסט (JSON) בחזרה לאובייקט.
// אם אין ערך שמור, מחזירה את ברירת המחדל
function load(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (e) {
    return fallback; // אם המידע פגום או שהגישה נחסמה
  }
}

// מקבלת מפתח וערך, הופכת את הערך לטקסט (JSON) ושומרת אותו ב-localStorage
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// --- משתמש והתחברות ---
function getUser() { return load(KEYS.user, null); }
function saveUser(user) { save(KEYS.user, user); }
function isLoggedIn() { return load(KEYS.loggedIn, false); }
function setLoggedIn(value) { save(KEYS.loggedIn, value); }

// מחיקת כל נתוני האפליקציה (בהרשמה של משתמש חדש)
function clearAppData() {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
}

// --- פרופיל ---
function getProfile() { return load(KEYS.profile, null); }
function saveProfile(profile) {
  save(KEYS.profile, profile);
  localStorage.removeItem(KEYS.draft);
}
function getDraft() { return load(KEYS.draft, null); }
function saveDraft(draft) { save(KEYS.draft, draft); }

// --- "מעוניין/ת" ---
function getInterests() { return load(KEYS.interests, []); }

// מוסיף או מסיר עניין במועמד. מחזיר true אם עכשיו מסומן
function toggleInterest(id) {
  const interests = getInterests();
  const index = interests.indexOf(id);
  if (index === -1) {
    interests.push(id);
  } else {
    interests.splice(index, 1);
  }
  save(KEYS.interests, interests);
  return index === -1;
}

// --- מועמדים מוסתרים ---
function getHidden() { return load(KEYS.hidden, []); }
function hideCandidate(id) {
  const hidden = getHidden();
  if (!hidden.includes(id)) hidden.push(id);
  save(KEYS.hidden, hidden);
}
