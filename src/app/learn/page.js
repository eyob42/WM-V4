'use client';
import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { STANZA_SEQUENCE } from '@/lib/stanzaSequence';

export default function LearnIndex() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { stats } = useStore();

  useEffect(() => {
    if (status === 'unauthenticated') { router.replace('/login'); return; }
    if (status !== 'authenticated') return;

    // Use stats if loaded, otherwise use session data
    const idx = stats.currentStanzaIndex ?? session?.user?.currentStanzaIndex ?? 0;
    const stanzaId = STANZA_SEQUENCE[idx] ?? STANZA_SEQUENCE[0];
    router.replace(`/learn/${stanzaId}`);
  }, [status, session, stats, router]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-gold text-2xl animate-glow font-serif">☩</div>
    </div>
  );
}
