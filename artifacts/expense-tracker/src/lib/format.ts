import { format, parseISO } from 'date-fns';
import { ar } from 'date-fns/locale';

export const formatTND = (amount: number): string => {
  return `${amount.toFixed(3)} د.ت`;
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  return format(parseISO(dateStr), 'dd MMMM yyyy', { locale: ar });
};

export const formatShortDate = (dateStr: string): string => {
  if (!dateStr) return '';
  return format(parseISO(dateStr), 'dd MMM', { locale: ar });
};

export const getPaymentMethodLabel = (method: string): string => {
  switch (method) {
    case 'cash': return 'نقد';
    case 'card': return 'بطاقة';
    case 'transfer': return 'تحويل';
    default: return method;
  }
};
