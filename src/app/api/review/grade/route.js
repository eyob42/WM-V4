import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongodb';
import ReviewCard from '@/lib/models/ReviewCard';
import { calculateSRS, nextReviewDate } from '@/lib/srs';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response('Unauthorized', { status: 401 });

    const { stanzaId, grade } = await req.json();
    if (!stanzaId || !grade)
      return Response.json({ error: 'stanzaId and grade are required' }, { status: 400 });
    if (!['perfect', 'minor', 'failed'].includes(grade))
      return Response.json({ error: 'grade must be perfect, minor, or failed' }, { status: 400 });

    await dbConnect();

    const card = await ReviewCard.findOne({ userId: session.user.id, stanzaId });
    if (!card) return Response.json({ error: 'Review card not found' }, { status: 404 });

    const result = calculateSRS(card, grade);
    const dueDate = grade === 'perfect' ? nextReviewDate(result.interval) : new Date();

    card.phase          = result.phase;
    card.interval       = result.interval;
    card.repetitions    = result.repetitions;
    card.easeFactor     = result.easeFactor;
    card.lastScore      = grade;
    card.nextReviewDate = dueDate;
    if (grade === 'failed') card.failCount = (card.failCount ?? 0) + 1;

    await card.save();

    return Response.json({
      success:    true,
      phase:      result.phase,
      interval:   result.interval,
      nextReview: dueDate,
    });
  } catch (err) {
    console.error('Review grade:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
