import React from 'react';
import { type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  title?: string;
  icon?: LucideIcon;
  subtitle?: string;
}

export function Card({ children, className, title, icon: Icon, subtitle }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "bg-white p-8 rounded-2xl border border-black/[0.03] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]",
        className
      )}
    >
      {(title || Icon) && (
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-5">
            {Icon && (
              <div className="p-3.5 rounded-xl bg-cream border border-black/[0.03] shadow-sm">
                <Icon className="h-5 w-5 text-charcoal" />
              </div>
            )}
            <div>
              {title && <h3 className="text-xl font-serif text-charcoal tracking-tight">{title}</h3>}
              {subtitle && <p className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest">{subtitle}</p>}
            </div>
          </div>
        </div>
      )}
      {children}
    </motion.div>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'sage';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  isLoading?: boolean;
};

export function Button({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  leftIcon: LeftIcon, 
  rightIcon: RightIcon,
  isLoading, 
  children, 
  ...props 
}: ButtonProps) {
  const variants = {
    primary: "bg-charcoal text-white hover:bg-charcoal/90",
    secondary: "bg-cream text-charcoal hover:bg-cream/80 border border-black/[0.03]",
    sage: "bg-sage-600 text-white hover:bg-sage-700",
    ghost: "bg-transparent text-charcoal/40 hover:text-charcoal hover:bg-cream",
    outline: "bg-transparent text-charcoal border border-charcoal/10 hover:bg-charcoal hover:text-white"
  };

  const sizes = {
    sm: "px-4 py-2 text-[11px] h-9",
    md: "px-8 py-3 text-[13px] h-12",
    lg: "px-10 py-4 text-base h-14",
    xl: "px-12 py-6 text-lg font-medium h-20"
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none group",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-3" />
      ) : LeftIcon && <LeftIcon className="mr-2 h-4 w-4" />}
      {children}
      {!isLoading && RightIcon && <RightIcon className="ml-2 h-4 w-4" />}
    </button>
  );
}

export function Badge({ children, className, variant = 'default' }: { 
  children: React.ReactNode; 
  className?: string; 
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'sage'
}) {
  const variants = {
    default: "bg-cream text-charcoal/40 border border-black/[0.03]",
    sage: "bg-sage-600/5 text-sage-600 border border-sage-600/10",
    success: "bg-emerald-600/5 text-emerald-600 border border-emerald-600/10",
    warning: "bg-amber-600/5 text-amber-600 border border-amber-600/10",
    danger: "bg-rose-600/5 text-rose-600 border border-rose-600/10",
    info: "bg-blue-600/5 text-blue-600 border border-blue-600/10"
  };

  return (
    <span className={cn("inline-flex items-center rounded-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest", variants[variant], className)}>
      {children}
    </span>
  );
}
