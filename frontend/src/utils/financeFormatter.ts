/**
 * Formats a number into a beautiful currency representation.
 * Supports standard Western formatting (e.g., $1,000,000.00)
 * and Indian Lakes/Crores formatting (e.g., ₹10,00,000.00).
 */
export const formatCurrency = (amount: number, symbol: string, useIndianFormat: boolean): string => {
  const rounded = Math.abs(amount).toFixed(2);
  const [integerPart, decimalPart] = rounded.split('.');
  
  let formattedInteger = '';
  if (useIndianFormat) {
    // Indian lakhs formatting: e.g. 12,34,567
    const lastThree = integerPart.slice(-3);
    const otherNumbers = integerPart.slice(0, -3);
    if (otherNumbers !== '') {
      formattedInteger = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
    } else {
      formattedInteger = lastThree;
    }
  } else {
    // Standard Western formatting: e.g. 1,234,567
    formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  
  const sign = amount < 0 ? '-' : '';
  return `${sign}${symbol}${formattedInteger}.${decimalPart}`;
};

/**
 * Shortens long numbers into a readable string (K, M, B or L, Cr for Indian format)
 */
export const formatCompact = (amount: number, symbol: string, useIndianFormat: boolean): string => {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  
  if (useIndianFormat) {
    if (absAmount >= 10000000) { // 1 Crore
      return `${sign}${symbol}${(absAmount / 10000000).toFixed(2)} Cr`;
    }
    if (absAmount >= 100000) { // 1 Lakh
      return `${sign}${symbol}${(absAmount / 100000).toFixed(2)} L`;
    }
  } else {
    if (absAmount >= 1000000000) {
      return `${sign}${symbol}${(absAmount / 1000000000).toFixed(2)} B`;
    }
    if (absAmount >= 1000000) {
      return `${sign}${symbol}${(absAmount / 1000000).toFixed(2)} M`;
    }
  }
  
  if (absAmount >= 1000) {
    return `${sign}${symbol}${(absAmount / 1000).toFixed(1)} K`;
  }
  
  return `${sign}${symbol}${absAmount.toFixed(0)}`;
};
