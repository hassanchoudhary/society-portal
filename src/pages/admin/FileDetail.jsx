import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeftRight, Banknote, FileText, MessageCircle, Pencil } from 'lucide-react';
import { useData } from '../../context/DataContext';
import ScheduleTrack, { TrackLegend } from '../../components/ScheduleTrack';
import ScheduleTable from '../../components/ScheduleTable';
import InstallmentPicker, { totalFor } from '../../components/InstallmentPicker';
import { Field, Modal, PageHead } from '../../components/UI';
import { fileSummary, fmtDate, fmtPKR, todayISO, toWhatsApp } from '../../utils';
import { SOCIETY } from '../../config';

function RecordPayment({ file, onClose }) {
  const { payInstallments } = useData();
  const unpaid = file.installments.filter((i) => !i.paidDate);
  const [count, setCount] = useState(1);
  const [method, setMethod] = useState('Cash');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(todayISO());
  const [done, setDone] = useState(null);
  const { sel, total, fee } = totalFor(unpaid, count);

  const submit = (e) => {
    e.preventDefault();
    const p = payInstallments({ fileId: file.id, installmentNos: sel.map((i) => i.no), method, reference: reference || undefined, date, recordedBy: 'office' });
    setDone(p);
  };

  if (done) {
    return (
      <Modal title="Payment recorded" onClose={onClose}>
        <p>Receipt <strong>{done.receiptNo}</strong> for {fmtPKR(done.amount + done.lateFee)} has been created.</p>
        <div className="row-gap"><Link className="btn btn-primary" to={`/receipt/${done.id}`}>Open receipt</Link><button className="btn btn-ghost" onClick={onClose}>Close</button></div>
      </Modal>
    );
  }

  return (
    <Modal title={`Record payment · ${file.fileNo}`} onClose={onClose} wide>
      <form onSubmit={submit}>
        <InstallmentPicker unpaid={unpaid} count={count} setCount={setCount} max={6} />
        <div className="form-grid">
          <Field label="Method">
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              {['Cash', 'Bank deposit', 'Cheque', 'Pay order', 'JazzCash', 'Easypaisa'].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="Reference / cheque no."><input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Optional" /></Field>
          <Field label="Date received"><input type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
        <div className="modal-foot">
          <span>Total <strong>{fmtPKR(total)}</strong>{fee > 0 && <small className="surcharge"> incl. {fmtPKR(fee)} late</small>}</span>
          <button className="btn btn-primary" disabled={!count}>Record payment</button>
        </div>
      </form>
    </Modal>
  );
}

function TransferFile({ file, onClose }) {
  const { db, addMember, transferFile } = useData();
  const others = db.members.filter((m) => m.id !== file.memberId);
  const [who, setWho] = useState(others.length ? 'existing' : 'new');
  const [to, setTo] = useState(others[0]?.id || '');
  const [m, setM] = useState({ name: '', fatherName: '', cnic: '', phone: '' });
  const [fee, setFee] = useState(true);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    let target = to;
    if (who === 'new') {
      if (!m.name || m.cnic.replace(/\D/g, '').length !== 13) return setError('Enter the buyer name and a 13-digit CNIC.');
      if (db.members.some((x) => x.cnic === m.cnic)) return setError('This CNIC already belongs to a member. Choose "Existing member".');
      target = addMember({ ...m, email: '', address: '' }).id;
    }
    transferFile({ fileId: file.id, toMemberId: target, feePaid: fee });
    onClose();
  };

  return (
    <Modal title={`Transfer ${file.fileNo}`} onClose={onClose}>
      <form onSubmit={submit} className="form-grid one">
        <div className="seg seg-inline">
          <button type="button" className={who === 'existing' ? 'on' : ''} onClick={() => setWho('existing')} disabled={!others.length}>Existing member</button>
          <button type="button" className={who === 'new' ? 'on' : ''} onClick={() => setWho('new')}>New member</button>
        </div>
        {who === 'existing' ? (
          <Field label="Transfer to">
            <select value={to} onChange={(e) => setTo(e.target.value)}>{others.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.cnic}</option>)}</select>
          </Field>
        ) : (
          <>
            <Field label="Buyer name"><input value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} /></Field>
            <Field label="Father / husband name"><input value={m.fatherName} onChange={(e) => setM({ ...m, fatherName: e.target.value })} /></Field>
            <Field label="CNIC"><input value={m.cnic} placeholder="35401-1234567-1" onChange={(e) => setM({ ...m, cnic: e.target.value })} /></Field>
            <Field label="Mobile"><input value={m.phone} onChange={(e) => setM({ ...m, phone: e.target.value })} /></Field>
          </>
        )}
        <label className="check"><input type="checkbox" checked={fee} onChange={(e) => setFee(e.target.checked)} /> Transfer fee of {fmtPKR(SOCIETY.transferFee)} received</label>
        <p className="muted small">The remaining schedule moves to the new owner. Past receipts stay on record.</p>
        {error && <p className="form-error">{error}</p>}
        <div><button className="btn btn-primary">Transfer file</button></div>
      </form>
    </Modal>
  );
}

