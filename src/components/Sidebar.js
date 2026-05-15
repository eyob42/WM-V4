'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import { Home, BookOpen, RefreshCw, PenLine, BarChart2, Settings, LogOut } from 'lucide-react';

const NAV = [
  { href: '/dashboard', icon: Home,        key: 'home' },
  { href: '/learn',     icon: BookOpen,    key: 'learn' },
  { href: '/review',    icon: RefreshCw,   key: 'review' },
  { href: '/exam',      icon: PenLine,     key: 'exam' },
  { href: '/progress',  icon: BarChart2,   key: 'progress' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { lang, setLang } = useStore();

  const name  = session?.user?.name  || 'Student';
  const level = (session?.user?.currentStanzaIndex ?? 0) + 1;
  const initial = name.charAt(0).toUpperCase();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[200px] bg-dark2 border-r border-[var(--border)] flex flex-col z-50 hidden md:flex">

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-[var(--border)]">
        <span className="text-gold text-xl animate-glow">☩</span>
        <div>
          <div className="font-serif text-[14px] font-bold text-cream leading-tight">Wudase Maryam</div>
          <div className="font-mono text-[8px] text-[var(--muted)] tracking-widest">V4 · MEMORIZE</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, key }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[12px] font-medium transition-all
                ${active
                  ? 'bg-[rgba(212,168,83,0.1)] text-gold border border-[rgba(212,168,83,0.2)]'
                  : 'text-[var(--muted)] hover:bg-dark3 hover:text-cream border border-transparent'
                }`}
            >
              <Icon size={14} />
              {t(key, lang)}
            </Link>
          );
        })}

        <div className="h-px bg-[var(--border)] my-2" />

        <Link
          href="/settings"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[12px] font-medium transition-all
            ${pathname.startsWith('/settings')
              ? 'bg-[rgba(212,168,83,0.1)] text-gold border border-[rgba(212,168,83,0.2)]'
              : 'text-[var(--muted)] hover:bg-dark3 hover:text-cream border border-transparent'
            }`}
        >
          <Settings size={14} />
          {t('settings', lang)}
        </Link>
      </nav>

      {/* Language toggle */}
      <div className="px-3 pb-2">
        <div className="text-[8px] font-mono tracking-widest text-[var(--muted)] mb-1.5 px-1 uppercase">
          {t('language_label', lang)}
        </div>
        <div className="flex bg-dark3 border border-[var(--border)] rounded-[9px] p-0.5 gap-0.5">
          {['amharic','english','both'].map(l => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`flex-1 py-1.5 rounded-[7px] text-[9px] font-mono transition-all
                ${lang === l
                  ? 'bg-dark2 text-gold border border-[rgba(212,168,83,0.2)]'
                  : 'text-[var(--muted)] hover:text-cream'
                }`}
            >
              {l === 'amharic' ? 'አማርኛ' : l === 'english' ? 'EN' : 'Both'}
            </button>
          ))}
        </div>
      </div>

      {/* User pill */}
      <div className="px-3 pb-4">
        <div className="flex items-center gap-2.5 px-3 py-2.5 bg-dark3 border border-[var(--border)] rounded-[10px]">
          <div className="w-7 h-7 min-w-7 rounded-full bg-gradient-to-br from-[var(--gold-dim)] to-gold flex items-center justify-center font-serif text-[13px] font-bold text-black">
            {initial}
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="text-[11px] font-medium text-cream truncate">{name}</div>
            <div className="text-[9px] font-mono text-[var(--muted)]">LEVEL {level}</div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-[var(--muted)] hover:text-red2 transition-colors"
            title="Sign out"
          >
            <LogOut size={12} />
          </button>
        </div>
      </div>
    </aside>
  );
}
