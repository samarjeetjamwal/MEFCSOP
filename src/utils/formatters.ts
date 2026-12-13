import { CurrencyCode } from '../types';

const CURRENCY_META: Record<CurrencyCode, { symbol: string; locale: string }> = {
  USD: { symbol: '$', locale: 'en-US' },
  INR: { symbol: '₹', locale: 'en-IN' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
};

export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCY_META[currency]?.symbol ?? '$';
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode = 'USD',
  options?: { accountingParens?: boolean; showSign?: boolean }
): string {
  const safeVal = Number.isFinite(amount) ? Math.round(amount) : 0;
  const abs = Math.abs(safeVal);
  const { symbol, locale } = CURRENCY_META[currency] ?? CURRENCY_META.USD;
  const formatted = `${symbol}${abs.toLocaleString(locale)}`;

  if (safeVal < 0) {
    return options?.accountingParens ? `(${formatted})` : `-${formatted}`;
  }
  if (safeVal > 0 && options?.showSign) {
    return `+${formatted}`;
  }
  return formatted;
}

export function formatPct(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0.0%';
  return `${value.toFixed(decimals)}%`;
}

export function formatRatio(value: number, suffix = 'x'): string {
  if (!Number.isFinite(value)) return `0.00${suffix}`;
  return `${value.toFixed(2)}${suffix}`;
}

export function createSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
