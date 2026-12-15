import {
  business,
  homeCopy,
  navigation,
  provider,
  seo,
} from '../content/site';
import { ClinicPhotoPlaceholder } from '../components/ClinicPhotoPlaceholder';
import { IllustrativeImage } from '../components/IllustrativeImage';
import {
  CenteredSectionRule,
  TapButton,
} from '../components/MotionPrimitives';
import { TrackedLink } from '../components/TrackedLink';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const APPROACH_POINTS = [
  {
    title: 'Evaluation first',
    body: 'We assess your goals and health before recommending anything.',
  },
  {
    title: 'Honest recommendations',
    body: "If a treatment isn't right for you, we'll say so.",
  },
  {
    title: 'Aesthetics and wellness together',
    body: 'Care for how you look and how you feel, in one place.',
  },
] as const;

export function AboutPage() {
  useDocumentMeta(seo.about.title, seo.about.description);
  const { openBookingChooser } = useBooking();

  return (
    <div>
      {/* Header band */}
      <section className="border-b border-linen bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 tabIndex={-1} className="font-serif font-normal text-forest">
              About Skin Serenity
            </h1>
            <p className="prose-measure mt-6 text-[18px] leading-[1.7] text-charcoal">
              Skin Serenity is a medical spa in Bay Ridge, Brooklyn that brings
              aesthetic treatments and integrative wellness care under one roof,
              with a physician at the centre of every plan.
            </p>
          </div>
        </div>
      </section>

      {/* Provider band */}
      <section className="border-b border-linen bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Portrait placeholder */}
            <div className="lg:col-span-5">
              <ClinicPhotoPlaceholder
                ariaLabel={homeCopy.provider.portraitPlaceholder}
                subtitle={homeCopy.provider.portraitPlaceholder}
                className="aspect-[4/5]"
              />
            </div>

            {/* Provider bio & credentials */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <p className="font-serif text-[14px] tracking-[0.06em] uppercase text-forest">
                  {provider.title}
                </p>
                <h2 className="mt-2 font-serif font-normal text-forest">
                  {provider.name}
                </h2>
              </div>

              <p className="prose-measure text-[17px] leading-[1.7] text-charcoal">
                Dr. Suponya trained in internal medicine at New York Methodist
                Hospital and holds an MD and a PhD in Immunology. She has
                practised internal medicine for more than 20 years and brings
                that training to aesthetic and functional medicine.
              </p>

              <div className="border-t border-linen pt-6">
                <h3 className="font-serif text-[20px] font-normal text-forest">
                  Credentials
                </h3>
                <ul className="mt-3 space-y-2.5 text-[16px] leading-[1.65] text-charcoal">
                  {provider.credentials.map((credential) => (
                    <li key={credential} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                      />
                      <span>{credential}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-linen pt-6">
                <h3 className="font-serif text-[20px] font-normal text-forest">
                  Clinical focus
                </h3>
                <p className="mt-2 text-[16px] leading-[1.7] text-charcoal">
                  {provider.focus}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our approach band (three unnumbered points) */}
      <section className="border-b border-linen bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-normal text-forest">Our approach</h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {APPROACH_POINTS.map((point) => (
              <div
                key={point.title}
                className="card-interactive rounded-[2px] border border-linen bg-white p-6 sm:p-8"
              >
                <h3 className="font-serif text-[24px] font-normal leading-snug text-forest">
                  {point.title}
                </h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-charcoal">
                  {point.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full-width reception image & clinic interior placeholders band */}
      <section className="border-b border-linen bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <IllustrativeImage
            src="/images/about-reception.webp"
            alt="Reception area with an oak desk and sage feature wall"
            width={1600}
            height={900}
            className="aspect-[16/9] w-full border border-linen"
          />

          {/* 3-image row */}
          <div className="mt-12">
            <h2 className="font-serif text-[28px] font-normal text-forest md:text-[32px]">
              Clinic interior photos (demo placeholder)
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((slot) => (
                <ClinicPhotoPlaceholder
                  key={slot}
                  ariaLabel={`Clinic interior photo ${slot} (demo placeholder)`}
                  subtitle={`Clinic interior photo ${slot} (demo placeholder)`}
                  className="aspect-[4/3]"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA band */}
      <section className="dark-surface bg-forest py-20 text-stone lg:py-24">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-stone">{homeCopy.finalCta.heading}</h2>
          <CenteredSectionRule tone="sage" />
          <div className="mt-8 flex flex-col items-center gap-4">
            <TapButton
              type="button"
              onClick={(e) =>
                openBookingChooser({ returnFocusEl: e.currentTarget })
              }
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[2px] bg-sage px-[28px] font-serif text-[15px] font-normal tracking-[0.06em] uppercase text-charcoal transition-colors duration-200 hover:bg-stone hover:text-charcoal"
            >
              {navigation.ctaLabel}
            </TapButton>
            <TrackedLink
              href={business.phones.guestRelationsHref}
              location="about_final_cta"
              line="guest_relations"
              className="inline-flex min-h-[44px] items-center font-sans text-[15px] font-semibold tabular-nums text-stone underline decoration-stone/70 underline-offset-4 transition-colors duration-150 hover:text-white"
            >
              Call {business.phones.guestRelations}
            </TrackedLink>
          </div>
        </div>
      </section>
    </div>
  );
}
