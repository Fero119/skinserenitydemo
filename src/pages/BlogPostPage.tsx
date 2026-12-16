import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPostBySlug } from '../content/posts';
import { business, navigation, seo } from '../content/site';
import { IllustrativeImage } from '../components/IllustrativeImage';
import { TapButton, TapLink } from '../components/MotionPrimitives';
import { TrackedLink } from '../components/TrackedLink';
import { useBooking } from '../context/BookingContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { trackEvent } from '../lib/analytics';
import { NotFoundPage } from './NotFoundPage';

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = getPostBySlug(slug);
  const { openBookingChooser } = useBooking();

  useDocumentMeta(
    post
      ? `${post.title.replace(/ \(sample article\)$/i, '')} | Skin Serenity`
      : seo.notFound.title,
    post ? post.excerpt : seo.notFound.description
  );

  useEffect(() => {
    if (post) {
      trackEvent('blog_article_view', { slug: post.slug });
    }
  }, [post]);

  if (!post) {
    return <NotFoundPage />;
  }

  return (
    <div>
      {/* Sample banner */}
      <div className="border-b border-linen bg-linen/70 px-4 py-3 text-center text-[14px] font-semibold text-forest">
        Sample article for this demo.
      </div>

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-linen bg-stone px-4 py-1 sm:px-6 lg:px-8"
      >
        <ol className="mx-auto flex max-w-4xl flex-wrap items-center gap-1.5 text-[14px] text-forest">
          <li>
            <Link
              to="/"
              className="inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4 hover:opacity-75"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to="/blog"
              className="inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4 hover:opacity-75"
            >
              Skin and wellness journal
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-charcoal">
            {post.title}
          </li>
        </ol>
      </nav>

      {/* Article body in a 68ch column */}
      <article className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="prose-measure mx-auto">
            <p className="text-[14px] font-semibold text-forest">{post.date}</p>

            <h1
              tabIndex={-1}
              className="mt-3 font-serif text-[36px] font-normal leading-[1.12] text-forest sm:text-[48px]"
            >
              {post.title}
            </h1>

            <p className="mt-5 border-y border-linen py-4 text-[14px] leading-relaxed text-charcoal/85">
              By <span className="font-semibold text-forest">{post.author}</span>
              . Reviewed by{' '}
              <span className="font-semibold text-forest">{post.reviewer}</span>
            </p>

            <IllustrativeImage
              src="/images/blog-consultation.webp"
              alt="Notebook, pen and tea on a consultation desk"
              width={1200}
              height={800}
              className="mt-8 aspect-[3/2] w-full border border-linen"
            />

            <div className="mt-10 space-y-10">
              {post.body.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-serif text-[28px] font-normal leading-snug text-forest sm:text-[32px]">
                    {section.heading}
                  </h2>
                  <div className="mt-4 space-y-4 text-[17px] leading-[1.75] text-charcoal">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Related treatments */}
            {post.relatedTreatmentSlugs.length > 0 && (
              <div className="mt-12 border-t border-linen pt-8">
                <h2 className="font-serif text-[24px] font-normal text-forest">
                  Related treatments
                </h2>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {post.relatedTreatmentSlugs.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={`/treatments/${item.categorySlug}/${item.slug}`}
                        className="inline-flex min-h-[44px] items-center rounded-[2px] border border-linen bg-stone px-4 py-2 text-[15px] text-forest transition-colors hover:border-forest hover:bg-linen"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Sage CTA box */}
            <div className="mt-12 rounded-[2px] border border-linen bg-stone p-6 sm:p-8">
              <h2 className="font-serif text-[26px] font-normal text-forest">
                Ready for your complimentary consultation?
              </h2>
              <p className="mt-2 text-[16px] leading-[1.7] text-charcoal">
                Meet with our physician-led team in Bay Ridge to discuss your
                goals with no obligation.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <TapButton
                  type="button"
                  onClick={(e) =>
                    openBookingChooser({ returnFocusEl: e.currentTarget })
                  }
                  className="btn-primary"
                >
                  {navigation.ctaLabel}
                </TapButton>
                <TrackedLink
                  href={business.phones.guestRelationsHref}
                  location="blog_article_cta"
                  line="guest_relations"
                  className="inline-flex min-h-[44px] items-center text-[15px] font-semibold tabular-nums text-forest underline underline-offset-4 hover:text-forest-dark"
                >
                  Call {business.phones.guestRelations}
                </TrackedLink>
              </div>
            </div>

            <div className="mt-10">
              <TapLink to="/blog" className="btn-secondary">
                Back to journal
              </TapLink>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
