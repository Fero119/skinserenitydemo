import { motion } from 'motion/react';
import { Phone } from 'lucide-react';
import { business, navigation } from '../content/site';
import { useBooking } from '../context/BookingContext';
import { TrackedLink } from './TrackedLink';

export function MobileActionBar() {
  const { openBookingChooser } = useBooking();

  return (
    <div
      role="region"
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-pearl px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-mobile-bar)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5 sm:gap-3">
        <TrackedLink
          trackingType="phone"
          phoneLine="guest_relations"
          href={business.phones.guestRelationsHref}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-tide bg-pearl px-2.5 text-[14px] font-semibold text-tide transition-colors duration-200 hover:bg-mist sm:px-3 sm:text-[15px]"
        >
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{navigation.mobileCallLabel}</span>
        </TrackedLink>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          onClick={openBookingChooser}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-2.5 text-[14px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover sm:px-3 sm:text-[15px]"
        >
          {navigation.mobileBookLabel}
        </motion.button>
      </div>
    </div>
  );
}
