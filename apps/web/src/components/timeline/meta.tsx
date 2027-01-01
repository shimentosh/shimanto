import Image from 'next/image';
import photo from '../../../public/me/shimanto.png';

/** "7 Dec 2026" from an ISO date (the date it happened, in Dhaka time). */
export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  });
}

/** The round profile picture. */
export function Avatar({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <Image
      src={photo}
      alt=""
      width={size}
      height={size}
      sizes={`${size}px`}
      className={`bg-ink/10 shrink-0 rounded-full object-cover object-top ${className ?? ''}`}
      style={{ width: size, height: size }}
    />
  );
}

/** The green check next to the name. */
export function Verified({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label="Verified" className={`shrink-0 ${className}`}>
      <path
        fill="var(--color-build)"
        d="M12 1.8l2.4 1.7 2.9-.2 1 2.7 2.5 1.5-.6 2.9 1.2 2.6-2 2.1-.3 2.9-2.8.8-1.6 2.4-2.8-.8-2.7 1.2-1.9-2.2-2.9-.4-.6-2.9-2.2-1.9 1.1-2.7-.8-2.8 2.4-1.7.6-2.9 2.9-.3z"
      />
      <path
        d="M7.8 12.3l2.8 2.8 5.6-6"
        fill="none"
        stroke="#0e0f0c"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
