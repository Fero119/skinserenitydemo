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
      // Ignore storage errors in restricted browsing contexts
    }
  };

  return (
    <div
      role="region"
      aria-label="Design concept notice"
      className="bg-ink text-mist border-b border-pearl/10"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-1.5 text-[14px] leading-snug sm:px-6 lg:px-8">
        <p className="text-mist/95">{demoBanner.message}</p>
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3 text-[14px] font-medium text-seaglass underline decoration-seaglass/60 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
        >
          {demoBanner.dismissLabel}
        </button>
      </div>
    </div>
  );
}
