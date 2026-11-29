import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SOCIETY } from '../config';
import PlotMark from '../components/PlotMark';

// Login page ke left side par society ka "plot map"
function PlotMap() {
  const cells = [];
  const pattern = 'PPPXPPPRPPXPPPPPRPPPXPPPRPPPPXPPPPPRPXPPPPPPPRPPPPXPPP';
  let k = 0;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 9; c++) {
      const t = pattern[k++ % pattern.length];
      const x = 8 + c * 44 + (c >= 4 ? 18 : 0);
      const y = 8 + r * 34 + (r >= 3 ? 18 : 0);
      cells.push(
        <rect key={`${r}-${c}`} x={x} y={y} width="38" height="28" rx="3"
          className={t === 'X' ? 'pm-sold' : t === 'R' ? 'pm-reserved' : 'pm-plot'} />
      );
    }
  }
  return (
    <svg viewBox="0 0 430 240" className="plotmap" aria-hidden="true">
      {cells}
      <circle cx="187" cy="113" r="16" className="pm-park" />
    </svg>
  );
}

export default function Login() {
  const { loginMember, loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('member');
  const [id, setId] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');
    const r = mode === 'member' ? loginMember(id, pass) : loginAdmin(id, pass);
    if (!r.ok) return setError(r.error);
    navigate(mode === 'member' ? '/member' : '/admin');
  };

  const fill = (i, p, m) => {
    setMode(m);
    setId(i);
    setPass(p);
    setError('');
  };

  return (
    <div className="login">
      <section className="login-art">
        <div className="login-brand">
          <PlotMark size={42} />
          <div>
            <strong>{SOCIETY.name}</strong>
            <span>{SOCIETY.address}</span>
          </div>
        </div>
        <PlotMap />
        <h2>Your file, your plot, every installment in one place.</h2>
        <p>Check your schedule, pay online through JazzCash, Easypaisa or card, and download receipts any time.</p>
      </section>

      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <h1>Sign in</h1>
          <div className="seg" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'member'} className={mode === 'member' ? 'on' : ''} onClick={() => { setMode('member'); setError(''); }}>
              Member
            </button>
            <button type="button" role="tab" aria-selected={mode === 'admin'} className={mode === 'admin' ? 'on' : ''} onClick={() => { setMode('admin'); setError(''); }}>
              Site office
            </button>
          </div>

          <label className="field">
            <span className="field-label">{mode === 'member' ? 'CNIC or file number' : 'Username'}</span>
            <input value={id} onChange={(e) => setId(e.target.value)} placeholder={mode === 'member' ? '35401-1234567-1 or GVR-1001' : 'admin'} autoComplete="username" required />
          </label>
          <label className="field">
            <span className="field-label">Password</span>
            <div className="input-icon">
              <input type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" required />
              <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit">Sign in</button>

          <div className="demo">
            <p>Demo accounts (tap to fill)</p>
            <button type="button" onClick={() => fill('35401-1234567-1', '123456', 'member')}>
              <strong>Ahmed Raza</strong> <span>2 files, all clear</span>
            </button>
            <button type="button" onClick={() => fill('GVR-1004', '123456', 'member')}>
              <strong>Usman Ali</strong> <span>overdue installments</span>
            </button>
            <button type="button" onClick={() => fill('admin', 'admin123', 'admin')}>
              <strong>Site office</strong> <span>admin panel</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
