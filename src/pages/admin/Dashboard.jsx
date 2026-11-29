import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHead } from '../../components/UI';
import { fileSummary, fmtDate, fmtPKR, todayISO } from '../../utils';

export default function AdminDashboard() {
  const { db, getMember, getFile, resetDemo } = useData();
  const month = todayISO().slice(0, 7);
  const sums = db.files.map((f) => ({ f, s: fileSummary(f) }));
  const sale = sums.reduce((a, x) => a + x.s.total, 0);
  const collected = db.payments.reduce((a, p) => a + p.amount + p.lateFee, 0);
  const outstanding = sums.reduce((a, x) => a + x.s.remaining, 0);
  const overdue = sums.reduce((a, x) => a + x.s.overdueAmount, 0);
  const defaulters = sums.filter((x) => x.s.overdueCount > 0).length;
  const thisMonth = db.payments.filter((p) => p.date.startsWith(month)).reduce((a, p) => a + p.amount + p.lateFee, 0);
  const pct = sale ? Math.round(((sale - outstanding) / sale) * 100) : 0;

  const blocks = {};
  sums.forEach(({ f, s }) => {
    blocks[f.block] ??= { files: 0, total: 0, paid: 0, overdue: 0 };
    const b = blocks[f.block];
    b.files++; b.total += s.total; b.paid += s.paid; b.overdue += s.overdueAmount;
  });

  return (
    <>
      <PageHead
        title="Overview"
        sub={`Today, ${fmtDate(todayISO())}`}
        actions={<Link to="/admin/files/new" className="btn btn-primary">New booking</Link>}
      />

      <section className="panel recovery">
        <div className="recovery-main">
          <span className="muted">Recovered against total sale value</span>
          <div className="recovery-figure">{fmtPKR(sale - outstanding)} <small>of {fmtPKR(sale)}</small></div>
          <div className="bar"><span style={{ width: pct + '%' }} /></div>
        </div>
        <div className="figures">
          <div><span>Collected this month</span><strong className="t-green">{fmtPKR(thisMonth)}</strong></div>
          <div><span>Outstanding</span><strong>{fmtPKR(outstanding)}</strong></div>
          <div><span>Overdue</span><strong className="t-red">{fmtPKR(overdue)}</strong></div>
          <div><span>Files / members</span><strong>{db.files.length} / {db.members.length}</strong></div>
        </div>
      </section>

      <div className="two-col">
        <section className="panel">
          <div className="panel-head"><h3>Recent payments</h3><Link to="/admin/payments">All payments</Link></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Receipt</th><th>Member</th><th>Method</th><th className="num">Amount</th></tr></thead>
              <tbody>
                {db.payments.slice(0, 7).map((p) => (
                  <tr key={p.id}>
                    <td><Link to={`/receipt/${p.id}`}>{p.receiptNo}</Link><div className="muted small">{fmtDate(p.date)}</div></td>
                    <td>{getMember(p.memberId)?.name}<div className="muted small">{getFile(p.fileId)?.fileNo}</div></td>
                    <td>{p.method}</td>
                    <td className="num">{fmtPKR(p.amount + p.lateFee)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head"><h3>Block-wise position</h3>{defaulters > 0 && <Link to="/admin/defaulters">{defaulters} {defaulters === 1 ? 'defaulter' : 'defaulters'}</Link>}</div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Block</th><th className="num">Files</th><th className="num">Paid</th><th className="num">Overdue</th></tr></thead>
              <tbody>
                {Object.entries(blocks).map(([name, b]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td className="num">{b.files}</td>
                    <td className="num">{Math.round((b.paid / b.total) * 100)}%</td>
                    <td className={`num ${b.overdue ? 't-red' : ''}`}>{fmtPKR(b.overdue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel demo-reset">
        <div>
          <strong>Demo data</strong>
          <p className="muted small">Data is saved in this browser. Reset to bring back the sample members and files.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => window.confirm('Reset all data to the demo sample?') && resetDemo()}>
          <RotateCcw size={16} /> Reset demo data
        </button>
      </section>
    </>
  );
}
