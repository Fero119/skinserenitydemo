import { Link } from 'react-router-dom';
import { posts } from '../content/posts';
import { seo } from '../content/site';
import { IllustrativeImage } from '../components/IllustrativeImage';
import { TapLink } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function BlogIndexPage() {
  useDocumentMeta(seo.blog.title, seo.blog.description);

  return (
    <div>
      <section className="border-b border-linen bg-stone py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 tabIndex={-1} className="font-serif font-normal text-forest">
              Skin and wellness journal
            </h1>
            <p className="prose-measure mt-5 text-[18px] leading-[1.7] text-charcoal">
              Plain-language notes on consultations, skin care and wellness from
              our Bay Ridge clinic.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-stone py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="card-interactive flex flex-col justify-between overflow-hidden rounded-[2px] border border-linen bg-white"
              >
                <div>
                  <IllustrativeImage
                    src="/images/blog-consultation.webp"
                    alt="Notebook, pen and tea on a consultation desk"
                    width={1200}
                    height={800}
                    className="aspect-[3/2] w-full border-b border-linen"
                    imgClassName="card-zoom-img h-full w-full object-cover"
                  />
                  <div className="p-6 sm:p-8">
                    <p className="text-[13px] font-semibold text-forest">
                      {post.date}
                    </p>
                    <h2 className="mt-3 font-serif text-[26px] font-normal leading-snug text-forest">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center hover:underline hover:underline-offset-4"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-3 text-[16px] leading-[1.7] text-charcoal/90">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 sm:px-8 sm:pb-8">
                  <TapLink to={`/blog/${post.slug}`} className="btn-primary">
                    Read article
                  </TapLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
