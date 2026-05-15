'use client';
import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import AppShell from '@/components/AppShell';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { lang, stats, setStats } = useStore();

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  // Load real stats from DB
  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(data => { if (!data.error) setStats(data); })
      .catch(() => {});
  }, [status, setStats]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-gold text-2xl animate-glow font-serif">☩</div>
      </div>
    );
  }

  const s = stats;
  const name = s.name || session?.user?.name || 'Student';

  return (
    <AppShell>
      <div className="max-w-[900px] mx-auto px-5 py-8">

        {/* Greeting */}
        <div className="mb-6">
          <h1 className="font-serif text-[22px] font-bold text-cream">
            {t('good_morning', lang)}, {name} ☩
          </h1>
          <p className="text-[11px] text-[var(--muted)] mt-0.5 font-mono">
            {s.dueToday > 0
              ? `${s.dueToday} ${lang === 'amharic' ? 'ምስጋናዎች ዛሬ ለግምገማ ደርሰዋል' : 'stanzas due for review today'}`
              : lang === 'amharic' ? 'ዛሬ ምንም ግምገማ የለም — ቀጥሉ ትምህርቱን' : 'No reviews due — keep learning!'}
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {[
            { num: s.level,    label: t('level', lang),    color: 'via-gold' },
            { num: s.mastered, label: t('mastered', lang), color: 'via-green2' },
            { num: s.xp,       label: t('xp', lang),       color: 'via-blue' },
            { num: s.dueToday, label: t('due_today', lang), color: 'via-red2' },
          ].map(({ num, label, color }) => (
            <div key={label} className="relative bg-dark2 border border-[var(--border)] rounded-[12px] p-3.5 overflow-hidden">
              <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent ${color} to-transparent`} />
              <div className="font-serif text-[28px] font-bold text-cream leading-none">{num ?? 0}</div>
              <div className="text-[10px] text-[var(--muted)] mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Level card */}
        {s.currentStanza ? (
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5 mb-5 rounded-[14px] border border-[rgba(212,168,83,0.2)] bg-gradient-to-br from-[rgba(212,168,83,0.06)] to-[rgba(212,168,83,0.02)]">
            {/* Level badge */}
            <div className="w-[52px] h-[52px] min-w-[52px] rounded-full bg-gradient-to-br from-[var(--gold-dim)] to-gold flex flex-col items-center justify-center shadow-[0_0_24px_rgba(212,168,83,0.3)] mx-auto sm:mx-0">
              <span className="font-serif text-[19px] font-black text-black leading-none">{s.level}</span>
              <span className="text-[6px] font-mono text-black opacity-70 tracking-wider">LEVEL</span>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <div className="font-serif text-[16px] font-bold text-cream mb-0.5">{s.currentStanza.title}</div>
              <div className="text-[11px] text-[var(--muted)] mb-2.5">{s.levelLabel}</div>
              {/* Progress bar */}
              <div className="h-[5px] bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[var(--gold-dim)] to-gold rounded-full transition-all duration-500"
                  style={{ width: `${s.progressPct}%` }} />
              </div>
              <div className="flex justify-between font-mono text-[9px] text-[var(--muted)] mt-1">
                <span>{s.currentStanzaIndex} / {s.totalStanzas} {t('stanzas_done', lang)}</span>
                <span>{s.progressPct}%</span>
              </div>
            </div>
            <Link href={`/learn/${s.currentStanza.id}`}
              className="bg-gold text-black px-5 py-2 rounded-full text-[12px] font-semibold hover:opacity-90 hover:-translate-y-0.5 transition-all text-center w-full sm:w-auto">
              {t('continue_btn', lang)}
            </Link>
          </div>
        ) : (
          <div className="p-5 mb-5 rounded-[14px] border border-[rgba(82,183,136,0.25)] bg-[rgba(82,183,136,0.05)] text-center">
            <div className="text-3xl mb-2">🏆</div>
            <div className="font-serif text-[18px] font-bold text-green2">{t('complete_msg', lang)}</div>
          </div>
        )}

        {/* Today's tasks */}
        <div className="text-[9px] font-mono tracking-[0.15em] text-[var(--muted)] uppercase mb-2.5">
          {t('todays_tasks', lang)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

          {/* Learning card */}
          <div className="bg-dark2 border border-[rgba(212,168,83,0.2)] rounded-[12px] p-4 flex flex-col">
            <div className="text-[10px] text-[var(--muted)] mb-2">📖 {t('learning_tab', lang)}</div>
            {s.currentStanza ? (
              <>
                <div className="font-serif text-[14px] font-bold text-cream mb-1">{s.currentStanza.title}</div>
                <div className="text-[11px] text-[var(--muted)] mb-1 font-mono">{s.currentStanza.dayOfWeek} · Stanza {s.currentStanza.stanzaNumber}</div>
                <div className="text-[12px] text-[var(--muted)] line-clamp-2 mb-4 flex-1 leading-relaxed">
                  {s.currentStanza.amharic?.split(' ').slice(0,10).join(' ')}...
                </div>
                <Link href={`/learn/${s.currentStanza.id}`}
                  className="bg-gold text-black px-4 py-2 rounded-full text-[11px] font-semibold hover:opacity-90 self-start transition-all">
                  {t('start_btn', lang)}
                </Link>
              </>
            ) : (
              <div className="text-[12px] text-[var(--muted)] flex-1 flex items-center">{t('no_stanza', lang)}</div>
            )}
          </div>

          {/* Review card */}
          <div className="bg-dark2 border border-[var(--border)] rounded-[12px] p-4 flex flex-col">
            <div className="text-[10px] text-[var(--muted)] mb-2">🔄 {t('review_queue', lang)}</div>
            <div className="font-serif text-[14px] font-bold text-cream mb-3">
              {s.dueToday > 0
                ? `${s.dueToday} ${lang === 'amharic' ? 'ምስጋናዎች ደርሰዋል' : 'stanzas due'}`
                : t('no_reviews', lang)}
            </div>
            <div className="flex flex-col gap-1.5 mb-4 flex-1">
              {s.dueStanzas?.slice(0,3).map(d => (
                <div key={d.stanzaId} className="flex items-center gap-2 text-[11px]">
                  <div className={`w-1.5 h-1.5 min-w-[6px] rounded-full ${d.phase==='mastery' ? 'bg-green2' : 'bg-gold'}`} />
                  <span className="text-[var(--muted)] flex-1 truncate font-serif">{d.title}</span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full
                    ${d.phase==='mastery'
                      ? 'bg-[rgba(82,183,136,0.1)] text-green2 border border-[rgba(82,183,136,0.2)]'
                      : 'bg-[rgba(212,168,83,0.1)] text-gold border border-[rgba(212,168,83,0.2)]'}`}>
                    {d.phase === 'mastery' ? t('phase_mastery', lang) : t('phase_practice', lang)}
                  </span>
                </div>
              ))}
              {(!s.dueStanzas || s.dueStanzas.length === 0) && (
                <div className="text-[11px] text-[var(--muted)]">{t('no_reviews_sub', lang)}</div>
              )}
            </div>
            <Link href="/review"
              className="border border-[var(--border2)] text-cream text-center px-4 py-2 rounded-full text-[11px] font-medium hover:bg-[rgba(255,255,255,0.05)] transition-colors">
              {t('start_review', lang)}
            </Link>
          </div>

        </div>
      </div>
    </AppShell>
  );
}
