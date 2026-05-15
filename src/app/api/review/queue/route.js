import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongodb';
import ReviewCard from '@/lib/models/ReviewCard';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response('Unauthorized', { status: 401 });

    await dbConnect();

    // Only read — never write in a GET
    const now = new Date();
    const cards = await ReviewCard.find({
      userId:         session.user.id,
      nextReviewDate: { $lte: now },
      phase:          { $in: ['practice', 'mastery'] },
    })
      .sort({ nextReviewDate: 1 }) // oldest due first
      .limit(15)                   // max 15 per day
      .lean();

    // Attach verse data to each card
    const enriched = cards.map(card => {
      const verse = WUDASE_MARYAM_SEED.find(s => s.id === card.stanzaId);
      return {
        cardId:       card._id.toString(),
        stanzaId:     card.stanzaId,
        phase:        card.phase,
        repetitions:  card.repetitions,
        lastScore:    card.lastScore,
        // Verse data — Ge'ez is what they must recall
        title:        verse?.title       ?? card.stanzaId,
        description:  verse?.description ?? '',  // Ge'ez body — the memorized text
        amharic:      verse?.amharic     ?? '',
        english:      verse?.english     ?? '',
        dayOfWeek:    verse?.dayOfWeek   ?? '',
        stanzaNumber: verse?.stanzaNumber ?? 0,
      };
    });

    return Response.json({ cards: enriched, total: enriched.length });
  } catch (err) {
    console.error('Review queue:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
