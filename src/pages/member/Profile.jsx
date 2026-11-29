import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Field, PageHead } from '../../components/UI';
import { fmtDate } from '../../utils';
import { SOCIETY } from '../../config';

export default function Profile() {
  const { member } = useAuth();
  const { updateMember, changePassword } = useData();
  const [form, setForm] = useState({ phone: member.phone, email: member.email, address: member.address });
  const [saved, setSaved] = useState('');
  const [pw, setPw] = useState({ old: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState({ ok: null, text: '' });

  const save = (e) => {
    e.preventDefault();
    updateMember(member.id, form);
    setSaved('Contact details saved.');
    setTimeout(() => setSaved(''), 2500);
  };

  const updatePw = (e) => {
    e.preventDefault();
    if (pw.next.length < 6) return setPwMsg({ ok: false, text: 'New password must be at least 6 characters.' });
    if (pw.next !== pw.confirm) return setPwMsg({ ok: false, text: 'New passwords do not match.' });
    const r = changePassword(member.id, pw.old, pw.next);
    if (!r.ok) return setPwMsg({ ok: false, text: r.error });
    setPw({ old: '', next: '', confirm: '' });
    setPwMsg({ ok: true, text: 'Password changed.' });
  };

  return (
    <>
      <PageHead title="My profile" />
      <div className="two-col">
        <section className="panel">
          <h3 className="panel-title">Member details</h3>
          <dl className="dl">
            <dt>Name</dt><dd>{member.name}</dd>
            <dt>Father / husband name</dt><dd>{member.fatherName || '—'}</dd>
            <dt>CNIC</dt><dd>{member.cnic}</dd>
            <dt>Member since</dt><dd>{fmtDate(member.joined)}</dd>
          </dl>
          <p className="muted small">To change your name or CNIC, visit the site office with original documents. Call {SOCIETY.phone}.</p>
          <form onSubmit={save} className="form-grid one">
            <Field label="Mobile"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Email"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Mailing address"><textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
            <div className="row-gap"><button className="btn btn-primary">Save details</button>{saved && <span className="t-green">{saved}</span>}</div>
          </form>
        </section>
        <section className="panel">
          <h3 className="panel-title">Change password</h3>
          <form onSubmit={updatePw} className="form-grid one">
            <Field label="Current password"><input type="password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} required /></Field>
            <Field label="New password"><input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></Field>
            <Field label="Confirm new password"><input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></Field>
            {pwMsg.text && <p className={pwMsg.ok ? 't-green' : 'form-error'}>{pwMsg.text}</p>}
            <div><button className="btn btn-primary">Change password</button></div>
          </form>
        </section>
      </div>
    </>
  );
}
