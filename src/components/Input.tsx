import { cn } from '@/lib/utils';
import type { InputHTMLAttributes, ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
}

export function Input({
  className,
  label,
  hint,
  error,
  leftSlot,
  rightSlot,
  id,
  ...props
}: InputProps) {
  const inputId = id ?? props.name;
  return (
    <label className="flex w-full flex-col gap-1.5 text-sm text-ink">
      {label ? <span className="font-medium">{label}</span> : null}
      <span className="relative flex items-center">
        {leftSlot ? (
          <span className="pointer-events-none absolute left-3 text-text-muted">{leftSlot}</span>
        ) : null}
        <input
          id={inputId}
          className={cn(
            'min-h-touch w-full rounded-md border border-border-input bg-surface-elevated px-3 text-base text-ink placeholder:text-text-muted focus:border-primary',
            leftSlot ? 'pl-10' : undefined,
            rightSlot ? 'pr-10' : undefined,
            error && 'border-danger',
            className,
          )}
          {...props}
        />
        {rightSlot ? (
          <span className="absolute right-3 text-text-muted">{rightSlot}</span>
        ) : null}
      </span>
      {error ? <span className="text-sm text-danger">{error}</span> : null}
      {!error && hint ? <span className="text-text-muted">{hint}</span> : null}
    </label>
  );
}