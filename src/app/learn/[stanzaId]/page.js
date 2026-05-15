'use client';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ChevronLeft, Volume2, Eye } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import { WUDASE_MARYAM_SEED } from '@/lib/data/seed';
import AppShell from '@/components/AppShell';

// ── Tool IDs ──
const TOOLS = [
  { id:'read_reveal',   emoji:'👁',  key:'tool_read_reveal' },
  { id:'first_letters', emoji:'🔤', key:'tool_first_letters' },
  { id:'fill_blank',    emoji:'✏️', key:'tool_fill_blank' },
  { id:'unscramble',    emoji:'🔀', key:'tool_unscramble' },
  { id:'phrase',        emoji:'📝', key:'tool_phrase' },
  { id:'listen',        emoji:'🎵', key:'tool_listen' },
  { id:'read_only',     emoji:'📖', key:'tool_read_only' },
];

// ── Split Ge'ez text into words (keeps punctuation attached to word) ──
function splitWords(text) {
  return text.split(/\s+/).filter(Boolean);
}

// ── Split Ge'ez text into natural phrases by ። and ፡ ──
function splitPhrases(text) {
  return text
    .replace(/([።፡])/g, '$1|')
    .split('|')
    .map(p => p.trim())
    .filter(p => p.length > 1);
}

