import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { notFoundCopy, seo } from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({
    title: seo.routes.notFound.title,
    description: seo.routes.notFound.description,
  });

  const { openBookingChooser } = useBooking();

  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl rounded-[16px] border border-ink/10 bg-pearl p-6 sm:p-8">
          <h1
            tabIndex={-1}
            className="font-serif text-[35px] font-medium leading-[1.15] tracking-[-0.02em] text-ink sm:text-[44px]"
          >
            {notFoundCopy.heading}
          </h1>

          <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
            {notFoundCopy.body}
          </p>

          <ul className="mt-6 flex flex-wrap gap-3">
            {notFoundCopy.links.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-flex h-[48px] items-center justify-center whitespace-nowrap rounded-full border border-tide px-5 text-[16px] font-semibold text-tide transition-colors duration-150 hover:bg-mist"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-ink/10 pt-6">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              onClick={openBookingChooser}
              className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-150 hover:bg-rose-hover"
            >
              {notFoundCopy.primaryCta}
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
