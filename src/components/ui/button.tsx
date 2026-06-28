import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className, 
  variant = 'primary', 
  ...props 
}) => {
  const variants = {
    primary: 'bg-stone-900 text-white hover:bg-stone-800',
    secondary: 'bg-stone-100 text-stone-900 hover:bg-stone-200',
    outline: 'bg-transparent border border-stone-200 text-stone-600 hover:border-stone-900 hover:text-stone-900',
    ghost: 'bg-transparent text-stone-500 hover:bg-stone-100'
  };

  return (
    <button
      className={cn(
        'px-8 py-4 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] transition-all duration-700 disabled:opacity-30 disabled:cursor-not-allowed',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
