'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import UserMenu from './components/UserMenu';
import { useAuth } from './contexts/AuthContext';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-900">
      <header className="bg-slate-800 shadow-lg border-b border-slate-700">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-400">EEmovel</h1>
          <UserMenu />
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-4xl font-semibold text-slate-200">MAP</p>
        </div>
      </main>
    </div>
  );
}
