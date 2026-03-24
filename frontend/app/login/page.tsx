'use client';

import { Music2 } from 'lucide-react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '../../components/login-form';
import { Card } from '../../components/ui/card';
import { useAuthStore } from '../../store/auth-store';

export default function LoginPage() {
  const router = useRouter();
  const hydrate = useAuthStore((state) => state.hydrate);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.24),transparent_40%),radial-gradient(circle_at_85%_20%,rgba(251,146,60,0.2),transparent_35%),linear-gradient(130deg,#020617,#0f172a_50%,#111827)]" />

      <Card>
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-cyan-400/20 p-2 text-cyan-300">
            <Music2 size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-100">Laser Harp Web System</h1>
            <p className="text-sm text-slate-300">Acesse para controlar seu instrumento em tempo real.</p>
          </div>
        </div>

        <LoginForm />
      </Card>
    </main>
  );
}
