import { aboutCopy, provider, seo, siteMedia } from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ClinicPhotoPlaceholder } from '../components/ClinicPhotoPlaceholder';
import { EditorialReveal } from '../components/EditorialReveal';
import { FinalCtaBand } from '../components/FinalCtaBand';
import { IllustrativeBadge } from '../components/IllustrativeBadge';

export function AboutPage() {
  useDocumentMeta({
    title: seo.routes.about.title,
    description: seo.routes.about.description,
  });

  return (
    <div>
      {/* Intro — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1
              tabIndex={-1}
              className="font-serif text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink"
            >
              {aboutCopy.heading}
            </h1>
            <p className="mt-6 max-w-[62ch] text-[18px] leading-[1.6] text-ink/85 md:text-[20px]">
              {aboutCopy.intro}
            </p>
          </div>
        </div>
      </section>

      {/* Provider section — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <EditorialReveal>
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Restyled clinic portrait placeholder */}
              <div className="lg:col-span-5">
                <ClinicPhotoPlaceholder
                  label={aboutCopy.providerPortraitPlaceholder}
                  aspectClass="aspect-[4/5]"
                  radiusClass="rounded-[28px]"
                />
              </div>

              {/* Bio, credentials, focus areas */}
              <div className="lg:col-span-7">
                <h2 className="font-serif text-[32px] font-medium leading-[1.18] tracking-[-0.01em] text-ink sm:text-[35px]">
                  {provider.name}
                </h2>
                <p className="mt-2 text-[16px] font-medium text-tide">
                  {provider.title}
                </p>

                <p className="mt-5 max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]">
                  {aboutCopy.providerBio}
                </p>

                <div className="mt-8 border-t border-ink/10 pt-6">
                  <h3 className="font-serif text-[22px] font-medium text-ink">
                    {aboutCopy.credentialsLabel}
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {provider.credentials.map((credential) => (
                      <li
                        key={credential}
                        className="flex items-start gap-3 text-[16px] leading-[1.55] text-ink/85 md:text-[17px]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tide"
                        />
                        <span>{credential}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-6">
                  <h3 className="font-serif text-[22px] font-medium text-ink">
                    {aboutCopy.focusLabel}
                  </h3>
                  <p className="mt-2 max-w-[62ch] text-[16px] leading-[1.6] text-ink/85 md:text-[17px]">
                    {provider.focus}
                  </p>
                </div>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Full-width reception image (max 1280px, 28px radius) above "Our approach" — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[28px] border border-ink/10 bg-pearl">
            <img
              src={siteMedia.aboutReception.src}
              alt={siteMedia.aboutReception.alt}
              width={siteMedia.aboutReception.width}
              height={siteMedia.aboutReception.height}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <IllustrativeBadge />
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 md:mt-20 lg:px-8">
          <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
            {aboutCopy.approachHeading}
          </h2>

          <ul className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
            {aboutCopy.approachPoints.map((point) => (
              <li
                key={point.title}
                className="flex h-full flex-col rounded-[16px] border border-ink/10 bg-pearl p-6"
              >
                <h3 className="font-serif text-[22px] font-medium text-ink">
                  {point.title}
                </h3>
                <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80 md:text-[17px]">
                  {point.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Clinic interior photo demo placeholders — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-[28px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[35px]">
            {aboutCopy.galleryHeading}
          </h2>

          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
            {aboutCopy.galleryPlaceholders.map((placeholder) => (
              <ClinicPhotoPlaceholder
                key={placeholder}
                label={placeholder}
                aspectClass="aspect-[3/2]"
                radiusClass="rounded-[16px]"
              />
            ))}
          </div>
        </div>
      </section>

      <FinalCtaBand />
    </div>
  );
}
