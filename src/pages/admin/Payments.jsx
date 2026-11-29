import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHead } from '../../components/UI';
import { fmtDate, fmtPKR } from '../../utils';

export default function AdminPayments() {
  const { db, getMember, getFile } = useData();
  const [method, setMethod] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const methods = [...new Set(db.payments.map((p) => p.method))];
  const rows = db.payments.filter((p) => (!method || p.method === method) && (!from || p.date >= from) && (!to || p.date <= to));
  const total = rows.reduce((a, p) => a + p.amount + p.lateFee, 0);

  const exportCsv = () => {
    const head = ['Receipt', 'Date', 'File', 'Member', 'CNIC', 'Method', 'Reference', 'Amount', 'Late fee', 'Total'];
    const lines = rows.map((p) => {
      const m = getMember(p.memberId);
      return [p.receiptNo, p.date, getFile(p.fileId)?.fileNo, m?.name, m?.cnic, p.method, p.reference, p.amount, p.lateFee, p.amount + p.lateFee]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
    });
    const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `payments-${from || 'all'}-${to || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageHead title="Payments" sub={`${rows.length} payments · ${fmtPKR(total)}`} actions={<button className="btn btn-ghost" onClick={exportCsv}><Download size={16} /> Export CSV</button>} />
      <div className="filters">
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="">All methods</option>
          {methods.map((m) => <option key={m}>{m}</option>)}
        </select>
        <label className="inline-field">From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="inline-field">To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Receipt</th><th>Date</th><th>File</th><th>Member</th><th>Method</th><th>Source</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/receipt/${p.id}`}>{p.receiptNo}</Link></td>
                  <td>{fmtDate(p.date)}</td>
                  <td><Link to={`/admin/files/${p.fileId}`}>{getFile(p.fileId)?.fileNo}</Link></td>
                  <td>{getMember(p.memberId)?.name}</td>
                  <td>{p.method}<div className="muted small">{p.reference}</div></td>
                  <td>{p.recordedBy === 'online' ? 'Portal' : 'Office'}</td>
                  <td className="num">{fmtPKR(p.amount + p.lateFee)}{p.lateFee > 0 && <small className="surcharge">incl. {fmtPKR(p.lateFee)} late</small>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
