import { useState } from 'react';
import { demoBanner } from '../content/site';

function readDismissedState(): boolean {
  try {
    return window.sessionStorage.getItem(demoBanner.storageKey) === 'true';
  } catch {
    return false;
  }
}

export function DemoBanner() {
  const [dismissed, setDismissed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? readDismissedState() : false
  );

  if (dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(demoBanner.storageKey, 'true');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  return (
    <div
      role="region"
      aria-label="Design concept notice"
      className="dark-surface relative z-40 border-b border-stone/15 bg-footer text-stone"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-[13px] leading-snug sm:px-6 lg:px-8">
        <p className="text-stone/95">{demoBanner.message}</p>
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[2px] px-3 font-serif text-[13px] tracking-[0.06em] uppercase text-sage underline decoration-sage/60 underline-offset-4 transition-colors duration-150 hover:text-stone"
        >
          {demoBanner.dismissLabel}
        </button>
      </div>
    </div>
  );
}
