export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
  
  
export const WEEKDAY_NAMES = [
    "Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"
  ];
  
  
export const WEEKDAY_SHORT_MON_FIRST = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];
  
  
export function parseISODate(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  
  
export function toISODate(year, monthIndex, day) {
    const m = String(monthIndex + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  }
  
  
export function getDayOfWeekName(isoDate) {
    return WEEKDAY_NAMES[parseISODate(isoDate).getDay()];
  }
  
  
export function isWeekendISO(isoDate) {
    const day = parseISODate(isoDate).getDay();
    return day === 0 || day === 6;
  }
  
export function formatReadableDate(isoDate) {
    const date = parseISODate(isoDate);
    const dayName = WEEKDAY_NAMES[date.getDay()];
    const monthShort = MONTH_NAMES[date.getMonth()].slice(0, 3);
    return `${dayName}, ${date.getDate()} ${monthShort}`;
  }
  
export function getMonthCells(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const leadingEmpty = (firstDay.getDay() + 6) % 7; 
  
    const cells = [];
    for (let i = 0; i < leadingEmpty; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(toISODate(year, monthIndex, day));
    }
    return cells;
  }
  
export function groupHolidaysByMonth(holidays) {
    const grouped = Array.from({ length: 12 }, () => []);
    holidays.forEach((holiday) => {
      const date = parseISODate(holiday.date);
      const monthIndex = date.getMonth();
      grouped[monthIndex].push({
        ...holiday,
        dayOfWeek: WEEKDAY_NAMES[date.getDay()],
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
      });
    });
    return grouped;
  }
  
export function expandDateRange(startIso, endIso, skipWeekends = true) {
    if (!startIso) return [];
    const end = endIso && endIso >= startIso ? endIso : startIso;
  
    const dates = [];
    const current = parseISODate(startIso);
    const last = parseISODate(end);
    let safetyCounter = 0;
  
    while (current <= last && safetyCounter < 60) {
      const iso = toISODate(current.getFullYear(), current.getMonth(), current.getDate());
      const weekend = current.getDay() === 0 || current.getDay() === 6;
  
      if (!skipWeekends || !weekend) {
        dates.push(iso);
      }
  
      current.setDate(current.getDate() + 1);
      safetyCounter++;
    }
  
    return dates;
  }
  
export function computeBreakSequences(year, holidaysByDate, leaveByDate) {
    const sequences = [];
    let currentRun = [];
  
    const flushRun = () => {
      if (currentRun.length >= 3) {
        const holidayCount = currentRun.filter((d) => d.isHoliday).length;
        const leaveCount = currentRun.filter((d) => d.isLeave).length;
        const weekendCount = currentRun.filter((d) => d.isWeekend).length;
  
        if (holidayCount > 0 || leaveCount > 0) {
          sequences.push({
            id: `${currentRun[0].date}_${currentRun[currentRun.length - 1].date}`,
            startDate: currentRun[0].date,
            endDate: currentRun[currentRun.length - 1].date,
            totalDays: currentRun.length,
            holidayCount,
            leaveCount,
            weekendCount,
            connectsLeaveAndHoliday: holidayCount > 0 && leaveCount > 0,
            days: currentRun,
          });
        }
      }
      currentRun = [];
    };
  
    for (let month = 0; month < 12; month++) {
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = toISODate(year, month, day);
        const isWeekend = isWeekendISO(iso);
        const dayHolidays = holidaysByDate.get(iso) || [];
        const isHoliday = dayHolidays.length > 0;
        const leaveEntry = leaveByDate.get(iso) || null;
        const isLeave = Boolean(leaveEntry);
  
        if (isWeekend || isHoliday || isLeave) {
          currentRun.push({
            date: iso,
            isWeekend,
            isHoliday,
            isLeave,
            holidays: dayHolidays,
            leaveNote: leaveEntry?.note || "",
          });
        } else {
          flushRun();
        }
      }
    }
    flushRun();
  
    const highlightedDates = new Set();
    sequences.forEach((seq) => {
      seq.days.forEach((d) => highlightedDates.add(d.date));
    });
  
    return { sequences, highlightedDates };
  }