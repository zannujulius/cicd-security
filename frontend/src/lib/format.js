export const formatMoney = (cents) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)

// "19.99" -> 1999 (avoids float errors like 19.99 * 100 = 1998.9999)
export const dollarsToCents = (value) => Math.round(Number(value) * 100)
