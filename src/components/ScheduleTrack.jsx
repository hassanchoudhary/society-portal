import { fmtDate, fmtPKR, instStatus, STATUS_LABEL } from '../utils';

// Har installment ek "plot" ki tarah – paid, due, overdue, upcoming
export default function ScheduleTrack({ installments, compact }) {
  return (
    <div className={`track ${compact ? 'track-compact' : ''}`} role="img" aria-label="Installment progress">
      {installments.map((i) => {
        const s = instStatus(i);
        return (
          <span
            key={i.no}
            className={`track-cell cell-${s}`}
            title={`${i.label} · ${fmtPKR(i.amount)} · ${fmtDate(i.dueDate)} · ${STATUS_LABEL[s]}`}
          />
        );
      })}
    </div>
  );
}

export function TrackLegend() {
  return (
    <div className="legend">
      {['paid', 'due', 'overdue', 'upcoming'].map((s) => (
        <span key={s}>
          <i className={`track-cell cell-${s}`} /> {STATUS_LABEL[s]}
        </span>
      ))}
    </div>
  );
}
