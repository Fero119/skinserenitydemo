import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { getPostBySlug } from '../content/posts';
import {
  blogCopy,
  seo,
  siteMedia,
  treatments,
  treatmentsCopy,
} from '../content/site';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { IllustrativeBadge } from '../components/IllustrativeBadge';
import { NotFoundPage } from './NotFoundPage';

export function BlogPostPage() {
  const { slug } = useParams();
  const { openBookingChooser } = useBooking();
  const post = getPostBySlug(slug);

  useDocumentMeta({
    title: post?.seoTitle ?? seo.routes.notFound.title,
    description: post?.seoDescription ?? seo.routes.notFound.description,
    enabled: Boolean(post),
  });

  useEffect(() => {
    if (!post) return;
    trackEvent('blog_article_view', { slug: post.slug });
  }, [post]);

  if (!post) {
    return <NotFoundPage />;
  }

  const relatedTreatments = treatments.filter((item) =>
    post.relatedTreatmentSlugs.includes(item.slug)
  );

  return (
    <div>
      {/* Article — mist */}
      <article className="bg-mist py-12 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-[62ch]">
            <Link
              to="/blog"
              className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            >
              {blogCopy.backToJournalLabel}
            </Link>

            {post.sampleBanner && (
              <div
                role="note"
                className="mt-6 rounded-[16px] border border-dashed border-tide/40 bg-pearl px-5 py-3.5 text-[15px] font-medium text-tide"
              >
                {post.sampleBanner}
              </div>
            )}

            <h1
              tabIndex={-1}
              className="mt-6 font-serif text-[clamp(2.25rem,4.5vw,3.4375rem)] font-medium leading-[1.12] tracking-[-0.02em] text-ink"
            >
              {post.title}
            </h1>

            <p className="mt-4 text-[15px] leading-relaxed text-tide">
              <span>By {post.author}</span>
              <span aria-hidden="true"> · </span>
              <span>Reviewed by {post.reviewer}</span>
              <span aria-hidden="true"> · </span>
              <span>{post.date}</span>
            </p>

            <div className="relative mt-8 aspect-[3/2] w-full overflow-hidden rounded-[28px] border border-ink/10 bg-pearl">
              <img
                src={siteMedia.blogConsultation.src}
                alt={siteMedia.blogConsultation.alt}
                width={siteMedia.blogConsultation.width}
                height={siteMedia.blogConsultation.height}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <IllustrativeBadge />
            </div>

            <div className="mt-10 space-y-8 border-t border-ink/10 pt-8">
              {post.body.map((section, idx) => (
                <section key={section.heading ?? `intro-${idx}`}>
                  {section.heading && (
                    <h2 className="font-serif text-[26px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[28px]">
                      {section.heading}
                    </h2>
                  )}
                  <div className={section.heading ? 'mt-3 space-y-4' : 'space-y-4'}>
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="max-w-[62ch] text-[17px] leading-[1.6] text-ink/85 md:text-[18px]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Article consultation CTA */}
            <div className="mt-12 rounded-[16px] border border-ink/10 bg-pearl p-6">
              <h2 className="font-serif text-[22px] font-medium tracking-[-0.01em] text-ink">
                {blogCopy.ctaHeading}
              </h2>
              <div className="mt-5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  onClick={openBookingChooser}
                  className="inline-flex h-[52px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-rose px-6 text-[16px] font-semibold text-pearl transition-colors duration-150 hover:bg-rose-hover"
                >
                  {blogCopy.ctaLabel}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Related treatment links — pearl */}
      {relatedTreatments.length > 0 && (
        <section className="bg-pearl py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-[28px] font-medium tracking-[-0.01em] text-ink sm:text-[35px]">
              {blogCopy.relatedTreatmentsHeading}
            </h2>
            <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
              {relatedTreatments.map((item) => (
                <article
                  key={item.slug}
                  className="flex h-full flex-col justify-between rounded-[16px] border border-ink/10 bg-mist p-6"
                >
                  <div>
                    <h3 className="font-serif text-[22px] font-medium text-ink">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-[14px] text-tide">{item.category}</p>
                    <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-ink/80">
                      {item.summary}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      to={`/treatments/${item.categorySlug}/${item.slug}`}
                      className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                    >
                      {treatmentsCopy.directory.learnMoreLabel}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
