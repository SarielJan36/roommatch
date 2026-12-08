// data.js - נתונים קבועים ונתוני דמה (במקום שרת ובסיס נתונים, עד חלק ג')

// שכונות בבאר שבע: מפתח קצר -> שם לתצוגה
const HOODS = {
  d: 'שכונה ד׳',
  vav: 'ו׳ הישנה',
  bet: 'שכונה ב׳',
  gimel: 'שכונה ג׳',
  ramot: 'רמות',
  old: 'העיר העתיקה'
};

const FACULTIES = ['הנדסה', 'מדעי הטבע', 'מדעי הרוח והחברה', 'ניהול', 'מדעי הבריאות'];
const YEARS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'תואר שני'];

// 8 ההרגלים שעליהם מחושבת ההתאמה.
// scale = סולם 1-5, choice = בחירה מתוך אפשרויות
const TRAITS = [
  { key: 'clean',   label: 'ניקיון',      icon: '🧹', type: 'scale',  question: 'עד כמה את/ה מסודר/ת?',          low: 'בלגניסט/ית', high: 'מבריק/ה' },
  { key: 'sleep',   label: 'שעת שינה',    icon: '🌙', type: 'choice', question: 'מתי את/ה הולך/ת לישון?',         options: ['מוקדם', 'רגיל', 'מאוחר'] },
  { key: 'guests',  label: 'אורחים',      icon: '👥', type: 'scale',  question: 'כמה את/ה מארח/ת בבית?',          low: 'כמעט אף פעם', high: 'כל הזמן' },
  { key: 'noise',   label: 'רעש ומוזיקה', icon: '🎵', type: 'scale',  question: 'כמה רעש את/ה עושה בבית?',        low: 'שקט מוחלט', high: 'מוזיקה בפול' },
  { key: 'smoking', label: 'עישון',       icon: '🚭', type: 'choice', question: 'האם את/ה מעשן/ת?',              options: ['לא', 'רק בחוץ', 'כן'] },
  { key: 'pets',    label: 'בעלי חיים',   icon: '🐾', type: 'choice', question: 'מה לגבי בעלי חיים בדירה?',       options: ['לא רוצה', 'בסדר איתי', 'יש לי'] },
  { key: 'kosher',  label: 'מטבח כשר',    icon: '🍽️', type: 'choice', question: 'האם המטבח צריך להיות כשר?',      options: ['כן', 'לא'] },
  { key: 'shabbat', label: 'שמירת שבת',   icon: '🕯️', type: 'choice', question: 'שמירת שבת בדירה?',              options: ['כן', 'לא'] }
];

// רמות החשיבות. 'must' (חובה) לא נכנס לציון - הוא תנאי סינון
const IMPORTANCE = [
  { value: '0', label: 'לא חשוב' },
  { value: '1', label: 'קצת' },
  { value: '3', label: 'חשוב' },
  { value: 'must', label: 'חובה' }
];

// עוזרים קצרים ליצירת אובייקטים של הרגלים וחשיבות, לפי סדר TRAITS
function habits(clean, sleep, guests, noise, smoking, pets, kosher, shabbat) {
  return { clean, sleep, guests, noise, smoking, pets, kosher, shabbat };
}
function importance(clean, sleep, guests, noise, smoking, pets, kosher, shabbat) {
  return { clean, sleep, guests, noise, smoking, pets, kosher, shabbat };
}

