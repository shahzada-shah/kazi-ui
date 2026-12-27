/** Large counts as people say them, such as 128K. */
export const shortCount = (count: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: count < 10000 ? 1 : 0 }).format(count);
/** Money that may be a small part of a cent. */
export const smallMoney = (dollars: number) =>
  dollars !== 0 && Math.abs(dollars) < 0.01
    ? `$${dollars.toFixed(4)}`
    : `$${dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
