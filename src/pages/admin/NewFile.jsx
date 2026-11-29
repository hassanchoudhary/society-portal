import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Field, PageHead } from '../../components/UI';
import { generateSchedule, FREQUENCIES } from '../../data/schedule';
import { fmtDate, fmtPKR, todayISO } from '../../utils';
import { BLOCKS, PLOT_SIZES, PLOT_TYPES } from '../../config';

export default function NewFile() {
  const { db, addMember, addFile } = useData();
  const navigate = useNavigate();
  const [who, setWho] = useState('new');
  const [memberId, setMemberId] = useState(db.members[0]?.id || '');
  const [m, setM] = useState({ name: '', fatherName: '', cnic: '', phone: '', email: '', address: '' });
  const [p, setP] = useState({ block: BLOCKS[0], plotNo: '', plotSize: '5 Marla', plotType: 'Residential', totalPrice: 2500000, bookingDate: todayISO() });
  const [plan, setPlan] = useState({ downPercent: 20, count: 36, everyMonths: 1, possessionPercent: 10 });
  const [error, setError] = useState('');

  const preview = useMemo(() => {
    if (!p.totalPrice || !plan.count) return [];
    return generateSchedule({ ...plan, totalPrice: Number(p.totalPrice), bookingDate: p.bookingDate });
  }, [p.totalPrice, p.bookingDate, plan]);

  const fmtCnic = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 13);
    return d.length > 12 ? `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}` : d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  };

  const submit = (e) => {
    e.preventDefault();
    setError('');
    let mid = memberId;
    if (who === 'new') {
      if (!m.name.trim()) return setError('Enter the member name.');
      if (m.cnic.replace(/\D/g, '').length !== 13) return setError('CNIC must have 13 digits.');
      if (db.members.some((x) => x.cnic === m.cnic)) return setError('A member with this CNIC already exists. Choose "Existing member".');
      if (m.phone.replace(/\D/g, '').length < 11) return setError('Enter a valid mobile number.');
      mid = addMember(m).id;
    }
    if (Number(plan.downPercent) + Number(plan.possessionPercent) >= 100) return setError('Down payment and possession together must be under 100%.');
    const f = addFile({ ...p, memberId: mid, plan: { downPercent: Number(plan.downPercent), count: Number(plan.count), everyMonths: Number(plan.everyMonths), possessionPercent: Number(plan.possessionPercent) } });
    navigate(`/admin/files/${f.id}`);
  };

  const each = preview[1]?.amount || 0;

  return (
    <>
      <PageHead title="New booking" sub="Register a member and open a new file with its installment plan." />
      <form onSubmit={submit} className="newfile">
        <div>
          <section className="panel">
            <h3 className="panel-title">Member</h3>
            <div className="seg seg-inline">
              <button type="button" className={who === 'new' ? 'on' : ''} onClick={() => setWho('new')}>New member</button>
              <button type="button" className={who === 'existing' ? 'on' : ''} onClick={() => setWho('existing')}>Existing member</button>
            </div>
            {who === 'existing' ? (
              <Field label="Member">
                <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                  {db.members.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.cnic}</option>)}
                </select>
              </Field>
            ) : (
              <div className="form-grid">
                <Field label="Full name"><input value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} /></Field>
                <Field label="Father / husband name"><input value={m.fatherName} onChange={(e) => setM({ ...m, fatherName: e.target.value })} /></Field>
                <Field label="CNIC"><input inputMode="numeric" placeholder="35401-1234567-1" value={m.cnic} onChange={(e) => setM({ ...m, cnic: fmtCnic(e.target.value) })} /></Field>
                <Field label="Mobile"><input inputMode="tel" placeholder="0300-1234567" value={m.phone} onChange={(e) => setM({ ...m, phone: e.target.value })} /></Field>
                <Field label="Email"><input type="email" value={m.email} onChange={(e) => setM({ ...m, email: e.target.value })} /></Field>
                <Field label="Address"><input value={m.address} onChange={(e) => setM({ ...m, address: e.target.value })} /></Field>
                <p className="muted small span-2">The member signs in with their CNIC. Default password is 123456; they can change it from their profile.</p>
              </div>
            )}
          </section>

          <section className="panel">
            <h3 className="panel-title">Plot</h3>
            <div className="form-grid">
              <Field label="Block"><select value={p.block} onChange={(e) => setP({ ...p, block: e.target.value })}>{BLOCKS.map((b) => <option key={b}>{b}</option>)}</select></Field>
              <Field label="Plot number" hint="Leave empty if not allotted yet"><input value={p.plotNo} onChange={(e) => setP({ ...p, plotNo: e.target.value })} /></Field>
              <Field label="Size"><select value={p.plotSize} onChange={(e) => setP({ ...p, plotSize: e.target.value })}>{PLOT_SIZES.map((b) => <option key={b}>{b}</option>)}</select></Field>
              <Field label="Type"><select value={p.plotType} onChange={(e) => setP({ ...p, plotType: e.target.value })}>{PLOT_TYPES.map((b) => <option key={b}>{b}</option>)}</select></Field>
              <Field label="Total price (Rs)"><input type="number" min="0" step="1000" value={p.totalPrice} onChange={(e) => setP({ ...p, totalPrice: e.target.value })} /></Field>
              <Field label="Booking date"><input type="date" value={p.bookingDate} onChange={(e) => setP({ ...p, bookingDate: e.target.value })} /></Field>
            </div>
          </section>

          <section className="panel">
            <h3 className="panel-title">Payment plan</h3>
            <div className="form-grid">
              <Field label="Down payment (%)"><input type="number" min="0" max="90" value={plan.downPercent} onChange={(e) => setPlan({ ...plan, downPercent: e.target.value })} /></Field>
              <Field label="Number of installments"><input type="number" min="1" max="120" value={plan.count} onChange={(e) => setPlan({ ...plan, count: e.target.value })} /></Field>
              <Field label="Frequency"><select value={plan.everyMonths} onChange={(e) => setPlan({ ...plan, everyMonths: e.target.value })}>{FREQUENCIES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select></Field>
              <Field label="Possession charges (%)"><input type="number" min="0" max="50" value={plan.possessionPercent} onChange={(e) => setPlan({ ...plan, possessionPercent: e.target.value })} /></Field>
            </div>
          </section>
        </div>

        <aside className="panel summary">
          <h3 className="panel-title">Plan preview</h3>
          <div className="sum-row"><span>Down payment</span><strong>{fmtPKR(preview[0]?.amount)}</strong></div>
          <div className="sum-row"><span>{plan.count} × installment</span><strong>{fmtPKR(each)}</strong></div>
          {Number(plan.possessionPercent) > 0 && <div className="sum-row"><span>Possession</span><strong>{fmtPKR(preview[preview.length - 1]?.amount)}</strong></div>}
          <div className="sum-row sum-total"><span>Total</span><strong>{fmtPKR(p.totalPrice)}</strong></div>
          <div className="preview-list">
            {preview.slice(0, 6).map((i) => (
              <div key={i.no}><span>{i.label}</span><span>{fmtDate(i.dueDate)}</span></div>
            ))}
            {preview.length > 6 && <div className="muted"><span>…and {preview.length - 6} more</span><span>till {fmtDate(preview[preview.length - 1].dueDate)}</span></div>}
          </div>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-block">Create file</button>
        </aside>
      </form>
    </>
  );
}