// מועמדים לדוגמה. likesMe = האם המועמד/ת כבר סימן/ה "מעוניין/ת" במשתמש (סימולציה של צד שני)
const CANDIDATES = [
  { id: 1, firstName: 'מאיה', lastName: 'כהן', age: 22, gender: 'f', faculty: 'מדעי הטבע', year: 'ב׳',
    about: 'לומדת מדעי המחשב, אוהבת לבשל ועובדת במשמרות ערב. מחפשת דירה רגועה.',
    budgetMin: 1500, budgetMax: 2000, hoods: ['d', 'ramot'], moveIn: '2027-02-10', genderPref: 'f',
    habits: habits(5, 'מאוחר', 3, 4, 'לא', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('3', '1', '3', '0', '0', '0', '0', '0'),
    phone: '050-1234567', likesMe: true },

  { id: 2, firstName: 'שירה', lastName: 'לוי', age: 23, gender: 'f', faculty: 'מדעי הטבע', year: 'ג׳',
    about: 'סטודנטית לביולוגיה, שקטה ומסודרת, קמה מוקדם לניסויים במעבדה.',
    budgetMin: 1300, budgetMax: 1800, hoods: ['d', 'bet'], moveIn: '2027-01-20', genderPref: 'f',
    habits: habits(4, 'רגיל', 1, 2, 'לא', 'לא רוצה', 'לא', 'לא'),
    importance: importance('3', '1', '3', '3', '3', '0', '0', '0'),
    phone: '052-2345678', likesMe: true },

  { id: 3, firstName: 'ליה', lastName: 'מזרחי', age: 21, gender: 'f', faculty: 'מדעי הרוח והחברה', year: 'א׳',
    about: 'שנה ראשונה בפסיכולוגיה, חברותית ואוהבת ערבי סרטים בסלון.',
    budgetMin: 1400, budgetMax: 1700, hoods: ['vav'], moveIn: '2027-02-01', genderPref: 'any',
    habits: habits(3, 'מאוחר', 4, 4, 'לא', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('1', '3', '1', '1', '0', '0', '0', '0'),
    phone: '054-3456789', likesMe: false },

  { id: 4, firstName: 'דן', lastName: 'פרץ', age: 23, gender: 'm', faculty: 'הנדסה', year: 'ג׳',
    about: 'הנדסת חשמל, מנגן בגיטרה.',
    budgetMin: 1400, budgetMax: 1900, hoods: ['d'], moveIn: '2027-02-01', genderPref: 'any',
    habits: habits(4, 'מאוחר', 2, 3, 'כן', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('3', '3', '1', '1', '0', '0', '0', '0'),
    phone: '050-4567890', likesMe: false },

  { id: 5, firstName: 'רוני', lastName: 'אברהם', age: 24, gender: 'f', faculty: 'ניהול', year: 'ד׳',
    about: 'הנדסת תעשייה וניהול, עובדת חצי משרה.',
    budgetMin: 1500, budgetMax: 1900, hoods: ['d'], moveIn: '2027-02-15', genderPref: 'f',
    habits: habits(4, 'מאוחר', 2, 3, 'כן', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('3', '1', '1', '1', '0', '0', '0', '0'),
    phone: '052-5678901', likesMe: true },

  { id: 6, firstName: 'נגה', lastName: 'שמעוני', age: 22, gender: 'f', faculty: 'מדעי הבריאות', year: 'ב׳',
    about: 'סיעוד, עובדת במשמרות בסורוקה.',
    budgetMin: 2200, budgetMax: 2800, hoods: ['d'], moveIn: '2027-02-01', genderPref: 'f',
    habits: habits(5, 'מוקדם', 1, 1, 'לא', 'לא רוצה', 'לא', 'לא'),
    importance: importance('3', '3', '3', '3', '0', '0', '0', '0'),
    phone: '054-6789012', likesMe: false },

  { id: 7, firstName: 'טל', lastName: 'ביטון', age: 25, gender: 'f', faculty: 'הנדסה', year: 'תואר שני',
    about: 'תואר שני בהנדסת חומרים, אוהבת את העיר העתיקה.',
    budgetMin: 1200, budgetMax: 1600, hoods: ['old'], moveIn: '2027-02-01', genderPref: 'any',
    habits: habits(4, 'רגיל', 2, 2, 'לא', 'יש לי', 'לא', 'לא'),
    importance: importance('1', '1', '1', '1', '0', '1', '0', '0'),
    phone: '050-7890123', likesMe: false },

  { id: 8, firstName: 'יעל', lastName: 'גבאי', age: 22, gender: 'f', faculty: 'הנדסה', year: 'ב׳',
    about: 'הנדסת תוכנה, ערה בלילות ושקטה בבוקר.',
    budgetMin: 1400, budgetMax: 1800, hoods: ['vav', 'd'], moveIn: '2027-01-25', genderPref: 'f',
    habits: habits(3, 'מאוחר', 2, 3, 'לא', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('1', '3', '1', '1', '3', '0', '0', '0'),
    phone: '052-8901234', likesMe: false },

  { id: 9, firstName: 'הדר', lastName: 'נחום', age: 23, gender: 'f', faculty: 'מדעי הטבע', year: 'ג׳',
    about: 'גרה עם הכלבה שלי, לולה. מחפשת שותפות שאוהבות חיות.',
    budgetMin: 1600, budgetMax: 2100, hoods: ['d'], moveIn: '2027-02-05', genderPref: 'any',
    habits: habits(2, 'מוקדם', 4, 4, 'לא', 'יש לי', 'לא', 'לא'),
    importance: importance('1', '3', '0', '1', '0', '3', '0', '0'),
    phone: '054-9012345', likesMe: true },

  { id: 10, firstName: 'עדי', lastName: 'רוזן', age: 21, gender: 'f', faculty: 'ניהול', year: 'א׳',
    about: 'מתחילה ללמוד בסמסטר הקיץ.',
    budgetMin: 1400, budgetMax: 1800, hoods: ['d'], moveIn: '2027-07-01', genderPref: 'f',
    habits: habits(4, 'מאוחר', 2, 3, 'לא', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('3', '3', '1', '1', '0', '0', '0', '0'),
    phone: '050-0123456', likesMe: false },

  { id: 11, firstName: 'אור', lastName: 'דהן', age: 24, gender: 'm', faculty: 'מדעי הרוח והחברה', year: 'ד׳',
    about: 'כלכלה, אוהב לבשל לכולם.',
    budgetMin: 1400, budgetMax: 1900, hoods: ['vav'], moveIn: '2027-02-01', genderPref: 'any',
    habits: habits(3, 'רגיל', 3, 3, 'לא', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('1', '1', '1', '1', '0', '0', '0', '0'),
    phone: '052-1122334', likesMe: false },

  { id: 12, firstName: 'מיכל', lastName: 'אזולאי', age: 26, gender: 'f', faculty: 'ניהול', year: 'תואר שני',
    about: 'MBA, עובדת מהבית, מקפידה על כשרות.',
    budgetMin: 1500, budgetMax: 1900, hoods: ['vav'], moveIn: '2027-02-20', genderPref: 'f',
    habits: habits(5, 'רגיל', 2, 2, 'לא', 'לא רוצה', 'כן', 'לא'),
    importance: importance('3', '1', '3', '3', '3', '1', '3', '0'),
    phone: '054-2233445', likesMe: false },

  { id: 13, firstName: 'נוי', lastName: 'עמר', age: 22, gender: 'f', faculty: 'מדעי הרוח והחברה', year: 'ב׳',
    about: 'עבודה סוציאלית, מסודרת וחובבת לילה.',
    budgetMin: 1400, budgetMax: 1900, hoods: ['d'], moveIn: '2027-02-01', genderPref: 'any',
    habits: habits(4, 'מאוחר', 3, 3, 'לא', 'בסדר איתי', 'לא', 'לא'),
    importance: importance('3', '3', '1', '0', '3', '0', '0', '0'),
    phone: '050-3344556', likesMe: true }
];

// משתמש ופרופיל לדוגמה - לכפתור "כניסה מהירה" בעמוד הכניסה
const DEMO_USER = {
  firstName: 'נועה', lastName: 'ישראלי', email: 'noa@example.com', phone: '050-9998887', password: 'demo123'
};

const DEMO_PROFILE = {
  firstName: 'נועה', age: 22, gender: 'f', faculty: 'הנדסה', year: 'ב׳',
  about: 'סטודנטית להנדסה, מסודרת וחיה בלילה.',
  budgetMin: 1400, budgetMax: 1900, hoods: ['d', 'vav'], moveIn: '2027-02-01', genderPref: 'f',
  habits: habits(4, 'מאוחר', 2, 3, 'לא', 'בסדר איתי', 'לא', 'לא'),
  importance: importance('3', '3', '1', '1', 'must', '0', '0', '0')
};
