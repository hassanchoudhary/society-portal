import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHead } from '../../components/UI';
import { fileSummary, fmtDate, fmtPKR } from '../../utils';

export default function AdminMembers() {
  const { db, filesOf, updateMember } = useData();
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const t = q.toLowerCase();
  const rows = db.members.filter((m) => !t || m.name.toLowerCase().includes(t) || m.cnic.includes(t) || m.phone.includes(t));

  const reset = (m) => {
    if (!window.confirm(`Reset password for ${m.name} to 123456?`)) return;
    updateMember(m.id, { password: '123456' });
    setMsg(`Password for ${m.name} reset to 123456.`);
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <>
      <PageHead title="Members" sub={`${db.members.length} registered members`} />
      <div className="filters">
        <div className="input-icon search"><Search size={16} /><input placeholder="Search name, CNIC or mobile" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      {msg && <div className="alert alert-green">{msg}</div>}
      <section className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Member</th><th>Contact</th><th>Files</th><th className="num">Outstanding</th><th>Since</th><th /></tr></thead>
            <tbody>
              {rows.map((m) => {
                const files = filesOf(m.id);
                const out = files.reduce((a, f) => a + fileSummary(f).remaining, 0);
                return (
                  <tr key={m.id}>
                    <td><strong>{m.name}</strong><div className="muted small">{m.cnic}</div></td>
                    <td>{m.phone}<div className="muted small">{m.email}</div></td>
                    <td>{files.length ? files.map((f) => <Link key={f.id} to={`/admin/files/${f.id}`} className="chip">{f.fileNo}</Link>) : <span className="muted">None</span>}</td>
                    <td className="num">{fmtPKR(out)}</td>
                    <td>{fmtDate(m.joined)}</td>
                    <td><button className="btn btn-ghost btn-sm" onClick={() => reset(m)}><KeyRound size={14} /> Reset password</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
