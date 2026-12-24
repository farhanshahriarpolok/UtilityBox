import { describe, expect, it } from 'vitest';
import {
  filterTools,
  getCategoryById,
  getToolBySlug,
  getToolsByCategory,
  isValidCategoryId,
  TOOL_CATEGORIES,
  TOOLS,
} from '@/config/tools';

describe('tool registry', () => {
  it('defines all 8 MVP tools and 5 categories without duplicate slugs', () => {
    expect(TOOLS).toHaveLength(8);
    expect(TOOL_CATEGORIES).toHaveLength(5);

    const ids = new Set(TOOLS.map((tool) => tool.id));
    const slugs = new Set(TOOLS.map((tool) => tool.slug));
    expect(ids.size).toBe(8);
    expect(slugs.size).toBe(8);
  });

  it('resolves tools by slug and category helpers', () => {
    const jsonTool = getToolBySlug('json-formatter');
    expect(jsonTool?.name).toBe('JSON Formatter');
    expect(getToolBySlug('missing-tool')).toBeUndefined();

    expect(getCategoryById('image')?.label).toBe('Image Tools');
    expect(getToolsByCategory('image')).toHaveLength(2);
    expect(isValidCategoryId('developer')).toBe(true);
    expect(isValidCategoryId('invalid')).toBe(false);
  });

  it('filters tools by query and category', () => {
    expect(filterTools('', 'all')).toHaveLength(8);
    expect(filterTools('json', 'all').map((t) => t.slug)).toEqual(['json-formatter']);
    expect(filterTools('pixel', 'all').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(filterTools('', 'calculator-converter')).toHaveLength(2);
    expect(filterTools('json', 'image')).toHaveLength(0);
    expect(filterTools('nonexistent-xyz', 'all')).toHaveLength(0);
  });
});
