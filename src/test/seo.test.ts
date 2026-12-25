import { describe, expect, it } from 'vitest';
import { TOOLS } from '@/config/tools';
import { getRouteMeta, NOT_FOUND_META, ROUTE_META } from '@/lib/seo';

describe('SEO route metadata', () => {
  it('provides unique titles, descriptions, and canonicals for all routes', () => {
    const allPaths = [
      ...Object.keys(ROUTE_META),
      ...TOOLS.map((tool) => `/tools/${tool.slug}`),
    ];

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const canonicals = new Set<string>();

    for (const path of allPaths) {
      const meta = getRouteMeta(path);
      expect(meta).not.toEqual(NOT_FOUND_META);
      expect(meta.title.trim().length).toBeGreaterThan(0);
      expect(meta.description.trim().length).toBeGreaterThan(0);
      expect(meta.canonical).toMatch(/^https:\/\//);

      titles.add(meta.title);
      descriptions.add(meta.description);
      canonicals.add(meta.canonical);
    }

    expect(titles.size).toBe(allPaths.length);
    expect(descriptions.size).toBe(allPaths.length);
    expect(canonicals.size).toBe(allPaths.length);
  });

  it('returns NOT_FOUND_META for unknown routes', () => {
    expect(getRouteMeta('/does-not-exist')).toEqual(NOT_FOUND_META);
    expect(getRouteMeta('/tools/unknown-tool')).toEqual(NOT_FOUND_META);
  });
});
