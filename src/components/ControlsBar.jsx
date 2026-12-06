const AVAILABLE_YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

export default function ControlsBar({
  countries,
  country,
  onCountryChange,
  year,
  onYearChange,
  stats,
  loading,
}) {
  return (
    <section className="controls-bar">
      <div className="controls-inputs">
        <label className="control-field">
          <span>Țară</span>
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            disabled={countries.length === 0}
          >
            {countries.length === 0 ? (
              <option value={country}>Se încarcă țările...</option>
            ) : (
              countries.map((c) => (
                <option key={c.countryCode} value={c.countryCode}>
                  {c.name} ({c.countryCode})
                </option>
              ))
            )}
          </select>
        </label>

        <label className="control-field">
          <span>An</span>
          <select
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
          >
            {AVAILABLE_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="stats-strip">
        <div className="stat-pill">
          <strong>{loading ? "..." : stats.totalHolidays}</strong>
          <span>Sărbători ({stats.weekdayHolidays} în cursul săptămânii)</span>
        </div>
        <div className="stat-pill stat-leave">
          <strong>{stats.totalLeaves}</strong>
          <span>Zile concediu ({year})</span>
        </div>
        <div className="stat-pill stat-break">
          <strong>{stats.sequenceCount}</strong>
          <span>
            Secvențe libere {stats.longestBreak > 0 ? `(max ${stats.longestBreak} zile)` : ""}
          </span>
        </div>
      </div>
    </section>
  );
}