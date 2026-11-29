import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Landmark, Loader2, Smartphone, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import InstallmentPicker, { totalFor } from '../../components/InstallmentPicker';
import { Empty, Field, PageHead } from '../../components/UI';
import { fmtPKR, instStatus } from '../../utils';

const METHODS = [
  { id: 'JazzCash', label: 'JazzCash', icon: Smartphone, note: 'Mobile wallet' },
  { id: 'Easypaisa', label: 'Easypaisa', icon: Smartphone, note: 'Mobile wallet' },
  { id: 'Card', label: 'Debit / credit card', icon: CreditCard, note: 'Visa, Mastercard, PayPak' },
  { id: 'Challan', label: 'Bank challan', icon: Landmark, note: 'Print and deposit at bank' },
];

export default function PayNow() {
  const { member } = useAuth();
  const { filesOf, payInstallments } = useData();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const files = filesOf(member.id).filter((f) => f.installments.some((i) => !i.paidDate));

  const [fileId, setFileId] = useState(params.get('file') && files.some((f) => f.id === params.get('file')) ? params.get('file') : files[0]?.id);
  const file = files.find((f) => f.id === fileId);
  const unpaid = useMemo(() => (file ? file.installments.filter((i) => !i.paidDate) : []), [file]);
  const overdue = unpaid.filter((i) => instStatus(i) === 'overdue').length;
  const [count, setCount] = useState(Math.max(1, overdue));
  const [method, setMethod] = useState('JazzCash');
  const [step, setStep] = useState('select'); // select | details | processing | done
  const [mobile, setMobile] = useState(member.phone || '');
  const [card, setCard] = useState({ number: '', exp: '', cvv: '', name: member.name });
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    setCount(Math.max(1, unpaid.filter((i) => instStatus(i) === 'overdue').length));
  }, [fileId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!files.length && step !== 'done') {
    return (
      <>
        <PageHead title="Pay installment" />
        <Empty icon={CheckCircle2} title="Nothing to pay">All your files are fully paid.</Empty>
      </>
    );
  }

  const { sel, principal, fee, total } = totalFor(unpaid, count);

  const goDetails = () => {
    if (!count) return setError('Select at least one installment.');
    setError('');
    if (method === 'Challan') {
      navigate(`/challan/${file.id}?n=${count}`);
      return;
    }
    setStep('details');
  };

  const confirm = (e) => {
    e.preventDefault();
    setError('');
    if (method === 'Card') {
      if (card.number.replace(/\s/g, '').length < 16) return setError('Enter the 16-digit card number.');
      if (!/^\d{2}\/\d{2}$/.test(card.exp)) return setError('Enter expiry as MM/YY.');
      if (card.cvv.length < 3) return setError('Enter the 3-digit CVV.');
    } else {
      if (mobile.replace(/\D/g, '').length !== 11) return setError('Enter your 11-digit mobile number, e.g. 03001234567.');
      if (!otpSent) {
        setOtpSent(true);
        return;
      }
      if (otp.length !== 4) return setError('Enter the 4-digit code. In this demo, any 4 digits work.');
    }
    setStep('processing');
    setTimeout(() => {
      const p = payInstallments({ fileId: file.id, installmentNos: sel.map((i) => i.no), method, recordedBy: 'online' });
      setPayment(p);
      setStep('done');
    }, 1600);
  };

  if (step === 'done' && payment) {
    return (
      <div className="success">
        <CheckCircle2 size={56} />
        <h1>Payment received</h1>
        <p>{fmtPKR(payment.amount + payment.lateFee)} paid through {payment.method}. Receipt number <strong>{payment.receiptNo}</strong>.</p>
        <div className="row-gap">
          <Link className="btn btn-primary" to={`/receipt/${payment.id}`}>View receipt</Link>
          <Link className="btn btn-ghost" to="/member">Back to dashboard</Link>
        </div>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div className="success">
        <Loader2 size={48} className="spin" />
        <h1>Processing payment</h1>
        <p>Confirming with {method}. Keep this page open.</p>
      </div>
    );
  }

  return (
    <>
      <PageHead title="Pay installment" sub="Select installments, choose how to pay, and confirm." />
      <div className="pay-grid">
        <div>
          {step === 'select' && (
            <>
              {files.length > 1 && (
                <section className="panel">
                  <h3 className="panel-title">File</h3>
                  <div className="file-tabs">
                    {files.map((f) => (
                      <button key={f.id} className={f.id === fileId ? 'on' : ''} onClick={() => setFileId(f.id)}>
                        <strong>{f.fileNo}</strong>
                        <span>{f.plotSize}, {f.block}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
              <section className="panel">
                <h3 className="panel-title">Installments</h3>
                <p className="muted small">Installments are paid in order, oldest first.</p>
                <InstallmentPicker unpaid={unpaid} count={count} setCount={setCount} />
              </section>
              <section className="panel">
                <h3 className="panel-title">Payment method</h3>
                <div className="methods">
                  {METHODS.map(({ id, label, icon: Icon, note }) => (
                    <button key={id} type="button" className={`method ${method === id ? 'on' : ''}`} onClick={() => setMethod(id)}>
                      <Icon size={22} />
                      <strong>{label}</strong>
                      <span>{note}</span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {step === 'details' && (
            <form className="panel" onSubmit={confirm}>
              <h3 className="panel-title">{method === 'Card' ? 'Card details' : `${method} account`}</h3>
              {method === 'Card' ? (
                <div className="form-grid">
                  <Field label="Name on card"><input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} /></Field>
                  <Field label="Card number">
                    <input inputMode="numeric" placeholder="4242 4242 4242 4242" value={card.number}
                      onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ') })} />
                  </Field>
                  <Field label="Expiry"><input placeholder="MM/YY" value={card.exp} onChange={(e) => {
                    let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                    if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
                    setCard({ ...card, exp: v });
                  }} /></Field>
                  <Field label="CVV"><input inputMode="numeric" type="password" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></Field>
                </div>
              ) : (
                <div className="form-grid">
                  <Field label="Mobile account number"><input inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value)} disabled={otpSent} /></Field>
                  {otpSent && (
                    <Field label="Verification code" hint={`Sent to ${mobile}. Demo: enter any 4 digits.`}>
                      <input inputMode="numeric" autoFocus value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))} />
                    </Field>
                  )}
                </div>
              )}
              {error && <p className="form-error">{error}</p>}
              <div className="row-gap">
                <button type="button" className="btn btn-ghost" onClick={() => { setStep('select'); setOtpSent(false); setOtp(''); setError(''); }}>Back</button>
                <button type="submit" className="btn btn-primary">
                  {method !== 'Card' && !otpSent ? 'Send code' : `Pay ${fmtPKR(total)}`}
                </button>
              </div>
              <p className="secure"><ShieldCheck size={14} /> Demo mode: no real money is charged.</p>
            </form>
          )}
        </div>

        <aside className="panel summary">
          <h3 className="panel-title">Summary</h3>
          <div className="sum-row"><span>File</span><strong>{file.fileNo}</strong></div>
          <div className="sum-row"><span>Installments</span><strong>{count}</strong></div>
          <div className="sum-row"><span>Amount</span><strong>{fmtPKR(principal)}</strong></div>
          {fee > 0 && <div className="sum-row t-red"><span>Late surcharge</span><strong>{fmtPKR(fee)}</strong></div>}
          <div className="sum-row sum-total"><span>Total</span><strong>{fmtPKR(total)}</strong></div>
          {step === 'select' && (
            <>
              {error && <p className="form-error">{error}</p>}
              <button className="btn btn-primary btn-block" onClick={goDetails} disabled={!count}>
                {method === 'Challan' ? 'Generate challan' : 'Continue'}
              </button>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
