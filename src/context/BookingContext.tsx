import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ConsultationInterest } from '../content/site';

export interface OpenBookingOptions {
  initialInterest?: ConsultationInterest;
  startInForm?: boolean;
  returnFocusEl?: HTMLElement | null;
}

interface BookingContextValue {
  isOpen: boolean;
  initialInterest: ConsultationInterest | null;
  startInForm: boolean;
  openBookingChooser: (options?: OpenBookingOptions | unknown) => void;
  closeBookingChooser: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

function isBookingOptions(value: unknown): value is OpenBookingOptions {
  return (
    typeof value === 'object' &&
    value !== null &&
    ('initialInterest' in value ||
      'startInForm' in value ||
      'returnFocusEl' in value)
  );
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialInterest, setInitialInterest] =
    useState<ConsultationInterest | null>(null);
  const [startInForm, setStartInForm] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const openBookingChooser = useCallback((options?: OpenBookingOptions | unknown) => {
    if (isBookingOptions(options)) {
      previousFocusRef.current =
        options.returnFocusEl ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      setInitialInterest(options.initialInterest ?? null);
      setStartInForm(options.startInForm ?? false);
    } else {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setInitialInterest(null);
      setStartInForm(false);
    }
    setIsOpen(true);
  }, []);

  const closeBookingChooser = useCallback(() => {
    setIsOpen(false);
    const trigger = previousFocusRef.current;
    previousFocusRef.current = null;
    if (trigger && trigger.isConnected) {
      requestAnimationFrame(() => {
        trigger.focus();
      });
    }
  }, []);

  return (
    <BookingContext.Provider
      value={{
        isOpen,
        initialInterest,
        startInForm,
        openBookingChooser,
        closeBookingChooser,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used inside BookingProvider');
  }
  return ctx;
}
