import { cn } from '@/lib/utils';
import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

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
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? props.name ?? autoId;
  const feedbackId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  const describedBy = [ariaDescribedBy, feedbackId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex w-full flex-col gap-1.5 text-sm text-ink">
      {label ? (
        <label htmlFor={inputId} className="font-medium">
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {leftSlot ? (
          <span className="pointer-events-none absolute left-3 text-text-muted" aria-hidden>
            {leftSlot}
          </span>
        ) : null}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-touch w-full rounded-md border border-border-input bg-surface-elevated px-3 text-base text-ink placeholder:text-text-muted focus:border-ink',
            leftSlot ? 'pl-10' : undefined,
            rightSlot ? 'pr-10' : undefined,
            error && 'border-danger',
            className,
          )}
          {...props}
        />
        {rightSlot ? (
          <span className="absolute right-3 flex items-center text-text-muted">{rightSlot}</span>
        ) : null}
      </div>
      {error ? (
        <span id={`${inputId}-error`} className="text-sm text-danger" role="alert">
          {error}
        </span>
      ) : null}
      {!error && hint ? (
        <span id={`${inputId}-hint`} className="text-xs text-text-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