function EditPlot({ file, onClose }) {
  const { updateFile } = useData();
  const [plotNo, setPlotNo] = useState(file.plotNo || '');
  const [status, setStatus] = useState(file.status);
  return (
    <Modal title="Edit file" onClose={onClose}>
      <form className="form-grid one" onSubmit={(e) => { e.preventDefault(); updateFile(file.id, { plotNo: plotNo || null, status }); onClose(); }}>
        <Field label="Plot number" hint="Set after balloting"><input value={plotNo} onChange={(e) => setPlotNo(e.target.value)} /></Field>
        <Field label="File status"><select value={status} onChange={(e) => setStatus(e.target.value)}>{['Active', 'On hold', 'Cancelled'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <div><button className="btn btn-primary">Save</button></div>
      </form>
    </Modal>
  );
}

export default function AdminFileDetail() {
  const { fileId } = useParams();
  const { db, getFile, getMember } = useData();
  const [modal, setModal] = useState(null);
  const f = getFile(fileId);
  if (!f) return <Navigate to="/admin/files" replace />;
  const m = getMember(f.memberId);
  const s = fileSummary(f);
  const payments = db.payments.filter((p) => p.fileId === f.id);
  const reminder = `Assalam-o-Alaikum ${m.name}, ${SOCIETY.name} ki taraf se yaad dehani: aap ki file ${f.fileNo} par ${fmtPKR(s.overdueAmount)} overdue hai. Meherbani farma kar member portal se ya bank challan ke zariye ada karein. Shukriya.`;

  return (
    <>
      <PageHead
        title={`File ${f.fileNo}`}
        sub={`${f.plotSize} ${f.plotType.toLowerCase()} · ${f.block} · Plot ${f.plotNo || 'not allotted'} · ${f.status}`}
        actions={
          <>
            <button className="btn btn-ghost" onClick={() => setModal('edit')}><Pencil size={16} /> Edit</button>
            <button className="btn btn-ghost" onClick={() => setModal('transfer')}><ArrowLeftRight size={16} /> Transfer</button>
            {s.nextDue && <button className="btn btn-primary" onClick={() => setModal('pay')}><Banknote size={16} /> Record payment</button>}
          </>
        }
      />

      <div className="two-col wide-left">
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
          <h3 className="panel-title">Owner</h3>
          <dl className="dl">
            <dt>Name</dt><dd>{m.name}</dd>
            <dt>CNIC</dt><dd>{m.cnic}</dd>
            <dt>Mobile</dt><dd>{m.phone}</dd>
            <dt>Booked</dt><dd>{fmtDate(f.bookingDate)}</dd>
          </dl>
          <div className="row-gap">
            {s.overdueCount > 0 && (
              <a className="btn btn-ghost btn-sm" target="_blank" rel="noreferrer" href={`https://wa.me/${toWhatsApp(m.phone)}?text=${encodeURIComponent(reminder)}`}>
                <MessageCircle size={15} /> WhatsApp reminder
              </a>
            )}
            {s.nextDue && <Link className="btn btn-ghost btn-sm" to={`/challan/${f.id}?n=${Math.max(1, s.overdueCount)}`}><FileText size={15} /> Challan</Link>}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head"><h3>Installment schedule</h3></div>
        <ScheduleTable installments={f.installments} payments={payments} />
      </section>

      {f.transfers.length > 0 && (
        <section className="panel">
          <h3 className="panel-title">Transfer history</h3>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>From</th><th>To</th><th className="num">Fee</th></tr></thead>
              <tbody>
                {f.transfers.map((t) => (
                  <tr key={t.id}><td>{fmtDate(t.date)}</td><td>{getMember(t.fromMemberId)?.name}</td><td>{getMember(t.toMemberId)?.name}</td><td className="num">{fmtPKR(t.fee)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modal === 'pay' && <RecordPayment file={f} onClose={() => setModal(null)} />}
      {modal === 'transfer' && <TransferFile file={f} onClose={() => setModal(null)} />}
      {modal === 'edit' && <EditPlot file={f} onClose={() => setModal(null)} />}
    </>
  );
}
