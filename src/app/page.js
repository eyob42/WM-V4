import Link from 'next/link';

export default function Landing() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">

      {/* Grid background */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 70% 50% at 50% 0%, rgba(212,168,83,0.07), transparent),
            repeating-linear-gradient(0deg, transparent, transparent 59px, rgba(255,255,255,0.02) 59px, rgba(255,255,255,0.02) 60px),
            repeating-linear-gradient(90deg, transparent, transparent 59px, rgba(255,255,255,0.02) 59px, rgba(255,255,255,0.02) 60px)`
        }}
      />

      <div className="relative z-10 max-w-[520px] animate-slide-up">
        {/* Cross */}
        <div className="text-gold text-5xl mb-6 animate-glow font-serif">☩</div>

        {/* Title */}
        <h1 className="font-serif text-[clamp(36px,7vw,72px)] font-bold text-cream leading-none mb-2 tracking-tight">
          Wudase Maryam
        </h1>
        <p className="font-serif text-[clamp(14px,2.5vw,22px)] italic text-[var(--gold-dim)] mb-3">
          ውዳሴ ማርያም — Praise of Mary
        </p>

        {/* Version badge */}
        <div className="inline-block bg-[rgba(212,168,83,0.1)] border border-[rgba(212,168,83,0.25)] rounded-full px-4 py-1 font-mono text-[9px] tracking-[0.2em] text-gold mb-6">
          VERSION 4 · NEXT.JS 14 · COMPLETE SYSTEM
        </div>

        <p className="text-[14px] text-[var(--muted)] leading-relaxed mb-8">
          Memorize the holy hymn one stanza at a time.<br/>
          Learn your way. Pass the exam. Never forget.
        </p>

        {/* CTA buttons */}
        <div className="flex gap-3 justify-center flex-wrap mb-10">
          <Link
            href="/register"
            className="bg-gold text-black px-7 py-3 rounded-full text-[13px] font-semibold hover:opacity-90 hover:-translate-y-0.5 transition-all"
          >
            Get Started →
          </Link>
          <Link
            href="/login"
            className="bg-transparent border border-[var(--border2)] text-cream px-7 py-3 rounded-full text-[13px] font-medium hover:bg-[rgba(255,255,255,0.05)] transition-all"
          >
            Sign In
          </Link>
        </div>

        {/* Stats */}
        <div className="flex gap-8 justify-center">
          {[['64', 'STANZAS'],['7', 'DAYS'],['3', 'LANGUAGES'],['∞', 'FREE']].map(([n,l]) => (
            <div key={l} className="text-center">
              <div className="font-serif text-[26px] font-bold text-gold">{n}</div>
              <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
