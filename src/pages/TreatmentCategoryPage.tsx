import { Link, useParams } from 'react-router-dom';
import {
  getCategoryBySlug,
  getTreatmentsByCategory,
  treatmentsCopy,
} from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { FinalCtaBand } from '../components/FinalCtaBand';
import { IllustrativeBadge } from '../components/IllustrativeBadge';
import { NotFoundPage } from './NotFoundPage';

export function TreatmentCategoryPage() {
  const { category } = useParams();
  const categoryMeta = getCategoryBySlug(category);

  useDocumentMeta({
    title: categoryMeta?.seoTitle ?? '',
    description: categoryMeta?.seoDescription ?? '',
    enabled: Boolean(categoryMeta),
  });

  if (!categoryMeta) {
    return <NotFoundPage />;
  }

  const categoryTreatments = getTreatmentsByCategory(categoryMeta.slug);

  return (
    <div>
      {/* Header — mist */}
      <section className="bg-mist py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              to="/treatments"
              className="inline-flex min-h-[44px] items-center text-[16px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            >
              {treatmentsCopy.categoryPage.backToAllLabel}
            </Link>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h1
                tabIndex={-1}
                className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium leading-[1.12] tracking-[-0.02em] text-ink"
              >
                {categoryMeta.name}
              </h1>
              <p className="mt-4 text-[16px] tabular-nums text-tide">
                {categoryTreatments.length} treatments
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="group relative aspect-[3/2] w-full overflow-hidden rounded-[16px] border border-ink/10 bg-pearl">
                <img
                  src={categoryMeta.image.src}
                  alt={categoryMeta.image.alt}
                  width={categoryMeta.image.width}
                  height={categoryMeta.image.height}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="card-image-zoom h-full w-full object-cover"
                />
                <IllustrativeBadge />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Treatment list — pearl */}
      <section className="bg-pearl py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-4">
            {categoryTreatments.map((item) => (
              <article
                key={item.slug}
                className="flex flex-col justify-between gap-4 rounded-[16px] border border-ink/10 bg-mist p-6 sm:flex-row sm:items-center sm:gap-8"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-ink">
                      {item.name}
                    </h2>
                    {item.status === 'pending' && (
                      <span className="inline-flex items-center rounded-full border border-tide px-3 py-0.5 text-[13px] font-medium text-tide">
                        {treatmentsCopy.directory.pendingTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80">
                    {item.summary}
                  </p>
                </div>

                <div className="shrink-0">
                  <Link
                    to={`/treatments/${item.categorySlug}/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center whitespace-nowrap text-[16px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                  >
                    {treatmentsCopy.directory.learnMoreLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10">
            <Link
              to="/treatments"
              className="inline-flex h-[52px] items-center justify-center whitespace-nowrap rounded-full border border-tide bg-transparent px-6 text-[16px] font-semibold text-tide transition-colors duration-150 hover:bg-mist"
            >
              {treatmentsCopy.categoryPage.backToAllLabel}
            </Link>
          </div>
        </div>
      </section>

      <FinalCtaBand />
    </div>
  );
}
