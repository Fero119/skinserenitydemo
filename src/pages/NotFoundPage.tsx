import { seo } from '../content/site';
import { TapLink } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta(seo.notFound.title, seo.notFound.description);

  return (
    <section className="bg-stone py-24 lg:py-32">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h1
          tabIndex={-1}
          className="font-serif text-[38px] font-normal leading-[1.1] text-forest sm:text-[52px]"
        >
          We couldn&apos;t find that page
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-[18px] leading-[1.7] text-charcoal">
          It may have moved. Try one of these:
        </p>

        <nav
          aria-label="Helpful pages"
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <TapLink to="/treatments" className="btn-secondary">
            Treatments
          </TapLink>
          <TapLink to="/vip-program" className="btn-secondary">
            VIP Program
          </TapLink>
          <TapLink to="/contact" className="btn-secondary">
            Contact
          </TapLink>
        </nav>

        <div className="mt-8 flex justify-center">
          <TapLink to="/" className="btn-primary">
            Return home
          </TapLink>
        </div>
      </div>
    </section>
  );
}
