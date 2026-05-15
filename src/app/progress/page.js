'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';
import { STANZA_SEQUENCE, TOTAL_STANZAS } from '@/lib/stanzaSequence';
import AppShell from '@/components/AppShell';
import Link from 'next/link';

const DAY_SECTIONS = [
  { key:'mon', label:'Monday',    am:'ሰኞ',    count:9  },
  { key:'tue', label:'Tuesday',   am:'ማክሰኞ',  count:15 },
  { key:'wed', label:'Wednesday', am:'ረቡዕ',   count:8  },
  { key:'thu', label:'Thursday',  am:'ሐሙስ',  count:7  },
  { key:'fri', label:'Friday',    am:'አርብ',   count:6  },
  { key:'sat', label:'Saturday',  am:'ቅዳሜ',  count:10 },
  { key:'sun', label:'Sunday',    am:'እሑድ',   count:9  },
];

export default function ProgressPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { lang, stats } = useStore();
  const [cards, setCards] = useState([]);

  useEffect(() => { if (status === 'unauthenticated') router.replace('/login'); }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    // Fetch dashboard for stats
    fetch('/api/dashboard').then(r=>r.json()).then(d => {
      if (!d.error) {
        // We use stats from store which is already populated by dashboard
      }
    });
  }, [status]);

  const idx = stats.currentStanzaIndex ?? 0;

  // Which stanzas are learned (idx 0..currentStanzaIndex-1)
  const learnedIds = new Set(STANZA_SEQUENCE.slice(0, idx));

  return (
    <AppShell>
      <div className="max-w-[860px] mx-auto px-5 py-8">
        <h1 className="font-serif text-[22px] font-bold text-cream mb-1">{t('progress', lang)}</h1>
        <p className="text-[11px] text-[var(--muted)] font-mono mb-7">
          {idx} / {TOTAL_STANZAS} {t('stanzas_done', lang)} · {stats.progressPct ?? 0}%
        </p>

        {/* Overall progress bar */}
        <div className="mb-8">
          <div className="h-3 bg-dark3 rounded-full overflow-hidden border border-[var(--border)]">
            <div
              className="h-full bg-gradient-to-r from-[var(--gold-dim)] to-gold rounded-full transition-all duration-700"
              style={{ width: `${stats.progressPct ?? 0}%` }}
            />
          </div>
          <div className="flex justify-between text-[9px] font-mono text-[var(--muted)] mt-1.5">
            <span>0</span><span className="text-gold">{idx} learned</span><span>64</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { num: stats.streak ?? 0,   label: t('streak', lang),   color: 'text-gold' },
            { num: stats.mastered ?? 0, label: t('mastered', lang),  color: 'text-green2' },
            { num: stats.xp ?? 0,       label: t('xp', lang),        color: 'text-blue' },
          ].map(({ num, label, color }) => (
            <div key={label} className="bg-dark2 border border-[var(--border)] rounded-[12px] p-4 text-center">
              <div className={`font-serif text-[28px] font-bold ${color}`}>{num}</div>
              <div className="text-[10px] text-[var(--muted)] mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Day sections */}
        <div className="text-[9px] font-mono tracking-[0.18em] text-[var(--muted)] uppercase mb-3">
          {lang === 'amharic' ? 'የቀን ክፍሎች' : 'Day Sections'}
        </div>
        <div className="flex flex-col gap-3">
          {DAY_SECTIONS.map(({ key, label, am, count }) => {
            const sectionIds = STANZA_SEQUENCE.filter(id => id.startsWith(key + '-'));
            const learned    = sectionIds.filter(id => learnedIds.has(id)).length;
            const pct        = Math.round((learned / count) * 100);
            const isActive   = learned > 0 && learned < count;
            const isDone     = learned === count;

            return (
              <div key={key} className={`bg-dark2 border rounded-[12px] p-4 transition-all
                ${isDone  ? 'border-[rgba(82,183,136,0.3)]'
                : isActive ? 'border-[rgba(212,168,83,0.25)]'
                :            'border-[var(--border)]'}`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div>
                    <span className="font-serif text-[15px] font-bold text-cream">
                      {lang === 'amharic' ? am : label}
                    </span>
                    <span className="font-mono text-[9px] text-[var(--muted)] ml-2">
                      {learned}/{count}
                    </span>
                  </div>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border
                    ${isDone  ? 'text-green2 border-[rgba(82,183,136,0.3)] bg-[rgba(82,183,136,0.08)]'
                    : isActive ? 'text-gold border-[rgba(212,168,83,0.3)] bg-[rgba(212,168,83,0.08)]'
                    :            'text-[var(--muted)] border-[var(--border)]'}`}>
                    {isDone ? '✓ Complete' : isActive ? 'In Progress' : 'Locked'}
                  </span>
                </div>
                <div className="h-1.5 bg-dark4 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500
                    ${isDone ? 'bg-green2' : 'bg-gradient-to-r from-[var(--gold-dim)] to-gold'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Current stanza CTA */}
        {stats.currentStanza && (
          <div className="mt-8 p-5 bg-dark2 border border-[rgba(212,168,83,0.2)] rounded-[14px] flex items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-mono text-[var(--muted)] uppercase tracking-widest mb-1">
                {lang === 'amharic' ? 'አሁን እየተማሩ' : 'Currently Learning'}
              </div>
              <div className="font-serif text-[16px] font-bold text-cream">{stats.currentStanza.title}</div>
              <div className="text-[11px] text-[var(--muted)]">{stats.levelLabel}</div>
            </div>
            <Link href={`/learn/${stats.currentStanza.id}`}
              className="bg-gold text-black px-5 py-2.5 rounded-full text-[12px] font-bold hover:opacity-90 transition-all whitespace-nowrap">
              {t('continue_btn', lang)}
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
