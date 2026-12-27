import { Locale } from "./i18n/messages";

export function formatNumber(val: number, locale: Locale, maxDecimals: number = 2): string {
  const formatter = new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  });
  return formatter.format(val);
}

export function formatBdt(amount: number, locale: Locale): string {
  const formattedNum = formatNumber(amount, locale, 2);
  if (locale === "bn") {
    return `৳ ${formattedNum}`;
  }
  return `BDT ${formattedNum}`;
}

export function formatPercent(val: number, locale: Locale): string {
  const formattedNum = formatNumber(val, locale, 1);
  return `${formattedNum}%`;
}

export function formatHoursMinutes(hours: number, locale: Locale): string {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;

  if (locale === "bn") {
    const bnHours = formatNumber(h, "bn", 0);
    const bnMins = formatNumber(m, "bn", 0);
    if (h === 0) {
      return `${bnMins} মিনিট`;
    }
    if (m === 0) {
      return `${bnHours} ঘণ্টা`;
    }
    return `${bnHours} ঘণ্টা ${bnMins} মিনিট`;
  }

  if (h === 0) {
    return `${m}m`;
  }
  if (m === 0) {
    return `${h}h`;
  }
  return `${h}h ${m}m`;
}
