// Chains do not publish categories, so products are sorted by keywords in their Hebrew name.
export const CATEGORIES = [
  { id: 'dairy', words: ['חלב', 'גבינ', 'יוגורט', 'קוטג', 'שמנת', 'חמאה', 'לבן', 'ביצים', 'מעדן', 'בולגרית', 'לאבנה'] },
  { id: 'bakery', words: ['לחם', 'פית', 'חלה', 'לחמני', 'בגט', 'טורטיה', 'קרקר'] },
  { id: 'produce', words: ['עגבני', 'מלפפו', 'תפוח', 'בננ', 'בצל', 'תפו"א', 'תפוחי אדמה', 'גזר', 'פלפל', 'אבוקדו', 'לימון', 'חסה', 'תפוז', 'ענבים', 'קישוא'] },
  { id: 'meat', words: ['עוף', 'בקר', 'שניצל', 'טחון', 'הודו', 'נקניק', 'פרגית', 'כרעיים', 'סלמון', 'דג'] },
  { id: 'frozen', words: ['קפוא', 'גלידה', 'בורקס', 'אפונה'] },
  { id: 'drinks', words: ['מים', 'קולה', 'מיץ', 'בירה', 'יין', 'סודה', 'משקה', 'ענבים טבעי', 'תרכיז'] },
  { id: 'snacks', words: ['ביסלי', 'במבה', 'שוקולד', 'עוגיות', 'חטיף', 'וופל', 'צ\'יפס', 'פופקורן', 'בוטנים', 'עוגה'] },
  { id: 'pantry', words: ['פסטה', 'ספגטי', 'אורז', 'קמח', 'סוכר', 'שמן', 'טונה', 'רסק', 'קפה', 'תה', 'מלח', 'דבש', 'ממרח', 'טחינה', 'קורנפלקס', 'דגני', 'שימורי', 'עדשים', 'חומוס', 'פתיתים', 'קטשופ', 'מיונז'] },
  { id: 'baby', words: ['חיתול', 'מטרנה', 'תינוק', 'מוצץ'] },
  { id: 'home', words: ['נוזל', 'אקונומיקה', 'סבון', 'נייר טואלט', 'מגבונ', 'כביסה', 'שמפו', 'מרכך', 'משחת שיניים', 'ניילון', 'שקיות', 'מטליות', 'דאודורנט'] },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'] | 'other';

/** the keyword that appears earliest wins: Hebrew names start with the head noun ("נוזל כלים לימון" is soap, not fruit) */
export function categorize(name: string): CategoryId {
  let best: CategoryId = 'other', at = Infinity;
  for (const c of CATEGORIES) for (const w of c.words) {
    const i = name.indexOf(w);
    if (i >= 0 && i < at) { at = i; best = c.id; }
  }
  return best;
}
