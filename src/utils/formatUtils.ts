
// Utility functions for formatting text and currency

export const formatLabel = (text: string): string => {
  return text
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
};

export const formatCurrency = (amount: number, locale: string = 'en-ZA'): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'ZAR'
  }).format(amount);
};

export const getCurrencySymbol = (userLocation: string = 'ZA'): string => {
  return userLocation === 'ZA' ? 'R' : '$';
};

export const formatPrice = (price: number, showSymbol: boolean = true): string => {
  if (showSymbol) {
    return formatCurrency(price);
  }
  return price.toFixed(2);
};

export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format South African numbers
  if (cleaned.startsWith('27')) {
    return `+${cleaned}`;
  } else if (cleaned.startsWith('0')) {
    return `+27${cleaned.slice(1)}`;
  }
  
  return phone;
};
