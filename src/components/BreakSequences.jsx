import { formatReadableDate } from "../utils/dateHelpers";

export default function BreakSequences({ year, sequences }) {
  if (sequences.length === 0) {
    return (
      <section className="card">
        <h2>Secvențe & Punți ({year})</h2>
        <p className="muted-text">
          Nu există încă secvențe de cel puțin 3 zile consecutive libere pentru selecția curentă. Încearcă să adaugi o zi de concediu lângă o sărbătoare legală sau un weekend.
        </p>
      </section>
    );
  }

  return (
    <div className="sequences-page">
      <div className="sequences-intro">
        <h2>Secvențe libere detectate în {year} ({sequences.length})</h2>
        <p className="muted-text">
          Sunt evidențiate toate intervalele continue de minim 3 zile care leagă weekend-uri, sărbători legale și zilele tale de concediu.
        </p>
      </div>

      <div className="sequences-list">
        {sequences.map((seq) => {
          const holidayNames = seq.days
            .flatMap((d) => d.holidays.map((h) => h.localName || h.name));
          const notes = seq.days
            .filter((d) => d.leaveNote)
            .map((d) => `${d.date}: ${d.leaveNote}`);

          return (
            <article
              key={seq.id}
              className={`sequence-card ${seq.connectsLeaveAndHoliday ? "is-bridge" : ""}`}
            >
              <header className="sequence-header">
                <div>
                  <h3>
                    {formatReadableDate(seq.startDate)} → {formatReadableDate(seq.endDate)}
                  </h3>
                  <div className="sequence-tags">
                    {seq.connectsLeaveAndHoliday ? (
                      <span className="tag tag-sequence">Punte (Sărbătoare + Concediu)</span>
                    ) : seq.leaveCount > 0 ? (
                      <span className="tag tag-leave">Concediu + Weekend</span>
                    ) : (
                      <span className="tag tag-holiday">Weekend prelungit (Sărbătoare)</span>
                    )}
                  </div>
                </div>

                <div className="sequence-total">
                  <strong>{seq.totalDays}</strong>
                  <span>zile libere</span>
                </div>
              </header>

              <div className="sequence-strip">
                {seq.days.map((d) => {
                  const typeClass = d.isHoliday
                    ? "chip-holiday"
                    : d.isLeave
                    ? "chip-leave"
                    : "chip-weekend";
                  const label = d.isHoliday
                    ? "Sărbătoare"
                    : d.isLeave
                    ? "Concediu"
                    : "Weekend";

                  return (
                    <div key={d.date} className={`day-chip ${typeClass}`}>
                      <span className="chip-date">{formatReadableDate(d.date)}</span>
                      <span className="chip-type">{label}</span>
                    </div>
                  );
                })}
              </div>

              <footer className="sequence-footer">
                <div className="breakdown">
                  <span>Sărbători: <strong>{seq.holidayCount}</strong></span>
                  <span>Concediu consumat: <strong>{seq.leaveCount}</strong></span>
                  <span>Zile weekend: <strong>{seq.weekendCount}</strong></span>
                </div>

                {holidayNames.length > 0 && (
                  <p className="detail-line">
                    <strong>Sărbători incluse:</strong> {holidayNames.join(", ")}
                  </p>
                )}

                {notes.length > 0 && (
                  <p className="detail-line">
                    <strong>Notițele tale:</strong> {notes.join(" | ")}
                  </p>
                )}
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}