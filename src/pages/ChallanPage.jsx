import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { totalFor } from '../components/InstallmentPicker';
import { fmtDate, fmtPKR, todayISO, toISO } from '../utils';
import { SOCIETY } from '../config';

function Copy({ label, f, m, sel, fee, total, psid, validTill }) {
  return (
    <div className="challan-copy">
      <div className="challan-top"><strong>{SOCIETY.bank.name}</strong><span>{label}</span></div>
      <div className="challan-soc">{SOCIETY.bank.title}<br />A/C {SOCIETY.bank.account}</div>
      <dl className="challan-dl">
        <dt>Challan no.</dt><dd>{psid}</dd>
        <dt>File</dt><dd>{f.fileNo}</dd>
        <dt>Name</dt><dd>{m.name}</dd>
        <dt>CNIC</dt><dd>{m.cnic}</dd>
        <dt>Issued</dt><dd>{fmtDate(todayISO())}</dd>
        <dt>Valid till</dt><dd>{fmtDate(validTill)}</dd>
      </dl>
      <table className="challan-table">
        <tbody>
          {sel.map((i) => <tr key={i.no}><td>{i.label}</td><td>{fmtPKR(i.amount)}</td></tr>)}
          {fee > 0 && <tr><td>Late surcharge</td><td>{fmtPKR(fee)}</td></tr>}
        </tbody>
        <tfoot><tr><td>Total payable</td><td>{fmtPKR(total)}</td></tr></tfoot>
      </table>
      <div className="challan-sign"><span>Depositor signature</span><span>Bank stamp</span></div>
    </div>
  );
}

export default function ChallanPage() {
  const { fileId } = useParams();
  const [params] = useSearchParams();
  const { session } = useAuth();
  const { getFile, getMember } = useData();
  const navigate = useNavigate();
  const f = getFile(fileId);
  if (!f) return <Navigate to="/" replace />;
  if (session.role === 'member' && f.memberId !== session.memberId) return <Navigate to="/member" replace />;
  const m = getMember(f.memberId);
  const unpaid = f.installments.filter((i) => !i.paidDate);
  const n = Math.min(Math.max(1, Number(params.get('n')) || 1), unpaid.length);
  const { sel, fee, total } = totalFor(unpaid, n);
  const psid = `${f.fileNo.replace(/\D/g, '')}${todayISO().replace(/-/g, '').slice(2)}${String(n).padStart(2, '0')}`;
  const vt = new Date();
  vt.setDate(vt.getDate() + 7);
  const validTill = toISO(vt);
  const props = { f, m, sel, fee, total, psid, validTill };

  return (
    <div className="doc-page">
      <div className="doc-actions no-print">
        <button className="btn btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print challan</button>
      </div>
      <p className="no-print muted challan-help">
        Print and deposit at any {SOCIETY.bank.name} branch. Your installment is marked paid once the site office confirms the deposit, usually within 2 working days.
      </p>
      <div className="challan">
        <Copy label="Bank copy" {...props} />
        <Copy label="Society copy" {...props} />
        <Copy label="Member copy" {...props} />
      </div>
    </div>
  );
}
