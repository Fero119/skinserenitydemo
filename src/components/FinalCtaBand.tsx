import { motion } from 'motion/react';
import { business, homeCopy, siteMedia } from '../content/site';
import { useBooking } from '../context/BookingContext';
import { EditorialReveal } from './EditorialReveal';
import { TrackedLink } from './TrackedLink';

export function FinalCtaBand() {
  const { openBookingChooser } = useBooking();

  return (
    <section className="relative overflow-hidden bg-ink py-16 text-mist md:py-24">
      {/* Decorative water caustic backdrop at 18% opacity so text keeps AA/AAA contrast */}
      <img
        src={siteMedia.ctaWater.src}
        alt=""
        aria-hidden="true"
        width={siteMedia.ctaWater.width}
        height={siteMedia.ctaWater.height}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.18]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <EditorialReveal className="max-w-3xl">
          <h2 className="font-serif text-[35px] font-medium leading-[1.15] tracking-[-0.01em] text-mist sm:text-[44px]">
            {homeCopy.finalCta.heading}
          </h2>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              onClick={openBookingChooser}
              className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-200 hover:bg-rose-hover"
            >
              {homeCopy.finalCta.primaryCta}
            </motion.button>

            <TrackedLink
              trackingType="phone"
              phoneLine="guest_relations"
              href={business.phones.guestRelationsHref}
              className="inline-flex h-[52px] items-center justify-center whitespace-nowrap rounded-full border border-seaglass px-6 text-[16px] font-semibold tabular-nums text-mist transition-colors duration-200 hover:bg-pearl/10"
            >
              {homeCopy.finalCta.secondaryPhoneLabel}
            </TrackedLink>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
