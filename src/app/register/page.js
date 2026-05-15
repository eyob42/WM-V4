'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';

export default function RegisterPage() {
  const router   = useRouter();
  const { lang, setLang } = useStore();
  const [form, setForm]     = useState({ name:'', email:'', password:'', preferredLang:'amharic' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) { setError(data.error); setLoading(false); return; }

    // Auto sign-in after register
    await signIn('credentials', {
      email: form.email, password: form.password, redirect: false,
    });
    setLang(form.preferredLang);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[380px] animate-slide-up">

        <div className="text-center mb-7">
          <Link href="/" className="text-gold text-3xl block mb-3 animate-glow">☩</Link>
          <h1 className="font-serif text-[24px] font-bold text-cream">{t('sign_up', lang)}</h1>
          <p className="text-[12px] text-[var(--muted)] mt-1">ውዳሴ ማርያም V4</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Name */}
          <div>
            <label className="block text-[10px] font-mono tracking-widest text-[var(--muted)] uppercase mb-1.5">{t('name', lang)}</label>
            <input type="text" required value={form.name}
              onChange={e => setForm(f=>({...f, name: e.target.value}))}
              className="w-full bg-dark2 border border-[var(--border2)] rounded-[10px] px-4 py-3 text-[14px] text-cream placeholder:text-[var(--muted)] focus:border-[rgba(212,168,83,0.5)] transition-colors"
              placeholder="Your name"
            />
          </div>
          {/* Email */}
          <div>
            <label className="block text-[10px] font-mono tracking-widest text-[var(--muted)] uppercase mb-1.5">{t('email', lang)}</label>
            <input type="email" required value={form.email}
              onChange={e => setForm(f=>({...f, email: e.target.value}))}
              className="w-full bg-dark2 border border-[var(--border2)] rounded-[10px] px-4 py-3 text-[14px] text-cream placeholder:text-[var(--muted)] focus:border-[rgba(212,168,83,0.5)] transition-colors"
              placeholder="you@example.com"
            />
          </div>
          {/* Password */}
          <div>
            <label className="block text-[10px] font-mono tracking-widest text-[var(--muted)] uppercase mb-1.5">{t('password', lang)}</label>
            <input type="password" required minLength={6} value={form.password}
              onChange={e => setForm(f=>({...f, password: e.target.value}))}
              className="w-full bg-dark2 border border-[var(--border2)] rounded-[10px] px-4 py-3 text-[14px] text-cream placeholder:text-[var(--muted)] focus:border-[rgba(212,168,83,0.5)] transition-colors"
              placeholder="Min 6 characters"
            />
          </div>

          {/* Language preference */}
          <div>
            <label className="block text-[10px] font-mono tracking-widest text-[var(--muted)] uppercase mb-1.5">
              {t('language_label', lang)}
            </label>
            <div className="flex bg-dark3 border border-[var(--border)] rounded-[10px] p-1 gap-1">
              {[
                { val:'amharic', label:'አማርኛ' },
                { val:'english', label:'English' },
                { val:'both',    label:'Both' },
              ].map(({ val, label }) => (
                <button key={val} type="button"
                  onClick={() => setForm(f=>({...f, preferredLang: val}))}
                  className={`flex-1 py-2 rounded-[8px] text-[11px] font-medium transition-all
                    ${form.preferredLang === val
                      ? 'bg-dark2 text-gold border border-[rgba(212,168,83,0.25)]'
                      : 'text-[var(--muted)] hover:text-cream'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-[var(--muted)] mt-1 px-1">You can change this later in Settings.</p>
          </div>

          {error && (
            <div className="bg-[rgba(224,92,75,0.1)] border border-[rgba(224,92,75,0.3)] rounded-[8px] px-3 py-2 text-[12px] text-red2">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-gold text-black rounded-full py-3 text-[13px] font-semibold hover:opacity-90 transition-all disabled:opacity-50 mt-1"
          >
            {loading ? t('loading', lang) : t('sign_up', lang)}
          </button>
        </form>

        <p className="text-center text-[12px] text-[var(--muted)] mt-5">
          {t('have_account', lang)}{' '}
          <Link href="/login" className="text-gold hover:underline">{t('login_link', lang)}</Link>
        </p>
      </div>
    </div>
  );
}
