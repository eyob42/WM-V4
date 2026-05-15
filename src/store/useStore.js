'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set) => ({
      // Language preference — persisted in localStorage
      lang: 'amharic',
      setLang: (lang) => set({ lang }),

      // Dashboard stats — loaded from API on mount
      stats: {
        level: 1,
        currentStanzaIndex: 0,
        currentStanza: null,
        levelLabel: '',
        xp: 0,
        streak: 0,
        mastered: 0,
        dueToday: 0,
        dueStanzas: [],
        progressPct: 0,
        totalStanzas: 64,
        name: '',
        preferredLang: 'amharic',
      },
      setStats: (stats) => set({ stats }),

      // Exam cooldown — persisted so it survives page refresh
      examFailedAt: {},   // { [stanzaId]: timestamp }
      setExamFailedAt: (stanzaId) =>
        set((s) => ({
          examFailedAt: { ...s.examFailedAt, [stanzaId]: Date.now() },
        })),
      clearExamFailedAt: (stanzaId) =>
        set((s) => {
          const next = { ...s.examFailedAt };
          delete next[stanzaId];
          return { examFailedAt: next };
        }),
    }),
    {
      name: 'wudase-v4-store',
      partialize: (state) => ({
        lang:         state.lang,
        examFailedAt: state.examFailedAt,
      }),
    }
  )
);
