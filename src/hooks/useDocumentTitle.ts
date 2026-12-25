import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { applyRouteMeta, getRouteMeta, PLACEHOLDER_SITE_ORIGIN } from '@/lib/seo';

export function useDocumentTitle(
  title: string,
  description?: string,
  canonicalPath?: string,
): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const fallback = getRouteMeta(pathname);
    applyRouteMeta({
      title,
      description: description ?? fallback.description,
      canonical: canonicalPath
        ? `${PLACEHOLDER_SITE_ORIGIN}${canonicalPath}`
        : fallback.canonical,
      ogType: 'website',
    });
  }, [title, description, canonicalPath, pathname]);
}

export function useRouteMeta(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    applyRouteMeta(getRouteMeta(pathname));
  }, [pathname]);
}
