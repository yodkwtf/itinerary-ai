import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { brand } from '@/config/brand';

export function Logo({
  href = '/',
  className = '',
  showText = true,
}: {
  href?: string;
  className?: string;
  showText?: boolean;
}) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white">
        <MapPin className="h-5 w-5" strokeWidth={2.5} />
      </span>
      {showText && (
        <span className="text-lg font-bold tracking-tight text-stone-900">{brand.name}</span>
      )}
    </Link>
  );
}
