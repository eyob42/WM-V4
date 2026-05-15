'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';

export default function LoginPage() {
  const router    = useRouter();
  const { lang }  = useStore();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await signIn('credentials', {
      email: form.email, password: form.password, redirect: false,
    });
    setLoading(false);
    if (res?.error) setError('Invalid email or password.');
    else router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-[360px] animate-slide-up">

        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="text-gold text-3xl block mb-3 animate-glow">☩</Link>
          <h1 className="font-serif text-[26px] font-bold text-cream">{t('sign_in', lang)}</h1>
          <p className="text-[12px] text-[var(--muted)] mt-1">ውዳሴ ማርያም V4</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[10px] font-mono tracking-widest text-[var(--muted)] uppercase mb-1.5">
              {t('email', lang)}
            </label>
            <input
              type="email" required autoComplete="email"
              value={form.email}
              onChange={e => setForm(f => ({...f, email: e.target.value}))}
              className="w-full bg-dark2 border border-[var(--border2)] rounded-[10px] px-4 py-3 text-[14px] text-cream placeholder:text-[var(--muted)] focus:border-[rgba(212,168,83,0.5)] transition-colors"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono tracking-widest text-[var(--muted)] uppercase mb-1.5">
              {t('password', lang)}
            </label>
            <input
              type="password" required autoComplete="current-password"
              value={form.password}
              onChange={e => setForm(f => ({...f, password: e.target.value}))}
              className="w-full bg-dark2 border border-[var(--border2)] rounded-[10px] px-4 py-3 text-[14px] text-cream placeholder:text-[var(--muted)] focus:border-[rgba(212,168,83,0.5)] transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-[rgba(224,92,75,0.1)] border border-[rgba(224,92,75,0.3)] rounded-[8px] px-3 py-2 text-[12px] text-red2">
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full bg-gold text-black rounded-full py-3 text-[13px] font-semibold hover:opacity-90 transition-all disabled:opacity-50 mt-2"
          >
            {loading ? t('loading', lang) : t('sign_in', lang)}
          </button>
        </form>

        <p className="text-center text-[12px] text-[var(--muted)] mt-5">
          {t('no_account', lang)}{' '}
          <Link href="/register" className="text-gold hover:underline">{t('register_link', lang)}</Link>
        </p>
      </div>
    </div>
  );
}
