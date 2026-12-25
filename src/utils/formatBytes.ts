export interface SizeDelta {
  deltaBytes: number;
  percentChange: number;
  isSmaller: boolean;
  isLarger: boolean;
  isEqual: boolean;
}

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }

  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    UNITS.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const unit = UNITS[exponent] ?? 'B';

  if (exponent === 0) {
    return `${Math.round(value)} ${unit}`;
  }

  const decimals = exponent === 1 ? 1 : 2;
  return `${value.toFixed(decimals)} ${unit}`;
}

export function calculateSizeDelta(
  originalBytes: number,
  outputBytes: number,
): SizeDelta {
  const deltaBytes = originalBytes - outputBytes;
  const isSmaller = deltaBytes > 0;
  const isLarger = deltaBytes < 0;
  const isEqual = deltaBytes === 0;

  if (originalBytes <= 0) {
    return {
      deltaBytes,
      percentChange: 0,
      isSmaller,
      isLarger,
      isEqual,
    };
  }

  const percentChange = Math.abs((deltaBytes / originalBytes) * 100);
  return {
    deltaBytes,
    percentChange: Number(percentChange.toFixed(1)),
    isSmaller,
    isLarger,
    isEqual,
  };
}
