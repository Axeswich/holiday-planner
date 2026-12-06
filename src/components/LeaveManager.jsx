import { useState } from "react";
import {
  expandDateRange,
  formatReadableDate,
  isWeekendISO,
} from "../utils/dateHelpers";

export default function LeaveManager({
  year,
  yearLeaves,
  holidaysByDate,
  onAddLeaveRange,
  onRemoveLeave,
  onClearYearLeaves,
}) {
  const [startDate, setStartDate] = useState(`${year}-05-04`);
  const [endDate, setEndDate] = useState("");
  const [note, setNote] = useState("");
  const [skipWeekends, setSkipWeekends] = useState(true);
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate) return;

    const datesToAdd = expandDateRange(startDate, endDate || startDate, skipWeekends);
    if (datesToAdd.length === 0) {
      setFeedback("Intervalul ales conține doar zile de weekend (debifează opțiunea dacă vrei să le incluzi).");
      return;
    }

    onAddLeaveRange(datesToAdd, note.trim());
    setFeedback(`Au fost salvate ${datesToAdd.length} zile de concediu.`);
    setEndDate("");
    setNote("");
  };

  return (
    <div className="leave-page">
      <section className="card">
        <h2>Adaugă zile de concediu și notițe</h2>
        <p className="muted-text">
          Datele sunt salvate local în browser (<code>localStorage</code>) și sunt combinate automat cu sărbătorile legale din calendar.
        </p>

        <form onSubmit={handleSubmit} className="leave-form">
          <div className="form-row">
            <label className="control-field">
              <span>De la data *</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </label>

            <label className="control-field">
              <span>Până la data (opțional, pentru interval)</span>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>

          <label className="control-field">
            <span>Notiță personală</span>
            <input
              type="text"
              placeholder="Ex: Punte de 1 Mai, Vacanță la munte, Rezolvat acte..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>

          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={skipWeekends}
              onChange={(e) => setSkipWeekends(e.target.checked)}
            />
            Sari automat peste zilele de weekend când adaugi un interval
          </label>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Salvează în concediu
            </button>
            {feedback && <span className="feedback-text">{feedback}</span>}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-header-row">
          <h2>Zilele tale de concediu din {year} ({yearLeaves.length})</h2>
          {yearLeaves.length > 0 && (
            <button
              type="button"
              className="btn-danger"
              onClick={() => onClearYearLeaves(year)}
            >
              Șterge tot din {year}
            </button>
          )}
        </div>

        {yearLeaves.length === 0 ? (
          <p className="muted-text">
            Nu ai adăugat încă zile de concediu pentru anul {year}. Poți folosi formularul de mai sus sau poți da click direct pe o zi din pagina Calendar.
          </p>
        ) : (
          <ul className="leave-list">
            {yearLeaves.map((item) => {
              const overlapHolidays = holidaysByDate.get(item.date) || [];
              const weekend = isWeekendISO(item.date);

              return (
                <li key={item.date} className="leave-item">
                  <div>
                    <strong>{formatReadableDate(item.date)}</strong>{" "}
                    <span className="muted-text">({item.date})</span>
                    <div className="leave-note">
                      {item.note ? item.note : <em>Fără notiță</em>}
                    </div>
                    {overlapHolidays.length > 0 && (
                      <span className="tag tag-holiday">
                        Atenție: coincide cu {overlapHolidays[0].localName || overlapHolidays[0].name}
                      </span>
                    )}
                    {weekend && (
                      <span className="tag tag-weekend">Cade în weekend</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onRemoveLeave(item.date)}
                  >
                    Șterge
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}