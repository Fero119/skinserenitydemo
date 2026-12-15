import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type ConsultationInterest =
  | 'Injectables & Fillers'
  | 'Face & Body'
  | 'Health & Wellness'
  | 'VIP membership'
  | 'Not sure yet';

interface OpenBookingOptions {
  returnFocusEl?: HTMLElement | null;
  treatmentName?: string;
  initialInterest?: ConsultationInterest;
}

interface BookingContextValue {
  isOpen: boolean;
  preselectedInterest: ConsultationInterest | null;
  openBookingChooser: (options?: OpenBookingOptions) => void;
  closeBookingChooser: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedInterest, setPreselectedInterest] =
    useState<ConsultationInterest | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openBookingChooser = useCallback((options?: OpenBookingOptions) => {
    returnFocusRef.current =
      options?.returnFocusEl ?? (document.activeElement as HTMLElement | null);
    setPreselectedInterest(options?.initialInterest ?? null);
    setIsOpen(true);
  }, []);

  const closeBookingChooser = useCallback(() => {
    setIsOpen(false);
    const target = returnFocusRef.current;
    requestAnimationFrame(() => {
      target?.focus();
    });
  }, []);

  return (
    <BookingContext.Provider
      value={{
        isOpen,
        preselectedInterest,
        openBookingChooser,
        closeBookingChooser,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return ctx;
}
