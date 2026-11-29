import { Link } from 'react-router-dom';
import { InstPill } from './UI';
import { fmtDate, fmtPKR, lateFee, instStatus } from '../utils';

export default function ScheduleTable({ installments, payments = [] }) {
  const receiptId = (no) => payments.find((p) => p.receiptNo === no)?.id;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Description</th>
            <th>Due date</th>
            <th className="num">Amount</th>
            <th>Status</th>
            <th>Paid on</th>
            <th className="num">Paid</th>
            <th>Receipt</th>
          </tr>
        </thead>
        <tbody>
          {installments.map((i) => {
            const st = instStatus(i);
            const lf = st === 'overdue' ? lateFee(i) : i.lateFee;
            const rid = i.receiptNo && receiptId(i.receiptNo);
            return (
              <tr key={i.no} className={`row-${st}`}>
                <td className="muted">{i.no}</td>
                <td>{i.label}</td>
                <td>{fmtDate(i.dueDate)}</td>
                <td className="num">
                  {fmtPKR(i.amount)}
                  {lf > 0 && <small className="surcharge">+{fmtPKR(lf)} late</small>}
                </td>
                <td><InstPill inst={i} /></td>
                <td>{fmtDate(i.paidDate)}</td>
                <td className="num">{i.paidDate ? fmtPKR(i.paidAmount) : '—'}</td>
                <td>{rid ? <Link to={`/receipt/${rid}`}>{i.receiptNo}</Link> : i.receiptNo || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
