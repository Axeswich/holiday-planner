import { useState } from "react";
import {
  MONTH_NAMES,
  WEEKDAY_SHORT_MON_FIRST,
  getMonthCells,
  isWeekendISO,
  formatReadableDate,
} from "../utils/dateHelpers";

export default function MonthCalendarGrid({
  year,
  holidaysByMonth,
  holidaysByDate,
  leaveByDate,
  highlightedDates,
  onSaveLeave,
  onRemoveLeave,
}) {
  const [onlyActiveMonths, setOnlyActiveMonths] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [quickNote, setQuickNote] = useState("");

  const handleDayClick = (isoDate) => {
    setSelectedDate(isoDate);
    const existing = leaveByDate.get(isoDate);
    setQuickNote(existing ? existing.note : "");
  };

  const handleQuickSave = (e) => {
    e.preventDefault();
    if (!selectedDate) return;
    onSaveLeave(selectedDate, quickNote.trim());
    setSelectedDate(null);
    setQuickNote("");
  };

  const handleQuickDelete = () => {
    if (!selectedDate) return;
    onRemoveLeave(selectedDate);
    setSelectedDate(null);
    setQuickNote("");
  };

  const selectedHolidays = selectedDate ? holidaysByDate.get(selectedDate) || [] : [];
  const selectedLeave = selectedDate ? leaveByDate.get(selectedDate) : null;

  return (
    <div className="calendar-page">
      <div className="calendar-toolbar">
        <div className="legend">
          <span className="legend-item"><i className="dot dot-holiday" /> Sărbătoare legală</span>
          <span className="legend-item"><i className="dot dot-leave" /> Concediu personal</span>
          <span className="legend-item"><i className="dot dot-weekend" /> Weekend</span>
          <span className="legend-item"><i className="dot dot-sequence" /> Parte dintr-o punte (3+ zile)</span>
        </div>

        <label className="checkbox-inline">
          <input
            type="checkbox"
            checked={onlyActiveMonths}
            onChange={(e) => setOnlyActiveMonths(e.target.checked)}
          />
          Arată doar lunile cu sărbători sau concediu
        </label>
      </div>

      {selectedDate && (
        <div className="quick-editor">
          <div className="quick-editor-header">
            <div>
              <strong>{formatReadableDate(selectedDate)} ({selectedDate})</strong>
              {selectedHolidays.length > 0 && (
                <span className="tag tag-holiday">
                  Sărbătoare: {selectedHolidays.map((h) => h.localName || h.name).join(", ")}
                </span>
              )}
              {highlightedDates.has(selectedDate) && (
                <span className="tag tag-sequence">Inclusă în secvență liberă</span>
              )}
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setSelectedDate(null)}
            >
              Închide
            </button>
          </div>

          <form onSubmit={handleQuickSave} className="quick-editor-form">
            <input
              type="text"
              placeholder="Notiță opțională pentru ziua de concediu (ex: Punte 1 Mai, City break)"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              {selectedLeave ? "Actualizează concediul" : "Marchează zi de concediu"}
            </button>
            {selectedLeave && (
              <button
                type="button"
                className="btn-danger"
                onClick={handleQuickDelete}
              >
                Elimină concediul
              </button>
            )}
          </form>
        </div>
      )}

      <div className="months-grid">
        {MONTH_NAMES.map((monthName, monthIndex) => {
          const monthHolidays = holidaysByMonth[monthIndex];
          const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
          const monthLeaves = Array.from(leaveByDate.values()).filter((l) =>
            l.date.startsWith(monthPrefix)
          );

          if (onlyActiveMonths && monthHolidays.length === 0 && monthLeaves.length === 0) {
            return null;
          }

          const cells = getMonthCells(year, monthIndex);

          return (
            <article key={monthName} className="month-card">
              <header className="month-card-header">
                <h3>{monthName} {year}</h3>
                <div className="month-badges">
                  {monthHolidays.length > 0 && (
                    <span className="badge badge-holiday">{monthHolidays.length} sărb.</span>
                  )}
                  {monthLeaves.length > 0 && (
                    <span className="badge badge-leave">{monthLeaves.length} conc.</span>
                  )}
                </div>
              </header>

              <div className="calendar-weekdays">
                {WEEKDAY_SHORT_MON_FIRST.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>

              <div className="calendar-days">
                {cells.map((isoDate, idx) => {
                  if (!isoDate) {
                    return <div key={`empty-${idx}`} className="day-cell empty" />;
                  }

                  const dayNumber = Number(isoDate.split("-")[2]);
                  const isWeekend = isWeekendISO(isoDate);
                  const dayHolidays = holidaysByDate.get(isoDate) || [];
                  const isHoliday = dayHolidays.length > 0;
                  const leaveEntry = leaveByDate.get(isoDate);
                  const isLeave = Boolean(leaveEntry);
                  const inSequence = highlightedDates.has(isoDate);
                  const isSelected = selectedDate === isoDate;

                  const classes = ["day-cell"];
                  if (isWeekend) classes.push("is-weekend");
                  if (isHoliday) classes.push("is-holiday");
                  if (isLeave) classes.push("is-leave");
                  if (inSequence) classes.push("in-sequence");
                  if (isSelected) classes.push("is-selected");

                  const tooltipParts = [formatReadableDate(isoDate)];
                  if (isHoliday) {
                    tooltipParts.push(
                      `Sărbătoare: ${dayHolidays.map((h) => h.localName || h.name).join(" / ")}`
                    );
                  }
                  if (isLeave) {
                    tooltipParts.push(
                      leaveEntry.note ? `Concediu: ${leaveEntry.note}` : "Zi de concediu"
                    );
                  }

                  return (
                    <button
                      key={isoDate}
                      type="button"
                      className={classes.join(" ")}
                      title={tooltipParts.join(" • ")}
                      onClick={() => handleDayClick(isoDate)}
                    >
                      {dayNumber}
                    </button>
                  );
                })}
              </div>

              <div className="month-events">
                {monthHolidays.length === 0 && monthLeaves.length === 0 ? (
                  <p className="muted-text">Nicio sărbătoare legală în această lună.</p>
                ) : (
                  <ul>
                    {monthHolidays.map((h, i) => (
                      <li key={`${h.date}-${i}`} className="event-holiday">
                        <span className="event-date">
                          {Number(h.date.split("-")[2])} ({h.dayOfWeek})
                        </span>
                        <span className="event-title">{h.localName || h.name}</span>
                      </li>
                    ))}
                    {monthLeaves.map((l) => (
                      <li key={l.date} className="event-leave">
                        <span className="event-date">
                          {Number(l.date.split("-")[2])} (Concediu)
                        </span>
                        <span className="event-title">
                          {l.note || "Zi liberă personală"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}