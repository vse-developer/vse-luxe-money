import type {Category, CurrencyCode, LanguageCode, Transaction} from '../types/finance';

export const CURRENCIES: {code: CurrencyCode; label: string; symbol: string}[] = [
  {code: 'LKR', label: 'Sri Lankan Rupee (LKR)', symbol: 'Rs.'},
  {code: 'USD', label: 'US Dollar (USD)', symbol: '$'},
  {code: 'EUR', label: 'Euro (EUR)', symbol: '€'},
  {code: 'GBP', label: 'British Pound (GBP)', symbol: '£'},
  {code: 'INR', label: 'Indian Rupee (INR)', symbol: '₹'},
  {code: 'AUD', label: 'Australian Dollar (AUD)', symbol: 'A$'},
  {code: 'SGD', label: 'Singapore Dollar (SGD)', symbol: 'S$'},
  {code: 'AED', label: 'UAE Dirham (AED)', symbol: 'AED'},
  {code: 'JPY', label: 'Japanese Yen (JPY)', symbol: '¥'},
];

export function formatCurrency(amount: number, currency: CurrencyCode = 'LKR', compact = false): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (compact && abs >= 1_000_000) {
    return `${sign}${currency} ${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (compact && abs >= 100_000) {
    return `${sign}${currency} ${(abs / 1_000).toFixed(1)}K`;
  }
  try {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      currencyDisplay: 'code',
      minimumFractionDigits: currency === 'JPY' ? 0 : 2,
      maximumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(abs);
    return `${sign}${formatted}`;
  } catch {
    return `${sign}${currency} ${abs.toFixed(2)}`;
  }
}

export function formatDateLabel(dateStr: string, lang: LanguageCode = 'en'): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(lang === 'si' ? 'si-LK' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(): string {
  return getTodayISO().slice(0, 7);
}

export function getPreviousMonthKey(): string {
  const now = new Date();
  now.setMonth(now.getMonth() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCsv(
  transactions: Transaction[],
  categories: Category[],
  currency: CurrencyCode,
  filenamePrefix = 'vse-luxe-money-report',
): void {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const headers = ['Date', 'Type', 'Category', 'Account', `Amount (${currency})`, 'Note'];
  const rows = transactions.map((t) => [
    escapeCsvCell(t.date),
    escapeCsvCell(t.type),
    escapeCsvCell(categoryMap.get(t.categoryId) ?? 'Uncategorized'),
    escapeCsvCell(t.account.toUpperCase()),
    escapeCsvCell(t.amount.toFixed(2)),
    escapeCsvCell(t.note),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}-${getTodayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportReportToPdf(params: {
  title: string;
  periodLabel: string;
  currency: CurrencyCode;
  totalIncome: number;
  totalExpense: number;
  transactions: Transaction[];
  categories: Category[];
}): Promise<void> {
  const {jsPDF} = await import('jspdf');
  const {title, periodLabel, currency, totalIncome, totalExpense, transactions, categories} = params;
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  // Header band
  doc.setFillColor(12, 12, 16);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(212, 175, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('VSE LUXE MONEY', 14, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 195, 180);
  doc.text(`by VSE DEVELOPER  |  ${title}  |  ${periodLabel}`, 14, 23);
  doc.text(`Generated: ${getTodayISO()}`, 14, 29);

  // Summary KPIs
  const net = totalIncome - totalExpense;
  doc.setTextColor(30, 30, 35);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Executive Summary', 14, 45);

  doc.setDrawColor(220, 215, 200);
  doc.setFillColor(248, 247, 243);
  doc.roundedRect(14, 49, 58, 20, 2, 2, 'FD');
  doc.roundedRect(76, 49, 58, 20, 2, 2, 'FD');
  doc.roundedRect(138, 49, 58, 20, 2, 2, 'FD');

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 110);
  doc.text('TOTAL INCOME', 18, 56);
  doc.text('TOTAL EXPENSES', 80, 56);
  doc.text('NET SAVINGS', 142, 56);

  doc.setFontSize(11);
  doc.setTextColor(22, 140, 82);
  doc.text(formatCurrency(totalIncome, currency), 18, 64);
  doc.setTextColor(195, 55, 65);
  doc.text(formatCurrency(totalExpense, currency), 80, 64);
  doc.setTextColor(20, 20, 24);
  doc.text(formatCurrency(net, currency), 142, 64);

  // Ledger table
  let y = 80;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 30, 35);
  doc.text(`Transactions (${transactions.length})`, 14, y);
  y += 6;

  doc.setFillColor(24, 24, 30);
  doc.rect(14, y, 182, 8, 'F');
  doc.setTextColor(235, 210, 130);
  doc.setFontSize(8);
  doc.text('DATE', 17, y + 5.5);
  doc.text('CATEGORY', 43, y + 5.5);
  doc.text('ACCOUNT', 86, y + 5.5);
  doc.text('NOTE', 110, y + 5.5);
  doc.text('AMOUNT', 193, y + 5.5, {align: 'right'});
  y += 10;

  doc.setFont('helvetica', 'normal');
  for (const tx of transactions) {
    if (y > 275) {
      doc.addPage();
      y = 18;
    }
    const catName = (categoryMap.get(tx.categoryId) ?? 'Other').slice(0, 20);
    const note = (tx.note || '-').slice(0, 32);
    doc.setTextColor(60, 60, 68);
    doc.setFontSize(8.5);
    doc.text(tx.date, 17, y + 4);
    doc.text(catName, 43, y + 4);
    doc.text(tx.account.toUpperCase(), 86, y + 4);
    doc.text(note, 110, y + 4);

    if (tx.type === 'income') {
      doc.setTextColor(22, 140, 82);
    } else {
      doc.setTextColor(195, 55, 65);
    }
    const prefix = tx.type === 'income' ? '+' : '-';
    doc.text(`${prefix}${formatCurrency(tx.amount, currency)}`, 193, y + 4, {align: 'right'});

    doc.setDrawColor(235, 233, 226);
    doc.line(14, y + 6.5, 196, y + 6.5);
    y += 8;
  }

  doc.save(`vse-luxe-money-report-${getTodayISO()}.pdf`);
}
