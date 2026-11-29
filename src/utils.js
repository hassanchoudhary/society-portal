import { SOCIETY } from './config';

export const fmtPKR = (n) => 'Rs ' + Math.round(n || 0).toLocaleString('en-PK');

export function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const todayISO = () => toISO(new Date());

export const fmtDate = (iso) =>
  iso
    ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

export function addMonths(iso, n) {
  const d = new Date(iso + 'T00:00:00');
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
}

export function daysBetween(a, b) {
  return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
}

export function instStatus(inst, today = todayISO()) {
  if (inst.paidDate) return 'paid';
  const d = daysBetween(today, inst.dueDate);
  if (d < 0) return 'overdue';
  if (d <= 30) return 'due';
  return 'upcoming';
}

export const STATUS_LABEL = {
  paid: 'Paid',
  due: 'Due soon',
  overdue: 'Overdue',
  upcoming: 'Upcoming',
};

export function lateFee(inst, today = todayISO()) {
  return instStatus(inst, today) === 'overdue'
    ? Math.round((inst.amount * SOCIETY.lateFeePercent) / 100)
    : 0;
}

export function fileSummary(file, today = todayISO()) {
  let paid = 0;
  let overdueAmount = 0;
  let overdueCount = 0;
  let nextDue = null;
  for (const i of file.installments) {
    const s = instStatus(i, today);
    if (s === 'paid') paid += i.amount;
    else {
      if (!nextDue) nextDue = i;
      if (s === 'overdue') {
        overdueCount++;
        overdueAmount += i.amount;
      }
    }
  }
  const total = file.totalPrice;
  return {
    total,
    paid,
    remaining: total - paid,
    overdueAmount,
    overdueCount,
    nextDue,
    progress: total ? Math.round((paid / total) * 100) : 0,
    paidCount: file.installments.filter((i) => i.paidDate).length,
    count: file.installments.length,
  };
}

export const uid = (p = 'id') =>
  p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const toWhatsApp = (phone) => {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) return '92' + digits.slice(1);
  return digits;
};
