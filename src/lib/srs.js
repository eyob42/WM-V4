/**
 * Wudase Maryam V4 — SRS Engine
 * Modified SM-2 algorithm tuned for Ge'ez liturgical text.
 * Pure function — zero side effects, fully testable.
 *
 * Grade values: 'perfect' | 'minor' | 'failed'
 * Phase values: 'learning' | 'practice' | 'mastery'
 */

export function calculateSRS(card, grade) {
  // ── FAILED or MINOR → drop back to learning, full reset ──
  if (grade === 'failed' || grade === 'minor') {
    return {
      phase:       'learning',
      interval:    0,
      repetitions: 0,
      easeFactor:  2.5,
      lastScore:   grade,
    };
  }

  // ── PERFECT → advance ──
  const reps = card.repetitions;
  const ef   = card.easeFactor ?? 2.5;
  const prev = card.interval   ?? 0;

  let interval;
  if (reps === 0)      interval = 1;           // first review: tomorrow
  else if (reps === 1) interval = 3;           // second review: 3 days
  else                 interval = Math.round(prev * ef);

  // Hard caps per phase
  const maxInterval = card.phase === 'mastery' ? 14 : 7;
  interval = Math.min(interval, maxInterval);
  interval = Math.max(interval, 1);            // never less than 1 day

  const newEaseFactor  = Math.min(2.5, Math.max(1.3, ef + 0.1));
  const newRepetitions = reps + 1;
  const newPhase       = newRepetitions >= 3 ? 'mastery' : 'practice';

  return {
    phase:       newPhase,
    interval:    interval,
    repetitions: newRepetitions,
    easeFactor:  newEaseFactor,
    lastScore:   'perfect',
  };
}

/** Returns the Date when the next review is due */
export function nextReviewDate(intervalDays) {
  const d = new Date();
  d.setHours(d.getHours() + intervalDays * 24);
  return d;
}
