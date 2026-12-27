/** An amount as people of a country write it. Whole amounts have no zeros behind them, unless they stand in a column. */
export function money(value: number, currency: string, locale: string, even = false) {
  const digits = !even && Number.isInteger(value) ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    ...digits,
  }).format(value);
}
