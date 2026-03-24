'use client';

import { FormEvent, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { login, register } from '../services/auth';
import { useAuthStore } from '../store/auth-store';
import { Button } from './ui/button';

export function LoginForm() {
  const router = useRouter();
  const saveAuth = useAuthStore((state) => state.login);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('admin@laserharp.local');
  const [password, setPassword] = useState('12345678');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const authResponse =
        mode === 'login'
          ? await login(email, password)
          : await register(email, password);

      saveAuth(authResponse);
      toast.success('Autenticação realizada com sucesso');
      router.push('/dashboard');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409 && mode === 'register') {
          toast.error('Este e-mail já está em uso. Tente outro e-mail.');
        } else if (error.response?.status === 401) {
          toast.error('Credenciais inválidas.');
        } else {
          toast.error('Falha ao autenticar. Verifique backend e conexão.');
        }
      } else {
        toast.error('Falha ao autenticar. Verifique credenciais e backend.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full space-y-4">
      <div className="space-y-1">
        <label className="text-sm text-slate-300">E-mail</label>
        <input
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none ring-cyan-300/40 transition focus:ring-2"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm text-slate-300">Senha</label>
        <input
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none ring-cyan-300/40 transition focus:ring-2"
          type="password"
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      <div className="flex gap-2">
        <Button disabled={loading} type="submit" className="flex-1">
          {loading ? 'Carregando...' : mode === 'login' ? 'Entrar' : 'Registrar'}
        </Button>
        <Button
          disabled={loading}
          variant="secondary"
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login' ? 'Criar conta' : 'Voltar'}
        </Button>
      </div>
    </form>
  );
}
