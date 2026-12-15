import { useEffect } from 'react';

// TODO: replace with the clinic's confirmed production domain and verified OG image URL before launch
const DEFAULT_OG_IMAGE_URL =
  'https://skinserenityandwellness.com/images/og-share.webp';

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  let tag = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Updates document title, meta description, canonical link, and Open Graph
 * title/description/image/url per route while preserving noindex for the demo.
 */
export function useDocumentMeta(
  title: string,
  description: string,
  ogImage: string = DEFAULT_OG_IMAGE_URL
): void {
  useEffect(() => {
    document.title = title;

    const canonicalUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://skinserenityandwellness.com/';

    upsertMetaTag('name', 'robots', 'noindex, nofollow');
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertCanonicalLink(canonicalUrl);
  }, [title, description, ogImage]);
}
