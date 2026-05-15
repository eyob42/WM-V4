'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import AppShell from '@/components/AppShell';

const GRADE_BUTTONS = [
  { grade:'failed', key:'grade_forgot', color:'border-red2/30 text-red2 hover:bg-[rgba(224,92,75,0.1)]' },
  { grade:'minor',  key:'grade_hard',   color:'border-[rgba(212,168,83,0.3)] text-gold hover:bg-[rgba(212,168,83,0.1)]' },
  { grade:'perfect',key:'grade_perfect',color:'border-green2/30 text-green2 hover:bg-[rgba(82,183,136,0.1)]' },
];

function PhaseTag({ phase, lang }) {
  const map = { practice:'phase_practice', mastery:'phase_mastery', learning:'phase_learning' };
  const color = phase === 'mastery'
    ? 'bg-[rgba(82,183,136,0.1)] text-green2 border-[rgba(82,183,136,0.2)]'
    : 'bg-[rgba(212,168,83,0.1)] text-gold border-[rgba(212,168,83,0.2)]';
  return (
    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${color}`}>
      {t(map[phase] ?? 'phase_practice', lang)}
    </span>
  );
}

export default function ReviewPage() {
  const { data: session, status } = useSession();
  const router  = useRouter();
  const { lang } = useStore();

  const [cards, setCards]       = useState([]);
  const [idx, setIdx]           = useState(0);
  const [flipped, setFlipped]   = useState(false);
  const [grading, setGrading]   = useState(false);
  const [done, setDone]         = useState(false);
  const [loadingCards, setLoadingCards] = useState(true);

  useEffect(() => { if (status === 'unauthenticated') router.replace('/login'); }, [status, router]);

  // Initialize cards on mount, then fetch queue
  useEffect(() => {
    if (status !== 'authenticated') return;

    const init = async () => {
      setLoadingCards(true);
      await fetch('/api/review/initialize', { method: 'POST' });
      const res  = await fetch('/api/review/queue');
      const data = await res.json();
      setCards(data.cards ?? []);
      setLoadingCards(false);
    };
    init();
  }, [status]);

  const currentCard = cards[idx];
  const remaining   = cards.length - idx;

  const handleGrade = async (grade) => {
    if (!currentCard || grading) return;
    setGrading(true);

    try {
      await fetch('/api/review/grade', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ stanzaId: currentCard.stanzaId, grade }),
      });
    } catch (_) {}

    const next = idx + 1;
    if (next >= cards.length) {
      setDone(true);
    } else {
      setIdx(next);
      setFlipped(false);
    }
    setGrading(false);
  };

  if (loadingCards) return (
    <AppShell>
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gold text-2xl animate-glow font-serif">☩</div>
      </div>
    </AppShell>
  );

  // ── DONE SCREEN ──
  if (done || (!loadingCards && cards.length === 0)) return (
    <AppShell>
      <div className="max-w-[520px] mx-auto px-4 py-16 text-center animate-slide-up">
        <div className="text-[56px] mb-5">{cards.length === 0 ? '✨' : '🎉'}</div>
        <h1 className="font-serif text-[26px] font-bold text-cream mb-2">
          {cards.length === 0 ? t('no_reviews', lang) : t('review_done', lang)}
        </h1>
        <p className="text-[13px] text-[var(--muted)] mb-8">
          {cards.length === 0 ? t('no_reviews_sub', lang) : t('review_done_desc', lang)}
        </p>
        <Link href="/dashboard"
          className="bg-gold text-black px-7 py-3 rounded-full text-[13px] font-bold hover:opacity-90 transition-all">
          {t('back_dashboard', lang)}
        </Link>
      </div>
    </AppShell>
  );

  return (
    <AppShell>
      <div className="max-w-[600px] mx-auto px-4 py-8 min-h-screen flex flex-col pb-28 md:pb-8">

        {/* Top */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/dashboard" className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] hover:text-cream transition-colors">
            <ChevronLeft size={14} /> {t('back_dashboard', lang)}
          </Link>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            {t('cards_left', lang)}: <strong className="text-cream">{remaining}</strong>
          </span>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5 mb-6 justify-center">
          {cards.map((_, i) => (
            <div key={i}
              className={`h-1.5 rounded-full transition-all duration-300
                ${i < idx  ? 'bg-green2 w-4'
                : i === idx ? 'bg-gold w-6'
                :             'bg-dark4 w-3'}`}
            />
          ))}
        </div>

        {/* Card */}
        <div className="flex-1 perspective mb-6"
          onClick={() => !flipped && setFlipped(true)}
          style={{ cursor: flipped ? 'default' : 'pointer' }}
        >
          <div className={`w-full h-full preserve-3d relative transition-transform duration-500 min-h-[300px] ${flipped ? 'rotate-y-180' : ''}`}>

            {/* Front — title only */}
            <div className="absolute inset-0 backface-hidden bg-dark2 border border-[var(--border)] rounded-[18px] flex flex-col items-center justify-center p-8 text-center">
              <PhaseTag phase={currentCard.phase} lang={lang} />
              <h2 className="font-serif text-[36px] md:text-[44px] font-bold text-cream mt-4">
                {currentCard.title}
              </h2>
              <div className="text-[12px] font-mono text-[var(--muted)] mt-3">
                {currentCard.dayOfWeek} · Stanza {currentCard.stanzaNumber}
              </div>
              <p className="text-[11px] text-[var(--muted)] mt-6 animate-pulse2">
                {t('tap_to_see', lang)}
              </p>
            </div>

            {/* Back — Ge'ez + meaning */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 bg-dark3 border border-[var(--border2)] rounded-[18px] flex flex-col p-6 md:p-8 overflow-auto">
              {/* Ge'ez — the text they must recall */}
              <div className="flex-1 flex items-center justify-center">
                <div className="font-serif text-[18px] md:text-[22px] text-cream leading-[2] text-center">
                  {currentCard.description}
                </div>
              </div>
              {/* Meaning always below */}
              <div className="border-t border-[var(--border)] pt-4 mt-4">
                <p className="text-[9px] font-mono text-[var(--gold-dim)] tracking-widest uppercase mb-1.5">
                  {t('meaning', lang)}
                </p>
                <p className="font-serif text-[13px] text-[var(--muted)] leading-relaxed">
                  {lang === 'english' ? currentCard.english : currentCard.amharic}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Grade buttons */}
        <div className={`transition-all duration-300 ${flipped ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <p className="text-[10px] font-mono text-[var(--muted)] tracking-widest uppercase text-center mb-3">
            {t('how_did', lang)}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {GRADE_BUTTONS.map(({ grade, key, color }) => (
              <button key={grade}
                onClick={() => handleGrade(grade)}
                disabled={grading}
                className={`py-3.5 bg-dark2 border rounded-[12px] text-[12px] font-medium transition-all disabled:opacity-40 ${color}`}
              >
                {t(key, lang)}
              </button>
            ))}
          </div>
        </div>

      </div>
    </AppShell>
  );
}