export default function LearnPage() {
  const { stanzaId }            = useParams();
  const { data: session, status } = useSession();
  const router                  = useRouter();
  const { lang }                = useStore();

  const [tool, setTool]         = useState('read_reveal');
  const [obscurePct, setObscurePct] = useState(40);
  const [peeked, setPeeked]     = useState(new Set());
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [fbAnswers, setFbAnswers] = useState({});
  const [uPlaced, setUPlaced]   = useState([]);
  const [uBank, setUBank]       = useState([]);
  const [fbBank, setFbBank]     = useState([]);

  useEffect(() => { if (status === 'unauthenticated') router.replace('/login'); }, [status, router]);

  // ── Verse data ──
  const verse = useMemo(() => WUDASE_MARYAM_SEED.find(s => s.id === stanzaId), [stanzaId]);

  // IMPORTANT: description = Ge'ez text = the thing being memorized
  const geez   = verse?.description ?? '';
  const words  = useMemo(() => splitWords(geez), [geez]);
  const phrases = useMemo(() => splitPhrases(geez), [geez]);
  const meaning = lang === 'english' ? (verse?.english ?? '') : (verse?.amharic ?? '');

  // Obscured word map (recalculate only when pct changes)
  const obscuredMap = useMemo(() => {
    const n = Math.floor((obscurePct / 100) * words.length);
    const indices = [...Array(words.length).keys()].sort(() => Math.random() - 0.5).slice(0, n);
    const set = new Set(indices);
    return words.map((_, i) => set.has(i));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.length, obscurePct, tool]);

  // Fill blank target indices (30% of words)
  const fbTargets = useMemo(() => {
    const n = Math.max(2, Math.floor(words.length * 0.3));
    return [...Array(words.length).keys()]
      .sort(() => Math.random() - 0.5).slice(0, n).sort((a,b) => a-b);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.length, tool]);

  // Reset state when tool changes
  useEffect(() => {
    setPeeked(new Set());
    setPhraseIdx(0);
    setFbAnswers({});
    if (tool === 'fill_blank') {
      const bank = fbTargets.map((oi, i) => ({ id: i, origIdx: oi, word: words[oi] }));
      setFbBank(bank.sort(() => Math.random() - 0.5));
    }
    if (tool === 'unscramble') {
      const bank = words.map((w, i) => ({ id: i, word: w }));
      setUBank(bank.sort(() => Math.random() - 0.5));
      setUPlaced([]);
    }
  }, [tool]); // eslint-disable-line

  const fbCorrect = fbTargets.every(i => fbAnswers[i]?.origIdx === i);
  const unscrambleCorrect = uBank.length === 0 && uPlaced.map(x => x.word).join(' ') === geez;

  if (!verse) return (
    <AppShell><div className="p-8 text-[var(--muted)]">{t('not_found', lang)}</div></AppShell>
  );

  return (
    <AppShell>
      <div className="max-w-[900px] mx-auto px-4 py-6 pb-28 md:pb-8 min-h-screen flex flex-col">

        {/* Top bar */}
        <div className="flex items-center justify-between mb-5">
          <Link href="/dashboard" className="flex items-center gap-1.5 text-[12px] text-[var(--muted)] hover:text-cream transition-colors">
            <ChevronLeft size={14} /> {t('back', lang)}
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-[var(--muted)] tracking-widest uppercase">{t('learning_tab', lang)}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse2" />
          </div>
        </div>

        {/* Stanza header */}
        <div className="flex justify-between items-end mb-5">
          <div>
            <h1 className="font-serif text-[22px] font-bold text-cream leading-tight">{verse.title}</h1>
            <p className="text-[11px] text-[var(--muted)] font-mono mt-0.5">
              {verse.dayOfWeek} · Stanza {verse.stanzaNumber}
            </p>
          </div>
          <Link href={`/exam/${stanzaId}`}
            className="bg-[rgba(212,168,83,0.1)] text-gold border border-[rgba(212,168,83,0.25)] px-3 py-1.5 rounded-full text-[11px] font-medium hover:bg-[rgba(212,168,83,0.2)] transition-all whitespace-nowrap">
            {t('ready_hint', lang)} →
          </Link>
        </div>

        {/* Tool selector */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          {TOOLS.map(({ id, emoji, key }) => (
            <button key={id} onClick={() => setTool(id)}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 rounded-full text-[11px] font-medium transition-all border
                ${tool === id
                  ? 'bg-gold text-black border-transparent shadow-[0_0_12px_rgba(212,168,83,0.3)]'
                  : 'bg-dark2 text-[var(--muted)] border-[var(--border)] hover:bg-dark3 hover:text-cream'}`}
            >
              <span>{emoji}</span>
              <span>{t(key, lang)}</span>
            </button>
          ))}
        </div>

        {/* Tool panel */}
        <div className="flex-1 bg-dark2 border border-[var(--border)] rounded-[14px] flex flex-col overflow-hidden shadow-2xl relative">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(212,168,83,0.06), transparent)' }} />

          <div className="flex-1 flex flex-col p-5 md:p-7 relative z-10">

            {/* ── READ & REVEAL ── */}
            {tool === 'read_reveal' && (
              <div className="flex flex-col flex-1 gap-5">
                {/* Slider */}
                <div className="flex items-center gap-3 bg-dark3 rounded-[10px] px-4 py-3 border border-[var(--border)]">
                  <span className="text-[9px] font-mono text-[var(--muted)]">{t('show_all', lang)}</span>
                  <input type="range" min={0} max={100} step={10} value={obscurePct}
                    onChange={e => { setObscurePct(+e.target.value); setPeeked(new Set()); }}
                    className="flex-1 accent-gold cursor-pointer"
                  />
                  <span className="text-[9px] font-mono text-[var(--muted)]">{t('hide_all', lang)}</span>
                  <span className="text-[9px] font-mono text-gold ml-1">{obscurePct}%</span>
                </div>
                {/* Ge'ez text */}
                <div className="font-serif text-[20px] md:text-[24px] text-cream leading-[2] text-center flex-1 flex items-center justify-center select-none">
                  <div>
                    {words.map((w, i) => {
                      const hidden = obscuredMap[i] && !peeked.has(i);
                      return (
                        <span key={i}
                          onClick={() => { if (obscuredMap[i]) { const s=new Set(peeked); s.add(i); setPeeked(s); } }}
                          className={`mx-0.5 transition-all duration-200
                            ${hidden
                              ? 'inline-block bg-dark4 text-transparent rounded-[4px] px-1 cursor-pointer hover:bg-dark3 min-w-[2rem]'
                              : peeked.has(i) ? 'text-gold cursor-default' : 'cursor-default'}`}
                        >{w}</span>
                      );
                    })}
                  </div>
                </div>
                <p className="text-center text-[10px] text-[var(--muted)] font-mono">{t('tap_to_reveal', lang)}</p>
              </div>
            )}

            {/* ── FIRST LETTERS ── */}
            {tool === 'first_letters' && (
              <div className="flex flex-col flex-1 gap-4">
                <div className="font-serif text-[22px] md:text-[28px] text-cream leading-[2.2] text-center flex-1 flex items-center justify-center tracking-widest select-none">
                  <div>
                    {words.map((w, i) => {
                      // Show first Ge'ez character + any trailing punctuation
                      const first = [...w][0] ?? '';
                      const punc  = w.match(/[።፡፣፤]+$/) ? w.match(/[።፡፣፤]+$/)[0] : '';
                      return <span key={i} className="mx-1 text-gold">{first}{punc}</span>;
                    })}
                  </div>
                </div>
                <p className="text-center text-[10px] text-[var(--muted)] font-mono">
                  {lang === 'amharic' ? 'የእያንዳንዱ ቃል የመጀመሪያ ፊደል ብቻ ተሳይቷል' : 'Only the first letter of each Ge\'ez word is shown'}
                </p>
              </div>
            )}

            {/* ── FILL THE BLANK ── */}
            {tool === 'fill_blank' && (
              <div className="flex flex-col flex-1 gap-4">
                {/* Text with blanks */}
                <div className="font-serif text-[18px] md:text-[22px] text-cream leading-[2.2] text-center flex-1 flex items-center justify-center flex-wrap content-center gap-x-1 select-none">
                  {words.map((w, i) => {
                    if (fbTargets.includes(i)) {
                      const ans = fbAnswers[i];
                      const checking = Object.keys(fbAnswers).length === fbTargets.length;
                      if (ans) {
                        const correct = ans.origIdx === i;
                        return (
                          <span key={i} onClick={() => {
                            setFbBank(b => [...b, ans]);
                            setFbAnswers(a => { const n={...a}; delete n[i]; return n; });
                          }}
                          className={`inline-block border-b-2 px-1 mx-0.5 cursor-pointer min-w-[2.5rem] text-center transition-colors
                            ${checking ? (correct ? 'text-green2 border-green2' : 'text-red2 border-red2') : 'text-gold border-gold'}`}>
                            {ans.word}
                          </span>
                        );
                      }
                      return <span key={i} className="inline-block border-b-2 border-[var(--border2)] min-w-[2.5rem] mx-0.5 px-1">&nbsp;</span>;
                    }
                    return <span key={i} className="mx-0.5">{w}</span>;
                  })}
                </div>
                {fbCorrect && <p className="text-center text-green2 font-mono text-[12px] animate-fade-in">{t('correct_mark', lang)}</p>}
                {/* Word bank */}
                <div className="bg-dark3 border-t border-[var(--border)] rounded-b-[14px] p-4 flex flex-wrap gap-2 justify-center min-h-[60px] items-center -mx-5 md:-mx-7 -mb-5 md:-mb-7 px-5 md:px-7">
                  {fbBank.map(item => (
                    <button key={item.id} onClick={() => {
                      for (const i of fbTargets) {
                        if (!fbAnswers[i]) {
                          setFbAnswers(a => ({...a, [i]: item}));
                          setFbBank(b => b.filter(x => x.id !== item.id));
                          break;
                        }
                      }
                    }}
                    className="px-3 py-1.5 bg-dark2 border border-[rgba(212,168,83,0.25)] rounded-[8px] font-serif text-[16px] text-cream hover:bg-[rgba(212,168,83,0.1)] hover:-translate-y-0.5 transition-all">
                      {item.word}
                    </button>
                  ))}
                  {fbBank.length === 0 && !fbCorrect && (
                    <span className="text-[11px] font-mono text-red2">
                      {lang === 'amharic' ? 'አንዳንድ ቃሎች ስህተት ናቸው' : 'Some words are incorrect — tap to return them'}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* ── UNSCRAMBLE ── */}
            {tool === 'unscramble' && (
              <div className="flex flex-col flex-1 gap-4">
                {/* Drop zone */}
                <div className="flex-1 border-2 border-dashed border-[var(--border2)] rounded-[12px] p-4 flex flex-wrap gap-2 content-start min-h-[100px]">
                  {uPlaced.map(item => (
                    <span key={item.id} onClick={() => { setUBank(b=>[...b,item]); setUPlaced(p=>p.filter(x=>x.id!==item.id)); }}
                      className="px-3 py-1.5 bg-[rgba(212,168,83,0.1)] border border-[rgba(212,168,83,0.25)] rounded-[8px] font-serif text-[16px] text-gold cursor-pointer hover:opacity-80 transition-all">
                      {item.word}
                    </span>
                  ))}
                  {uPlaced.length === 0 && (
                    <span className="text-[var(--muted)] font-serif italic text-[14px] w-full text-center pt-4">
                      {t('tap_to_build', lang)}
                    </span>
                  )}
                  {unscrambleCorrect && (
                    <div className="w-full text-center text-green2 font-mono text-[12px] animate-fade-in pt-2">
                      {t('correct_mark', lang)} ✨
                    </div>
                  )}
                  {!unscrambleCorrect && uBank.length === 0 && uPlaced.length > 0 && (
                    <div className="w-full text-center text-red2 font-mono text-[11px]">
                      {t('incorrect_seq', lang)}
                    </div>
                  )}
                </div>
                {/* Word bank */}
                <div className="bg-dark3 border border-[var(--border)] rounded-[12px] p-3 flex flex-wrap gap-2 justify-center">
                  {uBank.map(item => (
                    <button key={item.id} onClick={() => { setUPlaced(p=>[...p,item]); setUBank(b=>b.filter(x=>x.id!==item.id)); }}
                      className="px-3 py-1.5 bg-dark2 border border-[var(--border2)] rounded-[8px] font-serif text-[16px] text-cream hover:border-[rgba(212,168,83,0.4)] hover:-translate-y-0.5 transition-all">
                      {item.word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── PHRASE BY PHRASE ── */}
            {tool === 'phrase' && (
              <div className="flex flex-col flex-1 items-center justify-center gap-6">
                <div className="flex gap-1.5 mb-2">
                  {phrases.map((_, i) => (
                    <div key={i} className={`h-1.5 rounded-full transition-all ${i <= phraseIdx ? 'bg-gold w-5' : 'bg-dark4 w-3'}`} />
                  ))}
                </div>
                {/* Current phrase */}
                <div className="w-full max-w-[600px] text-center">
                  {/* Build-up: show all phrases up to current */}
                  <div className="flex flex-col gap-3">
                    {phrases.slice(0, phraseIdx + 1).map((p, i) => (
                      <div key={i}
                        className={`p-4 rounded-[12px] transition-all duration-500 font-serif
                          ${i === phraseIdx
                            ? 'bg-[rgba(212,168,83,0.08)] border border-[rgba(212,168,83,0.2)] text-cream text-[20px] md:text-[24px]'
                            : 'text-[var(--muted)] text-[16px] md:text-[18px]'}`}>
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
                {phraseIdx < phrases.length - 1 ? (
                  <button onClick={() => setPhraseIdx(i => i + 1)}
                    className="mt-4 px-8 py-3 bg-gold text-black rounded-full text-[13px] font-bold shadow-[0_0_20px_rgba(212,168,83,0.25)] hover:scale-105 transition-all">
                    {t('reveal_next', lang)}
                  </button>
                ) : (
                  <div className="mt-4 text-green2 font-mono text-[12px] animate-fade-in">{t('correct_mark', lang)}</div>
                )}
              </div>
            )}

            {/* ── LISTEN ── */}
            {tool === 'listen' && (
              <div className="flex flex-col flex-1 items-center justify-center gap-6 text-center">
                <div className="w-20 h-20 rounded-full bg-dark3 border border-[var(--border2)] flex items-center justify-center shadow-[0_0_30px_rgba(212,168,83,0.12)]">
                  <Volume2 size={28} className="text-gold opacity-50" />
                </div>
                <div>
                  <p className="font-mono text-[12px] text-[var(--muted)] mb-1">{t('audio_coming', lang)}</p>
                  <p className="text-[11px] text-[var(--muted2)]">{t('audio_note', lang)}</p>
                </div>
                {/* Show Ge'ez text while waiting */}
                <div className="font-serif text-[18px] text-cream leading-[1.9] text-center max-w-[560px] opacity-60">
                  {geez}
                </div>
              </div>
            )}

            {/* ── READ ONLY ── */}
            {tool === 'read_only' && (
              <div className="flex flex-col flex-1 justify-center gap-4">
                <div className="font-serif text-[20px] md:text-[24px] text-cream leading-[2] text-center">
                  {geez}
                </div>
              </div>
            )}

          </div>

          {/* Meaning footer — always visible, always Amharic/English */}
          {tool !== 'fill_blank' && (
            <div className="border-t border-[var(--border)] bg-dark3/40 px-5 md:px-7 py-4">
              <p className="text-[9px] font-mono text-[var(--gold-dim)] tracking-widest uppercase mb-1.5">
                {t('meaning', lang)}
              </p>
              <p className="font-serif text-[13px] md:text-[15px] text-[var(--muted)] leading-relaxed">
                {meaning}
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
