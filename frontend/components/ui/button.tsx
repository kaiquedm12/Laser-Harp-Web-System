import { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'danger';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

const variants: Record<Variant, string> = {
  primary:
    'bg-cyan-400 text-slate-950 hover:bg-cyan-300 disabled:bg-cyan-200/50 disabled:text-slate-900/50',
  secondary:
    'bg-slate-700 text-slate-100 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500',
  danger: 'bg-rose-500 text-white hover:bg-rose-400 disabled:bg-rose-300/40',
};

export function Button({
  variant = 'primary',
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${variants[variant]} ${className || ''}`}
      {...props}
    >
      {children}
    </button>
  );
}
