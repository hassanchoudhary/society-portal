import { fmtDate, fmtPKR, lateFee } from '../utils';
import { InstPill } from './UI';

// Installments hamesha purani se nayi taraf order mein pay hoti hain
export default function InstallmentPicker({ unpaid, count, setCount, max = 6 }) {
  const list = unpaid.slice(0, max);
  const toggle = (idx) => setCount(idx < count ? idx : idx + 1);
  return (
    <div className="picker">
      {list.map((i, idx) => {
        const checked = idx < count;
        const lf = lateFee(i);
        return (
          <label key={i.no} className={`pick-row ${checked ? 'on' : ''}`}>
            <input type="checkbox" checked={checked} onChange={() => toggle(idx)} />
            <div className="pick-main">
              <strong>{i.label}</strong>
              <span className="muted">Due {fmtDate(i.dueDate)}</span>
            </div>
            <InstPill inst={i} />
            <div className="pick-amt">
              {fmtPKR(i.amount + lf)}
              {lf > 0 && <small className="surcharge">incl. {fmtPKR(lf)} late</small>}
            </div>
          </label>
        );
      })}
      {unpaid.length > max && <p className="muted small">Showing the next {max} installments. Pay these first to see more.</p>}
    </div>
  );
}

export function totalFor(unpaid, count) {
  const sel = unpaid.slice(0, count);
  const principal = sel.reduce((a, i) => a + i.amount, 0);
  const fee = sel.reduce((a, i) => a + lateFee(i), 0);
  return { sel, principal, fee, total: principal + fee };
}
