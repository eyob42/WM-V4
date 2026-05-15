'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';
import AppShell from '@/components/AppShell';

const COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes

export default function ExamPage() {
  const { stanzaId }                  = useParams();
  const { data: session, status }     = useSession();
  const router                        = useRouter();
  const { lang, examFailedAt, setExamFailedAt, clearExamFailedAt } = useStore();

  const [input, setInput]             = useState('');
  const [result, setResult]           = useState(null); // { passed, score, wrongPhrases, xpEarned, nextStanzaId }
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [cooldownLeft, setCooldownLeft] = useState(0); // seconds
  const textareaRef                   = useRef(null);

  useEffect(() => { if (status === 'unauthenticated') router.replace('/login'); }, [status, router]);

  // Verse data
  const verse = WUDASE_MARYAM_SEED.find(s => s.id === stanzaId);

  // Cooldown timer
  useEffect(() => {
    const failedAt = examFailedAt[stanzaId];
    if (!failedAt) { setCooldownLeft(0); return; }

    const tick = () => {
      const elapsed = Date.now() - failedAt;
      const left    = Math.max(0, Math.ceil((COOLDOWN_MS - elapsed) / 1000));
      setCooldownLeft(left);
      if (left === 0) clearExamFailedAt(stanzaId);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stanzaId, examFailedAt, clearExamFailedAt]);

  const inCooldown = cooldownLeft > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true); setError('');

    try {
      const res  = await fetch('/api/exam/submit', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ stanzaId, userInput: input }),
      });
      const data = await res.json();

      if (!res.ok) { setError(data.error || t('error_generic', lang)); setLoading(false); return; }

      setResult(data);
      if (!data.passed) setExamFailedAt(stanzaId);
      else clearExamFailedAt(stanzaId);

    } catch (err) {
      setError(t('error_generic', lang));
    }
    setLoading(false);
  };

  const formatTime = (sec) => `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;

  if (!verse) return <AppShell><div className="p-8 text-[var(--muted)]">{t('not_found', lang)}</div></AppShell>;

  return (
    <AppShell>
      <div className="max-w-[680px] mx-auto px-4 py-8 min-h-screen flex flex-col pb-28 md:pb-8">

        {/* Top */}
        <div className="flex items-center justify-between mb-8">
          <Link href={`/learn/${stanzaId}`}
            className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] hover:text-cream transition-colors">
            <ChevronLeft size={14} /> {t('back_to_learn', lang)}
          </Link>
          <span className="text-[9px] font-mono text-gold tracking-[0.25em] px-3 py-1 bg-[rgba(212,168,83,0.1)] rounded-full border border-[rgba(212,168,83,0.2)]">
            {t('exam_mode', lang)}
          </span>
        </div>

        {/* ── RESULT SCREEN ── */}
        {result ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">

            {/* Pass */}
            {result.passed && (
              <>
                <div className="text-[52px] mb-3">🏆</div>
                <h1 className="font-serif text-[32px] font-bold text-gold mb-2">{t('passed_title', lang)}</h1>
                <p className="text-[13px] text-[var(--muted)] mb-5 max-w-[360px]">{t('passed_desc', lang)}</p>

                {/* Full Ge'ez stanza in gold */}
                <div className="font-serif text-[15px] text-gold leading-[1.9] max-w-[560px] mb-5 p-5 border border-[rgba(212,168,83,0.2)] rounded-[14px] bg-[rgba(212,168,83,0.04)]">
                  {verse.description}
                </div>

                {/* XP + stats */}
                <div className="flex items-center gap-2 bg-[rgba(212,168,83,0.1)] border border-[rgba(212,168,83,0.22)] rounded-full px-5 py-2 font-mono text-[12px] text-gold2 mb-6">
                  ⭐ {t('xp_earned', lang)} · {t('score_label', lang)}: {result.score}%
                </div>

                <div className="flex gap-3">
                  {result.nextStanzaId ? (
                    <Link href={`/learn/${result.nextStanzaId}`}
                      className="bg-gold text-black px-7 py-3 rounded-full text-[13px] font-bold hover:opacity-90 transition-all">
                      {t('next_stanza', lang)}
                    </Link>
                  ) : (
                    <Link href="/dashboard"
                      className="bg-gold text-black px-7 py-3 rounded-full text-[13px] font-bold hover:opacity-90 transition-all">
                      {t('back_dashboard', lang)}
                    </Link>
                  )}
                </div>
              </>
            )}

            {/* Fail */}
            {!result.passed && (
              <>
                <div className="text-[52px] mb-3">💪</div>
                <h1 className="font-serif text-[28px] font-bold text-red2 mb-2">{t('failed_title', lang)}</h1>
                <p className="text-[13px] text-[var(--muted)] mb-5 max-w-[380px]">{t('failed_desc', lang)}</p>

                {/* Score */}
                <div className="font-mono text-[13px] text-[var(--muted)] mb-5">
                  {t('score_label', lang)}: <span className="text-red2 font-bold">{result.score}%</span>
                  <span className="mx-2">·</span>
                  {lang === 'amharic' ? 'ለማለፍ 95% ያስፈልጋል' : 'Need 95% to pass'}
                </div>

                {/* Wrong phrases */}
                {result.wrongPhrases?.length > 0 && (
                  <div className="bg-dark2 border border-[var(--border)] rounded-[14px] p-5 w-full max-w-[540px] text-left mb-6">
                    <p className="text-[9px] font-mono tracking-[0.18em] text-[var(--muted)] uppercase mb-3">
                      {t('where_wrong', lang)}
                    </p>
                    {result.wrongPhrases.map((wp, i) => (
                      <div key={i} className="py-2.5 border-b border-[var(--border)] last:border-0">
                        <div className="flex gap-2 mb-1">
                          <span className="text-[9px] font-mono text-red2 min-w-[48px]">{t('you_wrote', lang)}</span>
                          <span className="font-serif text-[14px] text-red2 line-through">{wp.wrong}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-[9px] font-mono text-green2 min-w-[48px]">{t('correct_is', lang)}</span>
                          <span className="font-serif text-[14px] text-green2">{wp.correct}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <Link href={`/learn/${stanzaId}`}
                  className="bg-gold text-black px-7 py-3 rounded-full text-[13px] font-bold hover:opacity-90 transition-all">
                  {t('try_again', lang)}
                </Link>
              </>
            )}
          </div>

        ) : (
          // ── EXAM INPUT SCREEN ──
          <>
            {/* Stanza title */}
            <div className="text-center mb-7">
              <p className="text-[10px] font-mono text-[var(--muted)] tracking-widest uppercase mb-2">{t('write_memory', lang)}</p>
              <h1 className="font-serif text-[30px] md:text-[36px] font-bold text-gold leading-tight mb-1">
                {verse.title}
              </h1>
              <p className="text-[12px] text-[var(--muted)]">{t('exam_subtitle', lang)}</p>
            </div>

            {/* Cooldown gate */}
            {inCooldown ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                <div className="text-[52px]">⏳</div>
                <h2 className="font-serif text-[22px] font-bold text-cream">{t('wait_title', lang)}</h2>
                <p className="text-[13px] text-[var(--muted)] max-w-[320px]">{t('wait_desc', lang)}</p>
                <div className="font-serif text-[44px] font-bold text-gold">{formatTime(cooldownLeft)}</div>
                <p className="text-[10px] font-mono text-[var(--muted)] tracking-widest">{t('cooldown_label', lang)}</p>
                <Link href={`/learn/${stanzaId}`}
                  className="mt-4 border border-[var(--border2)] text-cream px-6 py-2.5 rounded-full text-[12px] hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                  {t('wait_btn', lang)}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  className="flex-1 bg-dark2 border border-[var(--border2)] rounded-[14px] p-5 font-serif text-[17px] md:text-[20px] text-cream leading-[1.9] focus:border-[rgba(212,168,83,0.45)] transition-colors resize-none min-h-[200px] mb-4 shadow-inner"
                  placeholder={t('placeholder', lang)}
                  autoFocus
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                />

                <p className="text-[10px] font-mono text-[var(--muted)] text-center mb-4 tracking-wide">
                  {t('exam_note', lang)}
                </p>

                {error && (
                  <div className="bg-[rgba(224,92,75,0.1)] border border-[rgba(224,92,75,0.3)] rounded-[10px] px-4 py-2.5 text-[12px] text-red2 mb-3">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading || !input.trim()}
                  className="w-full bg-gold text-black py-3.5 rounded-full text-[14px] font-bold hover:opacity-90 disabled:opacity-40 transition-all hover:-translate-y-0.5 shadow-[0_0_20px_rgba(212,168,83,0.2)]">
                  {loading
                    ? (lang === 'amharic' ? 'እየፈተሸ...' : 'Checking...')
                    : t('submit_exam', lang)}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
