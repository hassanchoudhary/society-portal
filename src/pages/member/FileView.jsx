import { Link, Navigate, useParams } from 'react-router-dom';
import { CreditCard, Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import ScheduleTrack, { TrackLegend } from '../../components/ScheduleTrack';
import ScheduleTable from '../../components/ScheduleTable';
import { PageHead } from '../../components/UI';
import { fileSummary, fmtDate, fmtPKR } from '../../utils';
import { SOCIETY } from '../../config';

export default function MemberFile() {
  const { fileId } = useParams();
  const { member } = useAuth();
  const { getFile, db } = useData();
  const f = getFile(fileId);
  if (!f || f.memberId !== member.id) return <Navigate to="/member" replace />;
  const s = fileSummary(f);
  const payments = db.payments.filter((p) => p.fileId === f.id);

  return (
    <>
      <PageHead
        title={`File ${f.fileNo}`}
        sub={`${f.plotSize} ${f.plotType.toLowerCase()} · ${f.block} · Plot ${f.plotNo || 'not allotted yet'}`}
        actions={
          <>
            <button className="btn btn-ghost no-print" onClick={() => window.print()}><Printer size={16} /> Print statement</button>
            {s.nextDue && <Link className="btn btn-primary no-print" to={`/member/pay?file=${f.id}`}><CreditCard size={16} /> Pay</Link>}
          </>
        }
      />
      <div className="print-only print-head">
        <strong>{SOCIETY.name}</strong> · Account statement · {member.name} ({member.cnic})
      </div>

      <section className="panel">
        <div className="figures">
          <div><span>Total price</span><strong>{fmtPKR(s.total)}</strong></div>
          <div><span>Paid</span><strong className="t-green">{fmtPKR(s.paid)}</strong></div>
          <div><span>Remaining</span><strong>{fmtPKR(s.remaining)}</strong></div>
          <div><span>Overdue</span><strong className={s.overdueAmount ? 't-red' : ''}>{fmtPKR(s.overdueAmount)}</strong></div>
        </div>
        <ScheduleTrack installments={f.installments} />
        <div className="track-foot"><TrackLegend /><span className="muted">{s.progress}% paid</span></div>
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Installment schedule</h3><span className="muted">Booked {fmtDate(f.bookingDate)}</span></div>
        <ScheduleTable installments={f.installments} payments={payments} />
      </section>
    </>
  );
}
