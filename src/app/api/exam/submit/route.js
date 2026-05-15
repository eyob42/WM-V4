import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import ReviewCard from '@/lib/models/ReviewCard';
import ExamAttempt from '@/lib/models/ExamAttempt';
import { calculateSimilarity, findWrongPhrases } from '@/lib/similarity';
import { nextReviewDate } from '@/lib/srs';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';
import { STANZA_SEQUENCE } from '@/lib/stanzaSequence';

const PASS_THRESHOLD = 95;
const XP_PER_PASS    = 50;

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response('Unauthorized', { status: 401 });

    const { stanzaId, userInput } = await req.json();
    if (!stanzaId || userInput === undefined)
      return Response.json({ error: 'stanzaId and userInput required' }, { status: 400 });

    // ── 1. Find the verse (Ge'ez description is what they must recall) ──
    const verse = WUDASE_MARYAM_SEED.find(s => s.id === stanzaId);
    if (!verse) return Response.json({ error: 'Stanza not found' }, { status: 404 });

    await dbConnect();

    // ── 2. Verify this is actually the user's current stanza ──
    const user = await User.findById(session.user.id);
    if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

    const expectedId = STANZA_SEQUENCE[user.currentStanzaIndex];
    if (stanzaId !== expectedId) {
      return Response.json(
        { error: 'This is not your current stanza. You cannot skip levels.' },
        { status: 403 }
      );
    }

    // ── 3. Run similarity check SERVER-SIDE against Ge'ez description ──
    const score       = calculateSimilarity(userInput, verse.description);
    const passed      = score >= PASS_THRESHOLD;
    const wrongPhrases = passed ? [] : findWrongPhrases(userInput, verse.description);

    // ── 4. Save exam attempt log ──
    await ExamAttempt.create({
      userId:      user._id,
      stanzaId,
      passed,
      score,
      userInput:   userInput.slice(0, 2000), // cap storage
      wrongPhrases,
    });

    // ── 5. If passed → advance user level, create ReviewCard ──
    if (passed) {
      const newIndex = user.currentStanzaIndex + 1;
      await User.findByIdAndUpdate(user._id, {
        $inc:  { currentStanzaIndex: 1, xp: XP_PER_PASS },
        $set:  { lastActiveDate: new Date() },
      });

      // Create or update ReviewCard for this stanza (moves to practice)
      await ReviewCard.findOneAndUpdate(
        { userId: user._id, stanzaId },
        {
          phase:          'practice',
          interval:       1,
          repetitions:    0,
          easeFactor:     2.5,
          lastScore:      'perfect',
          nextReviewDate: nextReviewDate(1),
        },
        { upsert: true, new: true }
      );

      return Response.json({
        passed:       true,
        score,
        xpEarned:     XP_PER_PASS,
        newLevel:     newIndex + 1,
        nextStanzaId: STANZA_SEQUENCE[newIndex] ?? null,
        wrongPhrases: [],
      });
    }

    // ── 6. Failed → update fail count on ReviewCard if exists ──
    await ReviewCard.findOneAndUpdate(
      { userId: user._id, stanzaId },
      { $inc: { failCount: 1 }, $set: { weakPhrases: wrongPhrases.map(w => w.correct) } },
      { upsert: false }
    );

    return Response.json({
      passed:      false,
      score,
      wrongPhrases,
    });

  } catch (err) {
    console.error('Exam submit:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
