import { describe, expect, it } from 'vitest';
import { convertUnitValue } from '@/features/tools/unit-converter/engine';

describe('unit converter engine', () => {
  it('converts length, weight, and volume accurately', () => {
    const len = convertUnitValue('1', 'length', 'km', 'm');
    expect(len).toMatchObject({ ok: true, numericValue: 1000, formattedValue: '1000' });

    const weight = convertUnitValue('2.5', 'weight', 'kg', 'g');
    expect(weight).toMatchObject({ ok: true, numericValue: 2500, formattedValue: '2500' });

    const vol = convertUnitValue('1', 'volume', 'l', 'ml');
    expect(vol).toMatchObject({ ok: true, numericValue: 1000, formattedValue: '1000' });
  });

  it('uses exact temperature formulas including zero and negative values', () => {
    expect(convertUnitValue('0', 'temperature', 'c', 'f')).toMatchObject({
      ok: true,
      numericValue: 32,
      formattedValue: '32',
    });

    expect(convertUnitValue('-40', 'temperature', 'c', 'f')).toMatchObject({
      ok: true,
      numericValue: -40,
      formattedValue: '-40',
    });

    expect(convertUnitValue('0', 'temperature', 'c', 'k')).toMatchObject({
      ok: true,
      numericValue: 273.15,
      formattedValue: '273.15',
    });
  });

  it('handles decimal precision and rejects invalid inputs', () => {
    const inch = convertUnitValue('1', 'length', 'in', 'cm');
    expect(inch).toMatchObject({ ok: true, formattedValue: '2.54' });

    expect(convertUnitValue('', 'length', 'm', 'ft')).toMatchObject({ ok: false });
    expect(convertUnitValue('abc', 'length', 'm', 'ft')).toMatchObject({ ok: false });
  });
});
