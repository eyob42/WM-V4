'use client';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <MobileNav />
      <main className="md:pl-[200px] pb-20 md:pb-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
