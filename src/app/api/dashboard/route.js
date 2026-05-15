import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import ReviewCard from '@/lib/models/ReviewCard';
import { STANZA_SEQUENCE, getLevelLabel, TOTAL_STANZAS } from '@/lib/stanzaSequence';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response('Unauthorized', { status: 401 });

    await dbConnect();
    const user = await User.findById(session.user.id).lean();
    if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

    const now = new Date();

    // Cards due today (practice + mastery)
    const dueCards = await ReviewCard.find({
      userId:         user._id,
      nextReviewDate: { $lte: now },
      phase:          { $in: ['practice', 'mastery'] },
    }).lean();

    // Mastered count
    const masteredCount = await ReviewCard.countDocuments({
      userId: user._id, phase: 'mastery',
    });

    // Current stanza
    const currentId = STANZA_SEQUENCE[user.currentStanzaIndex] ?? null;
    const currentVerse = currentId ? WUDASE_MARYAM_SEED.find(s => s.id === currentId) : null;

    // Due stanzas with verse info (max 5 shown)
    const dueWithVerses = dueCards.slice(0, 5).map(card => {
      const verse = WUDASE_MARYAM_SEED.find(s => s.id === card.stanzaId);
      return {
        stanzaId: card.stanzaId,
        phase:    card.phase,
        title:    verse?.title   ?? card.stanzaId,
        amharic:  verse?.amharic ?? '',
      };
    });

    return Response.json({
      name:               user.name,
      level:              user.currentStanzaIndex + 1,
      currentStanzaIndex: user.currentStanzaIndex,
      levelLabel:         getLevelLabel(user.currentStanzaIndex),
      currentStanza: currentVerse ? {
        id:           currentVerse.id,
        title:        currentVerse.title,
        amharic:      currentVerse.amharic,
        dayOfWeek:    currentVerse.dayOfWeek,
        stanzaNumber: currentVerse.stanzaNumber,
      } : null,
      xp:           user.xp,
      streak:       user.streak,
      mastered:     masteredCount,
      dueToday:     dueCards.length,
      dueStanzas:   dueWithVerses,
      totalStanzas: TOTAL_STANZAS,
      progressPct:  Math.round((user.currentStanzaIndex / TOTAL_STANZAS) * 100),
      preferredLang:user.preferredLang,
    });
  } catch (err) {
    console.error('Dashboard API:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
