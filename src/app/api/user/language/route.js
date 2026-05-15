import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response('Unauthorized', { status: 401 });

    const { lang } = await req.json();
    if (!['amharic', 'english', 'both'].includes(lang))
      return Response.json({ error: 'Invalid language' }, { status: 400 });

    await dbConnect();
    await User.findByIdAndUpdate(session.user.id, { preferredLang: lang });

    return Response.json({ success: true, lang });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
