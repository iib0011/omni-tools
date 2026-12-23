export const SIZE_UNITS = {
  MB: 8e6,
  GB: 8e9,
  TB: 8e12,
  MiB: 8 * 1024 ** 2,
  GiB: 8 * 1024 ** 3,
  TiB: 8 * 1024 ** 4
} as const;

export const RATE_UNITS = {
  Mbps: 1e6,
  Gbps: 1e9,
  'MB/s': 8e6,
  'GB/s': 8e9
} as const;

export type SizeUnit = keyof typeof SIZE_UNITS;
export type RateUnit = keyof typeof RATE_UNITS;

export type TransferInput = {
  size: string;
  sizeUnit: SizeUnit;
  rate: string;
  rateUnit: RateUnit;
};

export function calculateTransferSeconds({
  size,
  sizeUnit,
  rate,
  rateUnit
}: TransferInput): number | null {
  if (!size.trim() || !rate.trim()) return null;

  const sizeValue = Number(size);
  const rateValue = Number(rate);
  if (
    !Number.isFinite(sizeValue) ||
    !Number.isFinite(rateValue) ||
    sizeValue < 0 ||
    rateValue <= 0
  ) {
    return null;
  }

  const seconds =
    (sizeValue * SIZE_UNITS[sizeUnit]) / (rateValue * RATE_UNITS[rateUnit]);
  return Number.isFinite(seconds) ? seconds : null;
}

export function formatTransferDuration(seconds: number): string {
  if (seconds < 1) return `${Number(seconds.toFixed(2))} seconds`;

  const rounded = Math.round(seconds);
  const days = Math.floor(rounded / 86400);
  const hours = Math.floor((rounded % 86400) / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const remainingSeconds = rounded % 60;

  return (
    [
      [days, 'day'],
      [hours, 'hour'],
      [minutes, 'minute'],
      [remainingSeconds, 'second']
    ]
      .filter(([value]) => value !== 0)
      .map(([value, unit]) => `${value} ${unit}${value === 1 ? '' : 's'}`)
      .join(' ') || '0 seconds'
  );
}
