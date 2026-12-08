// match.js - אלגוריתם ההתאמה: השירות המרכזי של האפליקציה.
// בחלק ג' החישוב יעבור לשרת; כרגע הוא רץ בדפדפן על נתוני הדמה.

const MAX_DAYS_APART = 45;  // הפרש מקסימלי בין תאריכי כניסה
const MIN_SCORE = 40;       // מתחת לציון הזה לא מציגים מועמד

// דמיון בין שתי תשובות על הרגל אחד: מספר בין 0 ל-1
function similarity(trait, a, b) {
  if (trait.type === 'scale') {
    return 1 - Math.abs(a - b) / 4; // למשל 4 מול 5 = 0.75
  }
  return a === b ? 1 : 0;
}

// המשקל של רמת חשיבות. "חובה" שווה 0 כאן כי הוא נבדק כסינון
function weightOf(importance) {
  return importance === 'must' ? 0 : Number(importance);
}

// מקבלת שני תאריכים ומחזירה כמה ימים יש ביניהם (תמיד מספר חיובי)
function daysBetween(date1, date2) {
  const ms = Math.abs(new Date(date1) - new Date(date2));
  return ms / (1000 * 60 * 60 * 24);
}

// סינון קשיח: האם בכלל אפשר לגור יחד?
function passesFilters(me, other) {
  const budgetOverlap = me.budgetMin <= other.budgetMax && other.budgetMin <= me.budgetMax;
  const commonHood = me.hoods.some(hood => other.hoods.includes(hood));
  const datesClose = daysBetween(me.moveIn, other.moveIn) <= MAX_DAYS_APART;

  // העדפת מגדר צריכה להתאים לשני הכיוונים
  const genderOk =
    (me.genderPref === 'any' || me.genderPref === other.gender) &&
    (other.genderPref === 'any' || other.genderPref === me.gender);

  // כל הרגל שאחד מהשניים סימן "חובה" חייב להיות זהה
  const mustOk = TRAITS.every(trait => {
    const isMust = me.importance[trait.key] === 'must' || other.importance[trait.key] === 'must';
    return !isMust || me.habits[trait.key] === other.habits[trait.key];
  });

  return budgetOverlap && commonHood && datesClose && genderOk && mustOk;
}

// ציון חד-כיווני: כמה "other" מתאים למה שחשוב ל-"me" (0 עד 1)
function oneWayScore(me, other) {
  let sum = 0;
  let totalWeight = 0;
  TRAITS.forEach(trait => {
    const weight = weightOf(me.importance[trait.key]);
    sum += weight * similarity(trait, me.habits[trait.key], other.habits[trait.key]);
    totalWeight += weight;
  });
  return totalWeight === 0 ? 0 : sum / totalWeight;
}

// ציון הדדי 0-100: ממוצע גיאומטרי של שני הכיוונים
function matchScore(a, b) {
  return Math.round(100 * Math.sqrt(oneWayScore(a, b) * oneWayScore(b, a)));
}

// מילה ומחלקת CSS לפי הציון
function scoreLevel(score) {
  if (score >= 80) return { label: 'התאמה גבוהה', cls: 'high' };
  if (score >= 60) return { label: 'התאמה טובה', cls: 'mid' };
  return { label: 'התאמה חלקית', cls: 'low' };
}

// מקבלת הרגל וערך ומחזירה טקסט לתצוגה: בסולם "4/5", בבחירה את הערך עצמו
function valueText(trait, value) {
  return trait.type === 'scale' ? `${value}/5` : value;
}

// הסבר במילים: עד 3 נקודות התאמה ונקודה אחת של "שימו לב"
function explainMatch(me, other) {
  const details = TRAITS.map(trait => ({
    trait,
    // הרגל "חובה" שמתאים הוא סיבה חזקה במיוחד, לכן מקבל משקל גבוה לדירוג ההסבר
    weight: me.importance[trait.key] === 'must' ? 5 : weightOf(me.importance[trait.key]),
    sim: similarity(trait, me.habits[trait.key], other.habits[trait.key])
  }));

  const reasons = details
    .filter(d => d.sim === 1 && d.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2)
    .map(d => `${d.trait.icon} ${d.trait.label}: שניכם ${valueText(d.trait, me.habits[d.trait.key])}`);

  const commonHood = me.hoods.find(hood => other.hoods.includes(hood));
  reasons.push(`📍 ${HOODS[commonHood]}`);

  // ההרגל החשוב עם הפער הגדול ביותר
  const worst = details
    .filter(d => d.sim < 1 && d.weight > 0)
    .sort((a, b) => b.weight * (1 - b.sim) - a.weight * (1 - a.sim))[0];

  const warning = worst
    ? `${worst.trait.label}: אצלך ${valueText(worst.trait, me.habits[worst.trait.key])}, ` +
      `אצל ${other.firstName} ${valueText(worst.trait, other.habits[worst.trait.key])}`
    : null;

  return { reasons, warning };
}

// הפונקציה הראשית: רשימת ההתאמות של פרופיל, ממוינת מהגבוה לנמוך
function getMatches(profile) {
  return CANDIDATES
    .filter(candidate => passesFilters(profile, candidate))
    .map(candidate => {
      const explanation = explainMatch(profile, candidate);
      return {
        candidate,
        score: matchScore(profile, candidate),
        reasons: explanation.reasons,
        warning: explanation.warning
      };
    })
    .filter(match => match.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score);
}

// מקבלת מספר ומנסחת נכון יחיד ורבים: "מועמד/ת אחד/ת" או "3 מועמדים"
function candidatesText(count) {
  return count === 1 ? 'מועמד/ת אחד/ת' : `${count} מועמדים`;
}

// כשאין תוצאות: בודק אילו שינויים קטנים בפרופיל יוסיפו מועמדים
function suggestRelaxations(profile) {
  const baseCount = getMatches(profile).length;
  const suggestions = [];

  const newMax = profile.budgetMax + 200;
  const budgetGain = getMatches({ ...profile, budgetMax: newMax }).length - baseCount;
  if (budgetGain > 0) {
    suggestions.push({
      text: `הגדלת התקציב המקסימלי ל-${newMax} ₪ תוסיף ${candidatesText(budgetGain)}`,
      change: { budgetMax: newMax }
    });
  }

  Object.keys(HOODS)
    .filter(hood => !profile.hoods.includes(hood))
    .forEach(hood => {
      const hoods = [...profile.hoods, hood];
      const gain = getMatches({ ...profile, hoods }).length - baseCount;
      if (gain > 0) {
        suggestions.push({ text: `הוספת ${HOODS[hood]} תוסיף ${candidatesText(gain)}`, change: { hoods } });
      }
    });

  return suggestions.slice(0, 3);
}
