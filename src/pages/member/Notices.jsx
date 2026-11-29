import { Bell } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Empty, PageHead } from '../../components/UI';
import { fmtDate } from '../../utils';

export default function MemberNotices() {
  const { db } = useData();
  return (
    <>
      <PageHead title="Notices" sub="Announcements from the site office." />
      {db.notices.length === 0 && <Empty icon={Bell} title="No notices right now" />}
      <div className="notices">
        {db.notices.map((n) => (
          <article key={n.id} className={`panel notice ${n.important ? 'important' : ''}`}>
            <div className="notice-top">
              <h3>{n.title}</h3>
              {n.important && <span className="pill pill-overdue">Important</span>}
            </div>
            <p>{n.body}</p>
            <span className="muted small">{fmtDate(n.date)}</span>
          </article>
        ))}
      </div>
    </>
  );
}
