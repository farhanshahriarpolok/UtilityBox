import { describe, expect, it } from 'vitest';
import { formatJson } from '@/features/tools/json-formatter/engine';

describe('json formatter engine', () => {
  it('formats and minifies nested objects and arrays', () => {
    const input = '{"b":1,"nested":{"arr":[true,null,"ok"]}}';

    const pretty = formatJson(input, 'pretty', 2);
    expect(pretty.ok).toBe(true);
    if (pretty.ok) {
      expect(pretty.output).toContain('\n  "nested": {');
      expect(pretty.parsedType).toBe('object (2 keys)');
    }

    const minified = formatJson('{\n  "a": 1,\n  "b": [2, 3]\n}', 'minify');
    expect(minified.ok).toBe(true);
    if (minified.ok) {
      expect(minified.output).toBe('{"a":1,"b":[2,3]}');
    }
  });

  it('supports primitive JSON values, Unicode, and escaped characters', () => {
    expect(formatJson('"বাংলা \\n test"', 'pretty')).toMatchObject({
      ok: true,
      parsedType: 'string',
    });
    expect(formatJson('42', 'minify')).toMatchObject({ ok: true, output: '42' });
    expect(formatJson('true', 'minify')).toMatchObject({ ok: true, output: 'true' });
    expect(formatJson('null', 'minify')).toMatchObject({ ok: true, output: 'null' });
  });

  it('rejects empty and invalid JSON with helpful error messages', () => {
    expect(formatJson('   ')).toMatchObject({ ok: false });

    const invalid = formatJson('{\n  "a": 1,\n  "b": \n}');
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.error.length).toBeGreaterThan(0);
    }
  });
});
