import { ReactNode } from 'react';

type CardProps = {
  title?: string;
  children: ReactNode;
  rightSlot?: ReactNode;
};

export function Card({ title, children, rightSlot }: CardProps) {
  return (
    <section className="rounded-2xl border border-slate-700/50 bg-slate-900/75 p-5 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.8)] backdrop-blur">
      {(title || rightSlot) && (
        <header className="mb-4 flex items-center justify-between">
          {title ? <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-cyan-200/80">{title}</h3> : <span />}
          {rightSlot}
        </header>
      )}
      {children}
    </section>
  );
}
