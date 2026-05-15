'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { t } from '@/lib/translations';
import { Home, BookOpen, RefreshCw, PenLine, Settings } from 'lucide-react';

const NAV = [
  { href: '/dashboard', icon: Home,      key: 'home' },
  { href: '/learn',     icon: BookOpen,  key: 'learn' },
  { href: '/review',    icon: RefreshCw, key: 'review' },
  { href: '/exam',      icon: PenLine,   key: 'exam' },
  { href: '/settings',  icon: Settings,  key: 'settings' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { lang }  = useStore();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-dark2 border-t border-[var(--border)] z-50 flex">
      {NAV.map(({ href, icon: Icon, key }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center justify-center py-2 gap-1 text-[9px] font-mono tracking-wide transition-colors
              ${active ? 'text-gold' : 'text-[var(--muted)]'}`}
          >
            <Icon size={16} />
            <span>{t(key, lang)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
