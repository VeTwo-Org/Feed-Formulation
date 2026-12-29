import Image from 'next/image';

import { cn } from '@/lib/utils';

export function VeTwoLogo({
  className,
  variant = 'auto',
  alt = 'VeTwo',
}: {
  className?: string;
  /** "auto" swaps light/dark artwork with the theme; "dark" is for dark surfaces. */
  variant?: 'auto' | 'dark';
  alt?: string;
}) {
  if (variant === 'dark') {
    return (
      <span className={cn('relative block shrink-0', className)}>
        <Image src="/images/Logo-Dark.png" alt={alt} fill sizes="48px" className="object-contain" />
      </span>
    );
  }

  return (
    <span className={cn('relative block shrink-0', className)}>
      <Image
        src="/images/Logo-Light.png"
        alt={alt}
        fill
        sizes="48px"
        className="object-contain dark:hidden"
      />
      <Image
        src="/images/Logo-Dark.png"
        alt={alt}
        fill
        sizes="48px"
        className="hidden object-contain dark:block"
      />
    </span>
  );
}
