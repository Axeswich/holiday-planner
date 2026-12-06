import { useState, useEffect, useMemo } from "react";
import { BrowserRouter, Routes, Route, NavLink, Outlet } from "react-router";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  groupHolidaysByMonth,
  computeBreakSequences,
  isWeekendISO,
} from "./utils/dateHelpers";
import ControlsBar from "./components/ControlsBar";
import MonthCalendarGrid from "./components/MonthCalendarGrid";
import LeaveManager from "./components/LeaveManager";
import BreakSequences from "./components/BreakSequences";
import "./App.css";

function Layout({
  countries,
  country,
  onCountryChange,
  year,
  onYearChange,
  stats,
  loading,
  error,
}) {
  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand">
          <h1>Holiday & Break Planner</h1>
          <p>Sărbători legale (Nager.Date) + zile de concediu locale</p>
        </div>

        <nav className="main-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Calendar & Luni
          </NavLink>
          <NavLink to="/concediu" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Concediu & Notițe ({stats.totalLeaves})
          </NavLink>
          <NavLink to="/punti" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Punți & Vacanțe ({stats.sequenceCount})
          </NavLink>
        </nav>
      </header>

      <ControlsBar
        countries={countries}
        country={country}
        onCountryChange={onCountryChange}
        year={year}
        onYearChange={onYearChange}
        stats={stats}
        loading={loading}
      />

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <main className="main-content">
        {loading ? (
          <div className="loading-box">Se încarcă sărbătorile legale...</div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [countries, setCountries] = useState([]);
  const [country, setCountry] = useState("RO");
  const [year, setYear] = useState(2026);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [leaveDays, setLeaveDays] = useLocalStorage("holiday-planner-leaves", []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCountries() {
      try {
        const res = await fetch("https://date.nager.at/api/v3/AvailableCountries", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        data.sort((a, b) => a.name.localeCompare(b.name));
        setCountries(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Nu am putut încărca lista de țări din Nager.Date API.");
        }
      }
    }

    fetchCountries();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchHolidays() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`,
          { signal: controller.signal }
        );

        if (res.status === 204) {
          setHolidays([]);
          return;
        }
        if (!res.ok) {
          throw new Error(`Nu există date disponibile (cod ${res.status}).`);
        }

        const data = await res.json();
        setHolidays(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(`Eroare la încărcarea sărbătorilor: ${err.message}`);
          setHolidays([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchHolidays();
    return () => controller.abort();
  }, [country, year]);

  const holidaysByDate = useMemo(() => {
    const map = new Map();
    holidays.forEach((h) => {
      const list = map.get(h.date) || [];
      list.push(h);
      map.set(h.date, list);
    });
    return map;
  }, [holidays]);

  const holidaysByMonth = useMemo(() => groupHolidaysByMonth(holidays), [holidays]);

  const yearLeaves = useMemo(() => {
    const prefix = `${year}-`;
    return leaveDays
      .filter((item) => item.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [leaveDays, year]);

  const leaveByDate = useMemo(() => {
    const map = new Map();
    yearLeaves.forEach((item) => map.set(item.date, item));
    return map;
  }, [yearLeaves]);

  const { sequences, highlightedDates } = useMemo(
    () => computeBreakSequences(year, holidaysByDate, leaveByDate),
    [year, holidaysByDate, leaveByDate]
  );

  const stats = useMemo(() => {
    const uniqueHolidayDates = Array.from(holidaysByDate.keys());
    const weekdayHolidays = uniqueHolidayDates.filter((d) => !isWeekendISO(d)).length;
    const longestBreak = sequences.reduce((max, s) => Math.max(max, s.totalDays), 0);

    return {
      totalHolidays: uniqueHolidayDates.length,
      weekdayHolidays,
      totalLeaves: yearLeaves.length,
      sequenceCount: sequences.length,
      longestBreak,
    };
  }, [holidaysByDate, yearLeaves, sequences]);

  const handleSaveLeave = (date, note) => {
    setLeaveDays((prev) => {
      const exists = prev.some((item) => item.date === date);
      if (exists) {
        return prev.map((item) => (item.date === date ? { ...item, note } : item));
      }
      return [...prev, { date, note }];
    });
  };

  const handleAddLeaveRange = (dates, note) => {
    setLeaveDays((prev) => {
      const map = new Map(prev.map((item) => [item.date, item]));
      dates.forEach((date) => {
        map.set(date, { date, note });
      });
      return Array.from(map.values());
    });
  };

  const handleRemoveLeave = (date) => {
    setLeaveDays((prev) => prev.filter((item) => item.date !== date));
  };

  const handleClearYearLeaves = (targetYear) => {
    const prefix = `${targetYear}-`;
    setLeaveDays((prev) => prev.filter((item) => !item.date.startsWith(prefix)));
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Layout
              countries={countries}
              country={country}
              onCountryChange={setCountry}
              year={year}
              onYearChange={setYear}
              stats={stats}
              loading={loading}
              error={error}
            />
          }
        >
          <Route
            index
            element={
              <MonthCalendarGrid
                year={year}
                holidaysByMonth={holidaysByMonth}
                holidaysByDate={holidaysByDate}
                leaveByDate={leaveByDate}
                highlightedDates={highlightedDates}
                onSaveLeave={handleSaveLeave}
                onRemoveLeave={handleRemoveLeave}
              />
            }
          />
          <Route
            path="concediu"
            element={
              <LeaveManager
                year={year}
                yearLeaves={yearLeaves}
                holidaysByDate={holidaysByDate}
                onAddLeaveRange={handleAddLeaveRange}
                onRemoveLeave={handleRemoveLeave}
                onClearYearLeaves={handleClearYearLeaves}
              />
            }
          />
          <Route
            path="punti"
            element={<BreakSequences year={year} sequences={sequences} />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}