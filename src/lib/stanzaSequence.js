/** THE SOURCE OF TRUTH — 64 stanzas in liturgical sequence. Never reorder. */
export const STANZA_SEQUENCE = [
  'mon-01','mon-02','mon-03','mon-04','mon-05','mon-06','mon-07','mon-08','mon-09',
  'tue-01','tue-02','tue-03','tue-04','tue-05','tue-06','tue-07','tue-08',
  'tue-09','tue-10','tue-11','tue-12','tue-13','tue-14','tue-15',
  'wed-01','wed-02','wed-03','wed-04','wed-05','wed-06','wed-07','wed-08',
  'thu-01','thu-02','thu-03','thu-04','thu-05','thu-06','thu-07',
  'fri-01','fri-02','fri-03','fri-04','fri-05','fri-06',
  'sat-01','sat-02','sat-03','sat-04','sat-05','sat-06','sat-07','sat-08','sat-09','sat-10',
  'sun-01','sun-02','sun-03','sun-04','sun-05','sun-06','sun-07','sun-08','sun-09',
];

export const TOTAL_STANZAS = STANZA_SEQUENCE.length; // 64

const DAY_NAMES = {
  mon: { en: 'Monday',    am: 'ሰኞ' },
  tue: { en: 'Tuesday',   am: 'ማክሰኞ' },
  wed: { en: 'Wednesday', am: 'ረቡዕ' },
  thu: { en: 'Thursday',  am: 'ሐሙስ' },
  fri: { en: 'Friday',    am: 'አርብ' },
  sat: { en: 'Saturday',  am: 'ቅዳሜ' },
  sun: { en: 'Sunday',    am: 'እሑድ' },
};

export function getStanzaIdAt(index) {
  return STANZA_SEQUENCE[index] ?? null;
}

export function getLevelLabel(index, lang = 'en') {
  const id = STANZA_SEQUENCE[index];
  if (!id) return lang === 'am' ? 'ተጠናቅቋል' : 'Complete';
  const [day, num] = id.split('-');
  const dayInfo = DAY_NAMES[day];
  const num_int = parseInt(num, 10);
  if (lang === 'am') {
    return `ደረጃ ${index + 1} — ${dayInfo.am}፣ ምስጋና ${num_int}`;
  }
  return `Level ${index + 1} — ${dayInfo.en}, Stanza ${num_int}`;
}

export function getDayInfo(stanzaId) {
  const [day] = stanzaId.split('-');
  return DAY_NAMES[day] ?? { en: 'Unknown', am: 'ያልታወቀ' };
}
