import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongodb';
import ReviewCard from '@/lib/models/ReviewCard';
import User from '@/lib/models/User';
import { STANZA_SEQUENCE } from '@/lib/stanzaSequence';

// POST — Called once when user starts their review session.
// Creates ReviewCards for stanzas that have been learned
// but don't have a card yet (shouldn't normally happen,
// but this is a safety net).
export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response('Unauthorized', { status: 401 });

    await dbConnect();
    const user = await User.findById(session.user.id).lean();
    if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

    // Find all stanzas the user has already passed (index < currentStanzaIndex)
    const learnedIds = STANZA_SEQUENCE.slice(0, user.currentStanzaIndex);
    if (learnedIds.length === 0) return Response.json({ created: 0 });

    // Find which ones already have cards
    const existing = await ReviewCard.find({
      userId:   user._id,
      stanzaId: { $in: learnedIds },
    }).lean();
    const existingIds = new Set(existing.map(c => c.stanzaId));

    // Create missing ones
    const missing = learnedIds.filter(id => !existingIds.has(id));
    if (missing.length > 0) {
      const docs = missing.map(stanzaId => ({
        userId:         user._id,
        stanzaId,
        phase:          'practice',
        interval:       1,
        repetitions:    0,
        easeFactor:     2.5,
        nextReviewDate: new Date(),
        lastScore:      'none',
      }));
      await ReviewCard.insertMany(docs, { ordered: false });
    }

    return Response.json({ created: missing.length });
  } catch (err) {
    console.error('Review initialize:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
