import { createContext, useContext, useReducer, useRef } from 'react';
import { buildSeed } from '../data/seed';
import { generateSchedule } from '../data/schedule';
import { lateFee, todayISO, uid } from '../utils';
import { SOCIETY } from '../config';

const KEY = 'gvr_portal_db_v1';
const DataContext = createContext(null);

function loadDB() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Could not read saved data', e);
  }
  const seed = buildSeed();
  saveDB(seed);
  return seed;
}

function saveDB(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {
    console.warn('Could not save data', e);
  }
}

/*
  NOTE: Ye demo version data ko browser (localStorage) mein rakhta hai.
  Live system ke liye har action ko backend API call se replace karein
  (jaise POST /api/payments). Function names wahi rakhein to baqi UI nahi badlega.
*/
export function DataProvider({ children }) {
  const ref = useRef(null);
  if (ref.current === null) ref.current = loadDB();
  const [, force] = useReducer((x) => x + 1, 0);

  const mutate = (fn) => {
    const next = structuredClone(ref.current);
    const result = fn(next);
    ref.current = next;
    saveDB(next);
    force();
    return result;
  };

  const db = ref.current;

  const actions = {
    getMember: (id) => db.members.find((m) => m.id === id),
    getFile: (id) => db.files.find((f) => f.id === id),
    filesOf: (memberId) => db.files.filter((f) => f.memberId === memberId),

    addMember: (data) =>
      mutate((d) => {
        const member = { id: uid('m'), password: '123456', joined: todayISO(), ...data };
        d.members.push(member);
        return member;
      }),

    updateMember: (id, data) =>
      mutate((d) => {
        const m = d.members.find((x) => x.id === id);
        Object.assign(m, data);
        return m;
      }),

    changePassword: (id, oldPass, newPass) =>
      mutate((d) => {
        const m = d.members.find((x) => x.id === id);
        if (m.password !== oldPass) return { ok: false, error: 'Current password is incorrect.' };
        m.password = newPass;
        return { ok: true };
      }),

    addFile: ({ memberId, block, plotNo, plotSize, plotType, totalPrice, bookingDate, plan }) =>
      mutate((d) => {
        d.counters.file += 1;
        const file = {
          id: uid('f'),
          fileNo: `${SOCIETY.filePrefix}-${d.counters.file}`,
          memberId,
          block,
          plotNo: plotNo || null,
          plotSize,
          plotType,
          totalPrice: Number(totalPrice),
          bookingDate,
          plan,
          status: 'Active',
          installments: generateSchedule({ ...plan, totalPrice, bookingDate }),
          transfers: [],
        };
        d.files.push(file);
        return file;
      }),

    updateFile: (id, data) =>
      mutate((d) => {
        const f = d.files.find((x) => x.id === id);
        Object.assign(f, data);
        return f;
      }),

    payInstallments: ({ fileId, installmentNos, method, reference, date, recordedBy = 'online' }) =>
      mutate((d) => {
        const f = d.files.find((x) => x.id === fileId);
        const payDate = date || todayISO();
        d.counters.receipt += 1;
        const receiptNo = `RCP-${d.counters.receipt}`;
        let amount = 0;
        let fee = 0;
        f.installments.forEach((inst) => {
          if (installmentNos.includes(inst.no) && !inst.paidDate) {
            const lf = lateFee(inst, payDate);
            inst.paidDate = payDate;
            inst.lateFee = lf;
            inst.paidAmount = inst.amount + lf;
            inst.receiptNo = receiptNo;
            amount += inst.amount;
            fee += lf;
          }
        });
        const payment = {
          id: uid('p'),
          receiptNo,
          fileId,
          memberId: f.memberId,
          installmentNos,
          amount,
          lateFee: fee,
          method,
          reference: reference || 'TXN' + Math.floor(10000000 + Math.random() * 89999999),
          date: payDate,
          recordedBy,
        };
        d.payments.unshift(payment);
        return payment;
      }),

    transferFile: ({ fileId, toMemberId, feePaid }) =>
      mutate((d) => {
        const f = d.files.find((x) => x.id === fileId);
        f.transfers.push({
          id: uid('t'),
          date: todayISO(),
          fromMemberId: f.memberId,
          toMemberId,
          fee: feePaid ? SOCIETY.transferFee : 0,
        });
        f.memberId = toMemberId;
        return f;
      }),

    addNotice: (data) =>
      mutate((d) => {
        const n = { id: uid('n'), date: todayISO(), ...data };
        d.notices.unshift(n);
        return n;
      }),

    deleteNotice: (id) =>
      mutate((d) => {
        d.notices = d.notices.filter((n) => n.id !== id);
      }),

    resetDemo: () =>
      mutate((d) => {
        const seed = buildSeed();
        Object.keys(d).forEach((k) => delete d[k]);
        Object.assign(d, seed);
      }),
  };

  return <DataContext.Provider value={{ db, ...actions }}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
