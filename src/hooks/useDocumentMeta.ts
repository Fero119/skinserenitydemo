import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seo } from '../content/site';

interface DocumentMetaOptions {
  title: string;
  description: string;
  ogImage?: string;
  canonicalPath?: string;
  enabled?: boolean;
}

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
 * Updates document title, meta description, canonical URL, and Open Graph
 * tags per route.
 */
export function useDocumentMeta({
  title,
  description,
  ogImage = seo.ogImagePlaceholder,
  canonicalPath,
  enabled = true,
}: DocumentMetaOptions) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!enabled) return;

    const resolvedPath = canonicalPath ?? pathname;
    const normalizedPath =
      resolvedPath === '/' ? '/' : resolvedPath.replace(/\/+$/, '');
    const canonicalUrl = `${seo.canonicalBase}${normalizedPath}`;

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertCanonicalLink(canonicalUrl);
  }, [title, description, ogImage, canonicalPath, pathname, enabled]);
}
