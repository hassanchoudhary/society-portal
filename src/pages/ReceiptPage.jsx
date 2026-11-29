import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import PlotMark from '../components/PlotMark';
import { fmtDate, fmtPKR } from '../utils';
import { SOCIETY } from '../config';

export default function ReceiptPage() {
  const { paymentId } = useParams();
  const { session } = useAuth();
  const { db, getFile, getMember } = useData();
  const navigate = useNavigate();
  const p = db.payments.find((x) => x.id === paymentId);
  if (!p) return <Navigate to="/" replace />;
  if (session.role === 'member' && p.memberId !== session.memberId) return <Navigate to="/member" replace />;
  const f = getFile(p.fileId);
  const m = getMember(p.memberId);
  const items = f.installments.filter((i) => p.installmentNos.includes(i.no));

  return (
    <div className="doc-page">
      <div className="doc-actions no-print">
        <button className="btn btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print / save PDF</button>
      </div>
      <article className="doc">
        <header className="doc-head">
          <div className="doc-brand">
            <PlotMark size={40} />
            <div><strong>{SOCIETY.name}</strong><span>{SOCIETY.address}</span><span>{SOCIETY.phone} · {SOCIETY.email}</span></div>
          </div>
          <div className="doc-title"><h1>Payment receipt</h1><span>{p.receiptNo}</span></div>
        </header>
        <div className="doc-grid">
          <div><span>Received from</span><strong>{m?.name}</strong><em>{m?.cnic}</em></div>
          <div><span>File</span><strong>{f.fileNo}</strong><em>{f.plotSize} {f.plotType.toLowerCase()}, {f.block}{f.plotNo ? `, plot ${f.plotNo}` : ''}</em></div>
          <div><span>Date</span><strong>{fmtDate(p.date)}</strong><em>{p.recordedBy === 'online' ? 'Paid through member portal' : 'Received at site office'}</em></div>
          <div><span>Method</span><strong>{p.method}</strong><em>Ref. {p.reference}</em></div>
        </div>
        <table className="table doc-table">
          <thead><tr><th>Description</th><th>Due date</th><th className="num">Amount</th><th className="num">Surcharge</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.no}><td>{i.label}</td><td>{fmtDate(i.dueDate)}</td><td className="num">{fmtPKR(i.amount)}</td><td className="num">{i.lateFee ? fmtPKR(i.lateFee) : '—'}</td></tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={3}>Total received</td><td className="num">{fmtPKR(p.amount + p.lateFee)}</td></tr></tfoot>
        </table>
        <footer className="doc-foot">
          <p>This is a computer-generated receipt and does not need a signature.</p>
          <div className="stamp">PAID</div>
        </footer>
      </article>
    </div>
  );
}
