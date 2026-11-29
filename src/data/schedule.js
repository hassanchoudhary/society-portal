import { addMonths } from '../utils';

// Installment plan banane ka logic
export function generateSchedule({
  totalPrice,
  downPercent = 20,
  count = 36,
  everyMonths = 1,
  possessionPercent = 10,
  bookingDate,
}) {
  const total = Number(totalPrice);
  const down = Math.round((total * downPercent) / 100);
  const possession = Math.round((total * possessionPercent) / 100);
  const rest = total - down - possession;
  const each = Math.floor(rest / count / 100) * 100;
  const items = [];

  items.push({ no: 1, label: 'Down payment', dueDate: bookingDate, amount: down });

  for (let k = 1; k <= count; k++) {
    const amount = k === count ? rest - each * (count - 1) : each;
    items.push({
      no: k + 1,
      label: `Installment ${k}`,
      dueDate: addMonths(bookingDate, k * everyMonths),
      amount,
    });
  }

  if (possession > 0) {
    items.push({
      no: count + 2,
      label: 'Possession charges',
      dueDate: addMonths(bookingDate, (count + 1) * everyMonths),
      amount: possession,
    });
  }

  return items.map((i) => ({ ...i, paidDate: null, paidAmount: 0, lateFee: 0, receiptNo: null }));
}

export const FREQUENCIES = [
  { value: 1, label: 'Monthly' },
  { value: 3, label: 'Quarterly' },
  { value: 6, label: 'Half-yearly' },
];
