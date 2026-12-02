import React, { useEffect } from 'react';

export interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  ogImageAlt?: string;
  robots?: string;
  keywords?: string[];
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_IMAGE = 'https://www.sowmiyan.me/og-image.png';
const BASE_URL = 'https://www.sowmiyan.me';
const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  canonical,
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  ogImageAlt,
  robots = DEFAULT_ROBOTS,
  keywords,
  author = 'Sowmiyan S',
  publishedTime,
  modifiedTime,
  jsonLd,
}) => {
  const currentUrl =
    canonical ||
    (typeof window !== 'undefined'
      ? `${BASE_URL}${window.location.pathname}`
      : BASE_URL);

  useEffect(() => {
    document.title = title;

    const setMeta = (nameOrProperty: string, value: string, isProperty = false) => {
      const selector = isProperty
        ? `meta[property="${nameOrProperty}"]`
        : `meta[name="${nameOrProperty}"]`;
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        if (isProperty) {
          el.setAttribute('property', nameOrProperty);
        } else {
          el.setAttribute('name', nameOrProperty);
        }
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    const removeMeta = (nameOrProperty: string, isProperty = false) => {
      const selector = isProperty
        ? `meta[property="${nameOrProperty}"]`
        : `meta[name="${nameOrProperty}"]`;
      document.querySelector(selector)?.remove();
    };

    setMeta('description', description);
    setMeta('author', author);
    setMeta('robots', robots);
    setMeta('googlebot', robots);
    setMeta('bingbot', robots);

    if (keywords && keywords.length > 0) {
      setMeta('keywords', keywords.join(', '));
    }

    // Open Graph
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:url', currentUrl, true);
    setMeta('og:type', ogType, true);
    setMeta('og:image', ogImage, true);
    setMeta('og:image:alt', ogImageAlt || title, true);
    setMeta('og:site_name', 'Sowmiyan S — AI Engineer Portfolio', true);

    if (publishedTime) {
      setMeta('article:published_time', publishedTime, true);
    } else {
      removeMeta('article:published_time', true);
    }

    if (modifiedTime) {
      setMeta('article:modified_time', modifiedTime, true);
    } else {
      removeMeta('article:modified_time', true);
    }

    // Twitter / X
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:site', '@sowmiyan_s');
    setMeta('twitter:creator', '@sowmiyan_s');
    setMeta('twitter:domain', 'sowmiyan.me');
    setMeta('twitter:url', currentUrl);
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImage);

    // Canonical
    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', currentUrl);

    // Route-specific JSON-LD
    let scriptEl = document.getElementById('route-jsonld') as HTMLScriptElement | null;
    if (jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'route-jsonld';
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [
    title,
    description,
    currentUrl,
    ogType,
    ogImage,
    ogImageAlt,
    robots,
    keywords,
    author,
    publishedTime,
    modifiedTime,
    jsonLd,
  ]);

  return null;
};

export default SEO;
