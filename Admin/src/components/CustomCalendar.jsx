import React, { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const CustomCalendar = ({
  value,           // string "YYYY-MM-DD" or Date object
  onChange,        // (dateString: string) => void  — returns "YYYY-MM-DD"
  minDate,          // string "YYYY-MM-DD" or Date object
  maxDate,          // string "YYYY-MM-DD" or Date object
  placeholder = "Select date",
  className = "",
  openDirection = "down", // "up" | "down"
}) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parsed = value ? new Date(value) : null;
  const min = minDate ? new Date(minDate) : null;
  if (min) min.setHours(0, 0, 0, 0);
  const max = maxDate ? new Date(maxDate) : null;
  if (max) max.setHours(0, 0, 0, 0);

  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(parsed ? parsed.getMonth() : today.getMonth());
  const [viewYear, setViewYear] = useState(parsed ? parsed.getFullYear() : today.getFullYear());
  const [tempSelected, setTempSelected] = useState(parsed);
  const [showMonthDrop, setShowMonthDrop] = useState(false);
  const [showYearDrop, setShowYearDrop] = useState(false);

  const containerRef = useRef(null);
  const monthRef = useRef(null);
  const yearRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setShowMonthDrop(false);
        setShowYearDrop(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (monthRef.current && !monthRef.current.contains(e.target)) setShowMonthDrop(false);
      if (yearRef.current && !yearRef.current.contains(e.target)) setShowYearDrop(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Sync when value changes externally
  useEffect(() => {
    const p = value ? new Date(value) : null;
    setTempSelected(p);
    if (p) {
      setViewMonth(p.getMonth());
      setViewYear(p.getFullYear());
    }
  }, [value]);

  const handleOpen = () => {
    const p = value ? new Date(value) : null;
    setTempSelected(p);
    setViewMonth(p ? p.getMonth() : today.getMonth());
    setViewYear(p ? p.getFullYear() : today.getFullYear());
    setOpen(true);
  };

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const buildCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(viewMonth, viewYear);
    const firstDay = getFirstDayOfMonth(viewMonth, viewYear);
    const prevMonthDays = getDaysInMonth(viewMonth === 0 ? 11 : viewMonth - 1, viewMonth === 0 ? viewYear - 1 : viewYear);

    const cells = [];

    // Previous month trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ day: prevMonthDays - i, current: false });
    }
    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, current: true });
    }
    // Next month leading days
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, current: false });
    }
    return cells;
  };

  const isSelected = (day, isCurrent) => {
    if (!tempSelected || !isCurrent) return false;
    return tempSelected.getDate() === day &&
      tempSelected.getMonth() === viewMonth &&
      tempSelected.getFullYear() === viewYear;
  };

  const isToday = (day, isCurrent) => {
    if (!isCurrent) return false;
    return today.getDate() === day &&
      today.getMonth() === viewMonth &&
      today.getFullYear() === viewYear;
  };

  const isDisabled = (day, isCurrent) => {
    if (!isCurrent) return false;
    const date = new Date(viewYear, viewMonth, day);
    if (min && date < min) return true;
    if (max && date > max) return true;
    return false;
  };

  const handleDayClick = (day, isCurrent) => {
    if (!isCurrent || isDisabled(day, isCurrent)) return;
    setTempSelected(new Date(viewYear, viewMonth, day));
  };

  const handleConfirm = () => {
    if (tempSelected) {
      const y = tempSelected.getFullYear();
      const m = String(tempSelected.getMonth() + 1).padStart(2, "0");
      const d = String(tempSelected.getDate()).padStart(2, "0");
      onChange(`${y}-${m}-${d}`);
    }
    setOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const formatDisplay = () => {
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "";
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  };

  const startYear = min ? min.getFullYear() : 1900;
  const endYear = max ? max.getFullYear() : today.getFullYear() + 20;
  const yearRange = [];
  for (let y = startYear; y <= endYear; y++) {
    yearRange.push(y);
  }

  const popoverPosition = openDirection === "up"
    ? "bottom-full mb-2"
    : "top-full mt-2";

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Input */}
      <button
        type="button"
        onClick={handleOpen}
        className="w-full flex items-center justify-between rounded-lg border border-[#593004]/50 bg-white px-3 py-2 text-sm sm:text-base text-left cursor-pointer hover:border-[#593004] focus:outline-none focus:ring-1 focus:ring-[#593004] transition-all"
      >
        <span className={value ? "text-gray-800" : "text-gray-400"}>
          {formatDisplay() || placeholder}
        </span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 ml-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {/* Calendar Popover */}
      {open && (
        <div className={`absolute ${popoverPosition} left-0 z-[100] w-[320px] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden`}
          style={{ animation: "fadeInScale 0.15s ease-out" }}>

          {/* Month/Year Selectors */}
          <div className="flex items-center justify-center gap-3 pt-4 pb-3 px-4">
            {/* Month Dropdown */}
            <div ref={monthRef} className="relative">
              <button
                type="button"
                onClick={() => { setShowMonthDrop(!showMonthDrop); setShowYearDrop(false); }}
                className="flex items-center gap-1 px-4 py-1.5 bg-gray-100 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                {MONTHS[viewMonth]}
                <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
              </button>
              {showMonthDrop && (
                <div className="absolute top-full mt-1 left-0 w-40 bg-white rounded-xl shadow-xl border border-gray-100 max-h-48 overflow-y-auto z-[110] py-1">
                  {MONTHS.map((m, i) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => { setViewMonth(i); setShowMonthDrop(false); }}
                      className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${i === viewMonth ? "bg-[#FDF8F2] text-[#593004] font-semibold" : "text-gray-600 hover:bg-gray-50"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Year Dropdown */}
            <div ref={yearRef} className="relative">
              <button
                type="button"
                onClick={() => { setShowYearDrop(!showYearDrop); setShowMonthDrop(false); }}
                className="flex items-center gap-1 px-4 py-1.5 bg-gray-100 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                {viewYear}
                <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
              </button>
              {showYearDrop && (
                <div className="absolute top-full mt-1 right-0 w-24 bg-white rounded-xl shadow-xl border border-gray-100 max-h-48 overflow-y-auto z-[110] py-1">
                  {yearRange.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => { setViewYear(y); setShowYearDrop(false); }}
                      className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${y === viewYear ? "bg-[#FDF8F2] text-[#593004] font-semibold" : "text-gray-600 hover:bg-gray-50"}`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="mx-4 border-t border-gray-100"></div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 px-4 pt-3 pb-1">
            {DAYS.map((d) => (
              <div key={d} className="text-center text-[11px] font-semibold text-gray-400 tracking-wide">
                {d}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 px-4 pb-3">
            {buildCalendarGrid().map((cell, idx) => {
              const selected = isSelected(cell.day, cell.current);
              const todayMark = isToday(cell.day, cell.current);
              const disabled = isDisabled(cell.day, cell.current);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleDayClick(cell.day, cell.current)}
                  disabled={!cell.current || disabled}
                  className={`
                    relative w-9 h-9 mx-auto flex items-center justify-center rounded-full text-sm transition-all cursor-pointer
                    ${!cell.current || disabled
                      ? "text-gray-300 cursor-default"
                      : selected
                        ? "bg-[#593004] text-[#FFC107] font-bold shadow-md"
                        : todayMark
                          ? "bg-[#FDF8F2] text-[#593004] font-semibold ring-1 ring-[#593004]/40"
                          : "text-gray-700 hover:bg-gray-100"
                    }
                  `}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-between px-4 pb-4 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-1.5 rounded-full text-sm font-medium text-rose-500 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-5 py-1.5 rounded-full text-sm font-medium text-[#FFC107] bg-[#593004] hover:bg-[#422303] shadow-sm transition-colors cursor-pointer"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* Animation keyframes */}
      <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default CustomCalendar;
