import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Empty, PageHead, StatusPill } from '../../components/UI';
import ScheduleTrack from '../../components/ScheduleTrack';
import { fileSummary, fmtPKR } from '../../utils';
import { BLOCKS } from '../../config';

export default function AdminFiles() {
  const { db, getMember } = useData();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [block, setBlock] = useState('');
  const [filter, setFilter] = useState('all');

  const rows = db.files
    .map((f) => ({ f, m: getMember(f.memberId), s: fileSummary(f) }))
    .filter(({ f, m, s }) => {
      const t = q.toLowerCase();
      const hit = !t || f.fileNo.toLowerCase().includes(t) || m?.name.toLowerCase().includes(t) || m?.cnic.includes(t) || (f.plotNo || '').toLowerCase().includes(t);
      const b = !block || f.block === block;
      const st = filter === 'all' || (filter === 'overdue' ? s.overdueCount > 0 : filter === 'clear' ? s.overdueCount === 0 && s.remaining > 0 : s.remaining === 0);
      return hit && b && st;
    });

  return (
    <>
      <PageHead title="Files" sub={`${db.files.length} files booked`} actions={<Link className="btn btn-primary" to="/admin/files/new">New booking</Link>} />
      <div className="filters">
        <div className="input-icon search"><Search size={16} /><input placeholder="Search file no., name, CNIC or plot" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={block} onChange={(e) => setBlock(e.target.value)}>
          <option value="">All blocks</option>
          {BLOCKS.map((b) => <option key={b}>{b}</option>)}
        </select>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="overdue">Overdue</option>
          <option value="clear">Up to date</option>
          <option value="done">Fully paid</option>
        </select>
      </div>
      {rows.length === 0 ? <Empty title="No files match these filters" /> : (
        <section className="panel">
          <div className="table-wrap">
            <table className="table table-click">
              <thead><tr><th>File</th><th>Member</th><th>Plot</th><th className="num">Total</th><th>Progress</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map(({ f, m, s }) => (
                  <tr key={f.id} onClick={() => navigate(`/admin/files/${f.id}`)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(`/admin/files/${f.id}`)}>
                    <td><strong>{f.fileNo}</strong></td>
                    <td>{m?.name}<div className="muted small">{m?.cnic}</div></td>
                    <td>{f.plotSize} · {f.block}<div className="muted small">{f.plotNo || 'Not allotted'}</div></td>
                    <td className="num">{fmtPKR(s.total)}</td>
                    <td className="cell-track"><ScheduleTrack installments={f.installments} compact /><span className="muted small">{s.progress}%</span></td>
                    <td>{s.overdueCount ? <StatusPill status="overdue" /> : s.remaining === 0 ? <StatusPill status="paid" /> : <span className="pill pill-clear">Up to date</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
