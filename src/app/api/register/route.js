import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function POST(req) {
  try {
    const { email, password, name, preferredLang } = await req.json();
    if (!email || !password || !name)
      return Response.json({ error: 'All fields are required' }, { status: 400 });
    if (password.length < 6)
      return Response.json({ error: 'Password must be at least 6 characters' }, { status: 400 });

    await dbConnect();
    if (await User.findOne({ email: email.toLowerCase() }))
      return Response.json({ error: 'Email already registered' }, { status: 409 });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      name: name.trim(),
      preferredLang: preferredLang || 'amharic',
      lastActiveDate: new Date(),
      streak: 1,
    });

    return Response.json({
      success: true,
      user: { id: user._id.toString(), email: user.email, name: user.name },
    }, { status: 201 });
  } catch (err) {
    console.error('Register:', err);
    return Response.json({ error: 'Registration failed' }, { status: 500 });
  }
}
