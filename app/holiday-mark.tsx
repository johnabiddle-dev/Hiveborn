import type { ReactNode } from 'react';

export function HolidayRule() {
  return (
    <div className="mt-3 flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-10 bg-[#b0893e] sm:w-16" />
      <svg viewBox="0 0 32 32" className="h-5 w-5 text-[#1c3a2e]">
        <path fill="#1c3a2e" d="M16 18c-3 0-6 2-7 5 2-1 4-1 7-1s5 0 7 1c-1-3-4-5-7-5z" />
        <path fill="#7a1f2b" d="M8 14c2 2 3 4 3 6-3 0-5-1-6-3 1-1 2-2 3-3zm16 0c-2 2-3 4-3 6 3 0 5-1 6-3-1-1-2-2-3-3z" />
        <circle cx="16" cy="12" r="2.2" fill="#b0893e" />
      </svg>
      <span className="h-px w-10 bg-[#b0893e] sm:w-16" />
    </div>
  );
}

export function HolidayHeading({
  id,
  children,
  className = '',
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2 id={id} className="text-center text-3xl font-semibold tracking-tighter text-[#1c3a2e] sm:text-4xl">
        {children}
      </h2>
      <HolidayRule />
    </div>
  );
}
