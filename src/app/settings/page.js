'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import AppShell from '@/components/AppShell';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';

const LANG_OPTIONS = [
  { val:'amharic', label:'አማርኛ', desc:'All meanings in Amharic · Default' },
  { val:'english', label:'English', desc:'All meanings in English' },
  { val:'both',    label:'Both / ሁለቱም', desc:'Show Amharic and English together' },
];

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router  = useRouter();
  const { lang, setLang } = useStore();
  const [selected, setSelected]   = useState(lang);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);

  useEffect(() => { if (status === 'unauthenticated') router.replace('/login'); }, [status, router]);
  useEffect(() => { setSelected(lang); }, [lang]);

  // Live preview stanza
  const preview = WUDASE_MARYAM_SEED[0];
  const previewMeaning = selected === 'english'
    ? preview.english
    : selected === 'both'
    ? `${preview.amharic}\n\n${preview.english}`
    : preview.amharic;

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    setLang(selected);
    try {
      await fetch('/api/user/language', {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ lang: selected }),
      });
    } catch (_) {}
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AppShell>
      <div className="max-w-[600px] mx-auto px-5 py-8">
        <h1 className="font-serif text-[22px] font-bold text-cream mb-1">{t('settings', lang)}</h1>
        <p className="text-[11px] text-[var(--muted)] mb-8 font-mono">Wudase Maryam V4</p>

        {/* Language section */}
        <div className="mb-6">
          <div className="text-[10px] font-mono tracking-[0.2em] text-[var(--muted)] uppercase mb-3">
            {t('language_label', lang)}
          </div>

          <div className="flex flex-col gap-2.5">
            {LANG_OPTIONS.map(({ val, label, desc }) => (
              <button key={val} onClick={() => setSelected(val)}
                className={`flex items-center gap-4 p-4 rounded-[12px] border text-left transition-all
                  ${selected === val
                    ? 'bg-[rgba(212,168,83,0.08)] border-[rgba(212,168,83,0.3)]'
                    : 'bg-dark2 border-[var(--border)] hover:border-[var(--border2)]'}`}
              >
                {/* Radio */}
                <div className={`w-4 h-4 min-w-[16px] rounded-full border-2 flex items-center justify-center
                  ${selected === val ? 'border-gold' : 'border-[var(--muted)]'}`}>
                  {selected === val && <div className="w-2 h-2 rounded-full bg-gold" />}
                </div>
                <div>
                  <div className={`text-[14px] font-medium ${selected === val ? 'text-gold' : 'text-cream'}`}>{label}</div>
                  <div className="text-[11px] text-[var(--muted)]">{desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live preview */}
        <div className="bg-dark2 border border-[var(--border)] rounded-[12px] p-4 mb-6">
          <div className="text-[9px] font-mono tracking-widest text-[var(--muted)] uppercase mb-3">PREVIEW</div>
          <div className="font-serif text-[15px] text-gold leading-[1.9] mb-3">{preview.title}</div>
          <div className="font-serif text-[13px] text-[var(--muted)] leading-relaxed whitespace-pre-line">{previewMeaning}</div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full bg-gold text-black py-3 rounded-full text-[13px] font-bold hover:opacity-90 disabled:opacity-50 transition-all">
          {saved ? t('saved_msg', lang) : saving ? t('loading', lang) : t('save_btn', lang)}
        </button>

        {/* Account info */}
        <div className="mt-8 border-t border-[var(--border)] pt-6">
          <div className="text-[10px] font-mono tracking-[0.2em] text-[var(--muted)] uppercase mb-3">ACCOUNT</div>
          <div className="bg-dark2 border border-[var(--border)] rounded-[12px] p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--gold-dim)] to-gold flex items-center justify-center font-serif text-[14px] font-bold text-black">
              {session?.user?.name?.charAt(0)?.toUpperCase() ?? 'S'}
            </div>
            <div>
              <div className="text-[13px] font-medium text-cream">{session?.user?.name}</div>
              <div className="text-[11px] text-[var(--muted)]">{session?.user?.email}</div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
