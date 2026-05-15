import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        await dbConnect();
        const user = await User.findOne({ email: credentials.email.toLowerCase().trim() });
        if (!user) return null;

        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;

        // Update streak on login
        const today = new Date().toDateString();
        const last  = user.lastActiveDate ? new Date(user.lastActiveDate).toDateString() : null;
        const yest  = new Date(Date.now() - 86400000).toDateString();
        let streak  = user.streak;
        if (last !== today) {
          streak = last === yest ? streak + 1 : 1;
          await User.findByIdAndUpdate(user._id, { streak, lastActiveDate: new Date() });
        }

        return {
          id:                 user._id.toString(),
          email:              user.email,
          name:               user.name,
          currentStanzaIndex: user.currentStanzaIndex,
          preferredLang:      user.preferredLang,
          xp:                 user.xp,
          streak,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) Object.assign(token, {
        id: user.id, currentStanzaIndex: user.currentStanzaIndex,
        preferredLang: user.preferredLang, xp: user.xp, streak: user.streak,
      });
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) Object.assign(session.user, {
        id: token.id, currentStanzaIndex: token.currentStanzaIndex,
        preferredLang: token.preferredLang, xp: token.xp, streak: token.streak,
      });
      return session;
    },
  },
  session: { strategy: 'jwt' },
  pages:   { signIn: '/login' },
  secret:  process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
