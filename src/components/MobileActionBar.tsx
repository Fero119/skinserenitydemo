import { Phone } from 'lucide-react';
import { business, navigation } from '../content/site';
import { useBooking } from '../context/BookingContext';
import { TapButton } from './MotionPrimitives';
import { TrackedLink } from './TrackedLink';

export function MobileActionBar() {
  const { openBookingChooser } = useBooking();

  return (
    <div
      role="region"
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-linen bg-stone px-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[var(--shadow-mobile-bar)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
        <TrackedLink
          href={business.phones.guestRelationsHref}
          location="mobile_bar"
          line="guest_relations"
          className="btn-secondary px-3 text-[14px]"
        >
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{navigation.mobileCallLabel}</span>
        </TrackedLink>
        <TapButton
          type="button"
          onClick={() => openBookingChooser()}
          className="btn-primary px-3 text-[14px]"
        >
          {navigation.mobileBookLabel}
        </TapButton>
      </div>
    </div>
  );
}
