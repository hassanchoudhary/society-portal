import { Link } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Empty, PageHead } from '../../components/UI';
import { fmtDate, fmtPKR } from '../../utils';

export default function MemberPayments() {
  const { member } = useAuth();
  const { db, getFile } = useData();
  const list = db.payments.filter((p) => p.memberId === member.id);
  const total = list.reduce((a, p) => a + p.amount + p.lateFee, 0);

  return (
    <>
      <PageHead title="Receipts" sub={`${list.length} payments · ${fmtPKR(total)} paid in total`} />
      {list.length === 0 ? (
        <Empty icon={Receipt} title="No payments yet" />
      ) : (
        <section className="panel">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Receipt</th><th>Date</th><th>File</th><th>For</th><th>Method</th><th className="num">Amount</th><th /></tr>
              </thead>
              <tbody>
                {list.map((p) => {
                  const f = getFile(p.fileId);
                  const labels = f?.installments.filter((i) => p.installmentNos.includes(i.no)).map((i) => i.label);
                  return (
                    <tr key={p.id}>
                      <td><strong>{p.receiptNo}</strong></td>
                      <td>{fmtDate(p.date)}</td>
                      <td>{f?.fileNo}</td>
                      <td className="clip">{labels?.join(', ')}</td>
                      <td>{p.method}</td>
                      <td className="num">{fmtPKR(p.amount + p.lateFee)}</td>
                      <td><Link to={`/receipt/${p.id}`}>View</Link></td>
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
