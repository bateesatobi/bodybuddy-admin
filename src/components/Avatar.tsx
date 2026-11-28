import { avatarColorFromName, initialsFromName } from '@boda/assets';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base' };

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className={cn('rounded-full object-cover', sizeMap[size], className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold text-ink',
        sizeMap[size],
        className,
      )}
      style={{ backgroundColor: avatarColorFromName(name) }}
    >
      {initialsFromName(name)}
    </span>
  );
}