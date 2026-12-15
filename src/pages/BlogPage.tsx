import { Link } from 'react-router-dom';
import { posts } from '../content/posts';
import { blogCopy, seo, siteMedia } from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { IllustrativeBadge } from '../components/IllustrativeBadge';

export function BlogPage() {
  useDocumentMeta({
    title: seo.routes.blog.title,
    description: seo.routes.blog.description,
  });

  return (
    <section className="bg-mist py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1
            tabIndex={-1}
            className="font-serif text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink"
          >
            {blogCopy.heading}
          </h1>
        </div>

        <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group flex h-full flex-col justify-between overflow-hidden rounded-[16px] border border-ink/10 bg-pearl"
            >
              <div>
                {/* Editorial consultation desk photograph */}
                <div className="relative aspect-[3/2] w-full overflow-hidden border-b border-ink/10 bg-mist">
                  <img
                    src={siteMedia.blogConsultation.src}
                    alt={siteMedia.blogConsultation.alt}
                    width={siteMedia.blogConsultation.width}
                    height={siteMedia.blogConsultation.height}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="card-image-zoom h-full w-full object-cover"
                  />
                  <IllustrativeBadge />
                </div>

                <div className="p-6">
                  {post.sampleBanner && (
                    <p className="mb-4 rounded-[12px] border border-dashed border-tide/35 bg-mist px-4 py-2 text-[14px] font-medium text-tide">
                      {post.sampleBanner}
                    </p>
                  )}

                  <p className="text-[14px] text-tide">{post.date}</p>

                  <h2 className="mt-2 font-serif text-[22px] font-medium leading-[1.25] tracking-[-0.01em] text-ink">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="transition-colors duration-150 hover:text-tide"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-ink/80 md:text-[17px]">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-0">
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex min-h-[44px] items-center text-[16px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                >
                  {blogCopy.readArticleLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
