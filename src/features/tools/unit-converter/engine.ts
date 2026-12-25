export type UnitCategoryKey = 'length' | 'weight' | 'temperature' | 'volume';

export interface UnitOption {
  id: string;
  label: string;
  symbol: string;
  toBaseFactor?: number;
}

export interface UnitCategoryConfig {
  id: UnitCategoryKey;
  label: string;
  units: readonly UnitOption[];
}

export const UNIT_CATEGORIES: readonly UnitCategoryConfig[] = [
  {
    id: 'length',
    label: 'Length',
    units: [
      { id: 'm', label: 'Meter', symbol: 'm', toBaseFactor: 1 },
      { id: 'km', label: 'Kilometer', symbol: 'km', toBaseFactor: 1000 },
      { id: 'cm', label: 'Centimeter', symbol: 'cm', toBaseFactor: 0.01 },
      { id: 'mm', label: 'Millimeter', symbol: 'mm', toBaseFactor: 0.001 },
      { id: 'mi', label: 'Mile', symbol: 'mi', toBaseFactor: 1609.344 },
      { id: 'yd', label: 'Yard', symbol: 'yd', toBaseFactor: 0.9144 },
      { id: 'ft', label: 'Foot', symbol: 'ft', toBaseFactor: 0.3048 },
      { id: 'in', label: 'Inch', symbol: 'in', toBaseFactor: 0.0254 },
    ],
  },
  {
    id: 'weight',
    label: 'Weight / Mass',
    units: [
      { id: 'kg', label: 'Kilogram', symbol: 'kg', toBaseFactor: 1 },
      { id: 'g', label: 'Gram', symbol: 'g', toBaseFactor: 0.001 },
      { id: 'mg', label: 'Milligram', symbol: 'mg', toBaseFactor: 0.000001 },
      { id: 'lb', label: 'Pound', symbol: 'lb', toBaseFactor: 0.45359237 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', toBaseFactor: 0.028349523125 },
      { id: 't', label: 'Metric Ton', symbol: 't', toBaseFactor: 1000 },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C' },
      { id: 'f', label: 'Fahrenheit', symbol: '°F' },
      { id: 'k', label: 'Kelvin', symbol: 'K' },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      { id: 'l', label: 'Liter', symbol: 'L', toBaseFactor: 1 },
      { id: 'ml', label: 'Milliliter', symbol: 'mL', toBaseFactor: 0.001 },
      { id: 'm3', label: 'Cubic Meter', symbol: 'm³', toBaseFactor: 1000 },
      { id: 'gal', label: 'US Gallon', symbol: 'gal', toBaseFactor: 3.785411784 },
      { id: 'qt', label: 'US Quart', symbol: 'qt', toBaseFactor: 0.946352946 },
      { id: 'pt', label: 'US Pint', symbol: 'pt', toBaseFactor: 0.473176473 },
      { id: 'cup', label: 'US Cup', symbol: 'cup', toBaseFactor: 0.2365882365 },
      { id: 'floz', label: 'US Fluid Ounce', symbol: 'fl oz', toBaseFactor: 0.0295735295625 },
    ],
  },
] as const;

export function getUnitCategory(category: UnitCategoryKey): UnitCategoryConfig {
  return UNIT_CATEGORIES.find((c) => c.id === category) ?? UNIT_CATEGORIES[0]!;
}

function convertTemperature(value: number, fromId: string, toId: string): number {
  if (fromId === toId) {
    return value;
  }

  let celsius: number;
  if (fromId === 'c') {
    celsius = value;
  } else if (fromId === 'f') {
    celsius = ((value - 32) * 5) / 9;
  } else if (fromId === 'k') {
    celsius = value - 273.15;
  } else {
    throw new Error(`Unsupported temperature unit: ${fromId}`);
  }

  if (toId === 'c') return celsius;
  if (toId === 'f') return (celsius * 9) / 5 + 32;
  if (toId === 'k') return celsius + 273.15;
  throw new Error(`Unsupported temperature unit: ${toId}`);
}

export function formatUnitValue(value: number): string {
  if (Object.is(value, -0) || value === 0) {
    return '0';
  }
  const abs = Math.abs(value);
  if (abs >= 1e12 || abs < 1e-6) {
    return value.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const fixed = Number(value.toPrecision(10));
  return String(fixed);
}

export type UnitConversionResult =
  | {
      ok: true;
      numericValue: number;
      formattedValue: string;
      fromSymbol: string;
      toSymbol: string;
    }
  | {
      ok: false;
      error: string;
    };

export function convertUnitValue(
  rawInput: string,
  category: UnitCategoryKey,
  fromUnitId: string,
  toUnitId: string,
): UnitConversionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a numeric value to convert.' };
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return { ok: false, error: 'Please enter a valid finite number.' };
  }

  const cat = getUnitCategory(category);
  const fromUnit = cat.units.find((u) => u.id === fromUnitId);
  const toUnit = cat.units.find((u) => u.id === toUnitId);

  if (!fromUnit || !toUnit) {
    return { ok: false, error: 'Selected unit is invalid for this category.' };
  }

  let converted: number;
  if (category === 'temperature') {
    converted = convertTemperature(value, fromUnit.id, toUnit.id);
  } else {
    const fromFactor = fromUnit.toBaseFactor ?? 1;
    const toFactor = toUnit.toBaseFactor ?? 1;
    converted = (value * fromFactor) / toFactor;
  }

  if (!Number.isFinite(converted)) {
    return { ok: false, error: 'Result is outside the representable numeric range.' };
  }

  return {
    ok: true,
    numericValue: converted,
    formattedValue: formatUnitValue(converted),
    fromSymbol: fromUnit.symbol,
    toSymbol: toUnit.symbol,
  };
}
