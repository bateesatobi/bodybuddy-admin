import { cn } from '@/lib/utils';
import { useEffect, useRef } from 'react';

const LENGTH = 6;

type OtpBoxesProps = {
  value: string;
  onChange: (next: string) => void;
  autoFocus?: boolean;
  className?: string;
};

export function OtpBoxes({ value, onChange, autoFocus = true, className }: OtpBoxesProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const digits = value.replace(/\D/g, '').slice(0, LENGTH).split('');

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  return (
    <div className={cn('relative mx-auto w-full max-w-sm', className)}>
      <div className="flex justify-center gap-2.5">
        {Array.from({ length: LENGTH }).map((_, i) => {
          const filled = Boolean(digits[i]);
          const active = i === digits.length || (digits.length === LENGTH && i === LENGTH - 1);
          return (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              onClick={() => inputRef.current?.focus()}
              className={cn(
                'flex h-14 w-11 items-center justify-center rounded-xl border-2 bg-surface-elevated text-2xl font-bold text-ink transition',
                filled ? 'border-ink' : 'border-border-input',
                active && 'border-primary shadow-[0_0_0_3px_rgba(255,212,59,0.25)]',
              )}
              aria-hidden
            >
              {digits[i] ?? ''}
            </button>
          );
        })}
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, LENGTH))}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={LENGTH}
        aria-label="Verification code"
        className="absolute inset-0 h-full w-full cursor-text opacity-[0.02]"
      />
    </div>
  );
}
