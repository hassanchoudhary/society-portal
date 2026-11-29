import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Empty, PageHead } from '../../components/UI';
import { daysBetween, fileSummary, fmtPKR, instStatus, lateFee, todayISO, toWhatsApp } from '../../utils';
import { SOCIETY } from '../../config';

export default function Defaulters() {
  const { db, getMember } = useData();
  const today = todayISO();
  const rows = db.files
    .map((f) => {
      const s = fileSummary(f);
      const od = f.installments.filter((i) => instStatus(i) === 'overdue');
      const fee = od.reduce((a, i) => a + lateFee(i), 0);
      const oldest = od[0] ? daysBetween(od[0].dueDate, today) : 0;
      return { f, m: getMember(f.memberId), s, fee, oldest };
    })
    .filter((r) => r.s.overdueCount > 0)
    .sort((a, b) => b.s.overdueAmount - a.s.overdueAmount);
  const total = rows.reduce((a, r) => a + r.s.overdueAmount + r.fee, 0);

  return (
    <>
      <PageHead title="Defaulters" sub={rows.length ? `${rows.length} files · ${fmtPKR(total)} overdue including surcharge` : 'No overdue files'} />
      {rows.length === 0 ? <Empty icon={CheckCircle2} title="Every file is up to date" /> : (
        <section className="panel">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>File</th><th>Member</th><th className="num">Installments</th><th className="num">Overdue</th><th className="num">Oldest</th><th /></tr></thead>
              <tbody>
                {rows.map(({ f, m, s, fee, oldest }) => {
                  const msg = `Assalam-o-Alaikum ${m.name}, ${SOCIETY.name} ki taraf se yaad dehani: aap ki file ${f.fileNo} par ${fmtPKR(s.overdueAmount + fee)} (surcharge samait) overdue hai. Meherbani farma kar jald ada karein. Shukriya.`;
                  return (
                    <tr key={f.id}>
                      <td><Link to={`/admin/files/${f.id}`}><strong>{f.fileNo}</strong></Link><div className="muted small">{f.plotSize} · {f.block}</div></td>
                      <td>{m.name}<div className="muted small">{m.phone}</div></td>
                      <td className="num">{s.overdueCount}</td>
                      <td className="num t-red">{fmtPKR(s.overdueAmount + fee)}<small className="surcharge">incl. {fmtPKR(fee)} late</small></td>
                      <td className="num">{oldest} days</td>
                      <td>
                        <a className="btn btn-ghost btn-sm" target="_blank" rel="noreferrer" href={`https://wa.me/${toWhatsApp(m.phone)}?text=${encodeURIComponent(msg)}`}>
                          <MessageCircle size={14} /> Remind
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
