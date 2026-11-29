import { generateSchedule } from './schedule';
import { addMonths, todayISO, daysBetween } from '../utils';
import { SOCIETY } from '../config';

const METHODS = ['JazzCash', 'Easypaisa', 'Bank deposit', 'Card'];

export function buildSeed() {
  const today = todayISO();
  const members = [
    { id: 'm1', name: 'Ahmed Raza', fatherName: 'Muhammad Raza', cnic: '35401-1234567-1', phone: '0300-1234567', email: 'ahmed@example.com', address: 'House 12, Civil Lines, Shekhupura', password: '123456', joined: addMonths(today, -14) },
    { id: 'm2', name: 'Fatima Noor', fatherName: 'Noor Ahmed', cnic: '35202-7654321-2', phone: '0321-7654321', email: 'fatima@example.com', address: 'Flat 4, Model Town, Lahore', password: '123456', joined: addMonths(today, -10) },
    { id: 'm3', name: 'Usman Ali', fatherName: 'Ali Hassan', cnic: '35401-9876543-3', phone: '0333-9876543', email: 'usman@example.com', address: 'Street 7, Gulshan Colony, Shekhupura', password: '123456', joined: addMonths(today, -20) },
    { id: 'm4', name: 'Sana Tariq', fatherName: 'Tariq Mehmood', cnic: '61101-1122334-4', phone: '0345-1122334', email: 'sana@example.com', address: 'G-11/3, Islamabad', password: '123456', joined: addMonths(today, -2) },
  ];

  const specs = [
    { id: 'f1', fileNo: `${SOCIETY.filePrefix}-1001`, memberId: 'm1', block: 'Block A', plotNo: 'A-112', plotSize: '10 Marla', plotType: 'Residential', totalPrice: 4800000, months: -14, plan: { downPercent: 20, count: 36, everyMonths: 1, possessionPercent: 10 }, unpaidOverdue: 0 },
    { id: 'f2', fileNo: `${SOCIETY.filePrefix}-1002`, memberId: 'm1', block: 'Commercial Hub', plotNo: null, plotSize: '5 Marla', plotType: 'Commercial', totalPrice: 7200000, months: -5, plan: { downPercent: 25, count: 12, everyMonths: 3, possessionPercent: 10 }, unpaidOverdue: 0 },
    { id: 'f3', fileNo: `${SOCIETY.filePrefix}-1003`, memberId: 'm2', block: 'Block C', plotNo: 'C-07', plotSize: '1 Kanal', plotType: 'Residential', totalPrice: 9500000, months: -10, plan: { downPercent: 20, count: 16, everyMonths: 3, possessionPercent: 10 }, unpaidOverdue: 2 },
    { id: 'f4', fileNo: `${SOCIETY.filePrefix}-1004`, memberId: 'm3', block: 'Block B', plotNo: 'B-245', plotSize: '5 Marla', plotType: 'Residential', totalPrice: 2600000, months: -20, plan: { downPercent: 15, count: 36, everyMonths: 1, possessionPercent: 10 }, unpaidOverdue: 3 },
    { id: 'f5', fileNo: `${SOCIETY.filePrefix}-1005`, memberId: 'm4', block: 'Block A', plotNo: null, plotSize: '10 Marla', plotType: 'Residential', totalPrice: 5100000, months: -2, plan: { downPercent: 20, count: 36, everyMonths: 1, possessionPercent: 10 }, unpaidOverdue: 0 },
  ];

  const payments = [];
  let receiptCounter = 1000;
  const files = specs.map((s, idx) => {
    const bookingDate = addMonths(today, s.months);
    const installments = generateSchedule({ ...s.plan, totalPrice: s.totalPrice, bookingDate });
    const dueCount = installments.filter((i) => daysBetween(today, i.dueDate) < 0 || i.dueDate === bookingDate).length;
    const paidUpTo = Math.max(1, dueCount - s.unpaidOverdue);
    installments.forEach((inst, i) => {
      if (i < paidUpTo) {
        receiptCounter++;
        const receiptNo = `RCP-${receiptCounter}`;
        const paidDate = inst.dueDate > today ? today : inst.dueDate;
        inst.paidDate = paidDate;
        inst.paidAmount = inst.amount;
        inst.receiptNo = receiptNo;
        payments.push({
          id: `p_${receiptCounter}`,
          receiptNo,
          fileId: s.id,
          memberId: s.memberId,
          installmentNos: [inst.no],
          amount: inst.amount,
          lateFee: 0,
          method: i === 0 ? 'Bank deposit' : METHODS[(i + idx) % METHODS.length],
          reference: 'TXN' + (88000000 + receiptCounter * 7),
          date: paidDate,
          recordedBy: i === 0 ? 'office' : 'online',
        });
      }
    });
    return {
      id: s.id,
      fileNo: s.fileNo,
      memberId: s.memberId,
      block: s.block,
      plotNo: s.plotNo,
      plotSize: s.plotSize,
      plotType: s.plotType,
      totalPrice: s.totalPrice,
      bookingDate,
      plan: s.plan,
      status: 'Active',
      installments,
      transfers: [],
    };
  });

  const notices = [
    { id: 'n1', title: 'Balloting for Block C files', body: 'Balloting for remaining Block C files will be held at the site office. Members with clear dues up to the last installment will be included.', date: today, important: true },
    { id: 'n2', title: 'Development update', body: 'Carpeting of main boulevard and Block A internal roads has been completed. Electricity poles installation has started in Block B.', date: addMonths(today, -1), important: false },
    { id: 'n3', title: 'Online payment now available', body: 'Members can now pay installments through JazzCash, Easypaisa and debit/credit card from the member portal.', date: addMonths(today, -2), important: false },
  ];

  return {
    version: 1,
    admin: { username: 'admin', password: 'admin123', name: 'Site Office' },
    members,
    files,
    payments: payments.sort((a, b) => (a.date < b.date ? 1 : -1)),
    notices,
    counters: { receipt: receiptCounter, file: 1005 },
  };
}
