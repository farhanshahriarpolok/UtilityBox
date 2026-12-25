import { getToolBySlug } from '@/config/tools';

export const PLACEHOLDER_SITE_ORIGIN = 'https://utilitybox.pages.dev';

export interface RouteMeta {
  title: string;
  description: string;
  canonical: string;
  ogType?: 'website';
}

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'UtilityBox — All-in-One Online Utility Tools',
    description:
      'UtilityBox is a fast, privacy-first, client-side collection of everyday online utility tools.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/`,
    ogType: 'website',
  },
  '/tools': {
    title: 'All Tools — UtilityBox',
    description:
      'Browse and filter all browser-based UtilityBox tools across image, text, developer, converter, and productivity categories.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/tools`,
    ogType: 'website',
  },
  '/categories': {
    title: 'Categories — UtilityBox',
    description:
      'Explore UtilityBox utilities grouped into Image Tools, Calculator & Converter, QR & Text Tools, Developer Tools, and Productivity Tools.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/categories`,
    ogType: 'website',
  },
  '/about': {
    title: 'About — UtilityBox',
    description:
      'Learn about UtilityBox design principles and browser-based client-side utility tools.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/about`,
    ogType: 'website',
  },
  '/contact': {
    title: 'Contact — UtilityBox',
    description:
      'Project inquiry and feedback information for the UtilityBox utility tools platform.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/contact`,
    ogType: 'website',
  },
  '/privacy': {
    title: 'Privacy Policy — UtilityBox',
    description:
      'Read how UtilityBox handles data locally in your browser without server uploads or tracking.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/privacy`,
    ogType: 'website',
  },
  '/terms': {
    title: 'Terms of Use — UtilityBox',
    description:
      'Review the terms of use and warranty disclaimers for UtilityBox online utilities.',
    canonical: `${PLACEHOLDER_SITE_ORIGIN}/terms`,
    ogType: 'website',
  },
};

export const NOT_FOUND_META: RouteMeta = {
  title: 'Page Not Found — UtilityBox',
  description: 'The requested UtilityBox page or tool could not be found.',
  canonical: `${PLACEHOLDER_SITE_ORIGIN}/404`,
  ogType: 'website',
};

export function getRouteMeta(pathname: string): RouteMeta {
  const normalized = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  const staticMeta = ROUTE_META[normalized];
  if (staticMeta) {
    return staticMeta;
  }

  if (normalized.startsWith('/tools/')) {
    const slug = normalized.slice('/tools/'.length);
    const tool = getToolBySlug(slug);
    if (tool) {
      return {
        title: `${tool.name} — UtilityBox`,
        description: tool.description,
        canonical: `${PLACEHOLDER_SITE_ORIGIN}/tools/${tool.slug}`,
        ogType: 'website',
      };
    }
  }

  return NOT_FOUND_META;
}

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string,
): void {
  let el = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyRouteMeta(meta: RouteMeta): void {
  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertCanonicalLink(meta.canonical);
  upsertMetaTag('property', 'og:type', meta.ogType ?? 'website');
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', meta.canonical);
  upsertMetaTag('name', 'twitter:card', 'summary');
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
}
