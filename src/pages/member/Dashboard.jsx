import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CreditCard, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import ScheduleTrack, { TrackLegend } from '../../components/ScheduleTrack';
import { Empty, InstPill, PageHead } from '../../components/UI';
import { fileSummary, fmtDate, fmtPKR } from '../../utils';

export default function MemberDashboard() {
  const { member } = useAuth();
  const { db, filesOf } = useData();
  const files = filesOf(member.id);
  const summaries = files.map((f) => ({ f, s: fileSummary(f) }));
  const totalOverdue = summaries.reduce((a, x) => a + x.s.overdueAmount, 0);
  const firstName = member.name.split(' ')[0];

  return (
    <>
      <PageHead
        title={`Assalam-o-Alaikum, ${firstName}`}
        sub={`You hold ${files.length} ${files.length === 1 ? 'file' : 'files'} with us.`}
        actions={<Link to="/member/pay" className="btn btn-primary"><CreditCard size={16} /> Pay installment</Link>}
      />

      {totalOverdue > 0 && (
        <div className="alert alert-red">
          <AlertTriangle size={20} />
          <div>
            <strong>{fmtPKR(totalOverdue)} is overdue.</strong> A late surcharge applies to overdue installments. Pay now to keep your file eligible for balloting.
          </div>
          <Link to="/member/pay" className="btn btn-red btn-sm">Pay overdue</Link>
        </div>
      )}

      {files.length === 0 && <Empty icon={FileText} title="No files yet">Contact the site office to book a plot.</Empty>}

      <div className="file-list">
        {summaries.map(({ f, s }) => (
          <article key={f.id} className="file-card">
            <header className="file-card-head">
              <div>
                <span className="file-no">{f.fileNo}</span>
                <h2>{f.plotSize} {f.plotType.toLowerCase()}, {f.block}</h2>
                <p className="muted">Plot {f.plotNo || 'not allotted yet'} · booked {fmtDate(f.bookingDate)}</p>
              </div>
              <Link to={`/member/files/${f.id}`} className="btn btn-ghost">View schedule</Link>
            </header>

            <div className="figures">
              <div><span>Total price</span><strong>{fmtPKR(s.total)}</strong></div>
              <div><span>Paid</span><strong className="t-green">{fmtPKR(s.paid)}</strong></div>
              <div><span>Remaining</span><strong>{fmtPKR(s.remaining)}</strong></div>
              <div><span>Installments</span><strong>{s.paidCount} of {s.count}</strong></div>
            </div>

            <ScheduleTrack installments={f.installments} />
            <div className="track-foot">
              <TrackLegend />
              <span className="muted">{s.progress}% paid</span>
            </div>

            {s.nextDue && (
              <div className="next-due">
                <div>
                  <span className="muted">Next payable</span>
                  <strong>{s.nextDue.label}: {fmtPKR(s.nextDue.amount)}</strong>
                  <span className="muted">due {fmtDate(s.nextDue.dueDate)}</span>
                </div>
                <InstPill inst={s.nextDue} />
                <Link to={`/member/pay?file=${f.id}`} className="btn btn-primary btn-sm">Pay now</Link>
              </div>
            )}
            {!s.nextDue && <div className="next-due done">All installments for this file are paid. Mubarak!</div>}
          </article>
        ))}
      </div>

      <section className="panel">
        <div className="panel-head">
          <h3><Bell size={18} /> Latest notices</h3>
          <Link to="/member/notices">See all</Link>
        </div>
        {db.notices.slice(0, 2).map((n) => (
          <div key={n.id} className="notice-row">
            <strong>{n.title}</strong>
            <p>{n.body}</p>
            <span className="muted">{fmtDate(n.date)}</span>
          </div>
        ))}
      </section>
    </>
  );
}
