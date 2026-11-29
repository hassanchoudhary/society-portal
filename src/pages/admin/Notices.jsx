import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Field, PageHead } from '../../components/UI';
import { fmtDate } from '../../utils';

export default function AdminNotices() {
  const { db, addNotice, deleteNotice } = useData();
  const [n, setN] = useState({ title: '', body: '', important: false });

  const submit = (e) => {
    e.preventDefault();
    if (!n.title.trim() || !n.body.trim()) return;
    addNotice(n);
    setN({ title: '', body: '', important: false });
  };

  return (
    <>
      <PageHead title="Notices" sub="Members see these on their dashboard." />
      <div className="two-col">
        <form className="panel form-grid one" onSubmit={submit}>
          <h3 className="panel-title">Post a notice</h3>
          <Field label="Title"><input value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} required /></Field>
          <Field label="Message"><textarea rows={5} value={n.body} onChange={(e) => setN({ ...n, body: e.target.value })} required /></Field>
          <label className="check"><input type="checkbox" checked={n.important} onChange={(e) => setN({ ...n, important: e.target.checked })} /> Mark as important</label>
          <div><button className="btn btn-primary">Post notice</button></div>
        </form>
        <section className="panel">
          <h3 className="panel-title">Posted</h3>
          {db.notices.length === 0 && <p className="muted">No notices posted.</p>}
          {db.notices.map((x) => (
            <div key={x.id} className="notice-row with-action">
              <div>
                <strong>{x.title}</strong> {x.important && <span className="pill pill-overdue">Important</span>}
                <p>{x.body}</p>
                <span className="muted small">{fmtDate(x.date)}</span>
              </div>
              <button className="icon-btn" aria-label={`Delete ${x.title}`} onClick={() => window.confirm('Delete this notice?') && deleteNotice(x.id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
