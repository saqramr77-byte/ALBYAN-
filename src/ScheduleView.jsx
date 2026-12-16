import React, { useState, useEffect, useRef, useMemo } from "react";
import { analyzeScheduleConflictsAndMetrics } from "../data/initialData";

const DAYS_OPTIONS = [
  { ar: "السبت", en: "Saturday", date: "12-12-2026" },
  { ar: "الأحد", en: "Sunday", date: "13-12-2026" },
  { ar: "الإثنين", en: "Monday", date: "14-12-2026" },
  { ar: "الثلاثاء", en: "Tuesday", date: "15-12-2026" },
  { ar: "الأربعاء", en: "Wednesday", date: "16-12-2026" },
  { ar: "الخميس", en: "Thursday", date: "17-12-2026" }
];

const SLOTS = [
  { hour: 8, label: "8:00 ص", labelEn: "8:00 AM", isBreak: false },
  { hour: 9, label: "9:00 ص", labelEn: "9:00 AM", isBreak: false },
  { hour: 10, label: "10:00 ص", labelEn: "10:00 AM", isBreak: false },
  { hour: 11, label: "11:00 ص", labelEn: "11:00 AM", isBreak: false },
  { hour: 12, label: "12:00 م", labelEn: "12:00 PM", isBreak: false },
  { hour: 13, label: "1:00 م", labelEn: "1:00 PM", isBreak: false },
  { hour: 14, label: "2:00 م", labelEn: "2:00 PM", isBreak: true },
  { hour: 15, label: "3:00 م", labelEn: "3:00 PM", isBreak: true },
  { hour: 16, label: "4:00 م", labelEn: "4:00 PM", isBreak: false }
];

const PROGRAM_OPTIONS = [
  { ar: "دورة تدريبية", en: "Training Course" },
  { ar: "ماجستير مهني", en: "Professional Master" },
  { ar: "دكتوراه مهنية", en: "Professional Doctorate" }
];

function parseHour(timeStr) {
  if (!timeStr) return 10;
  const [h] = String(timeStr).split(":").map(Number);
  return Number.isNaN(h) ? 10 : h;
}

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index];
    const nextChar = csvText[index + 1];
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        field += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((char === ',' || char === ';') && !inQuotes) {
      row.push(field.trim());
      field = "";
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') index += 1;
      row.push(field.trim());
      if (row.some((value) => value)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  row.push(field.trim());
  if (row.some((value) => value)) rows.push(row);
  return rows;
}
function computeDateForDay(arDay, baseDateStr) {
  const dayOrder = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس"];
  const targetIdx = dayOrder.indexOf(arDay);
  if (targetIdx === -1) return baseDateStr || "2026-12-12";
  const parsed = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date("2026-12-12T00:00:00");
  if (Number.isNaN(parsed.getTime())) return baseDateStr || "2026-12-12";
  // JS getDay(): Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
  const jsDay = parsed.getDay();
  const currentSatIdx = (jsDay + 1) % 7;
  const satStart = new Date(parsed);
  satStart.setDate(parsed.getDate() - currentSatIdx);
  const resultDate = new Date(satStart);
  resultDate.setDate(satStart.getDate() + targetIdx);
  const y = resultDate.getFullYear();
  const m = String(resultDate.getMonth() + 1).padStart(2, "0");
  const d = String(resultDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function ScheduleView({
  t,
  lang,
  state,
  onUpdateState,
  onSelectTab,
  focusNewFormSignal,
  externalTimingFilter,
  highlightedLectureId,
  scheduleQuery,
  onClearHighlightedLecture
}) {
  const lectures = Array.isArray(state.lectures) ? state.lectures : [];
  const lecturers = Array.isArray(state.lecturers) ? state.lecturers : [];
  const upcomingLectures = lectures.filter((lecture) => (lecture.timingStatus || "upcoming") === "upcoming");
  const cancelledLectures = lectures.filter((lecture) => lecture.timingStatus === "cancelled");

  const [lecturerFilter, setLecturerFilter] = useState("all");
  const [localSearch, setLocalSearch] = useState("");
  const [timingFilter, setTimingFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState(null);

  const [title, setTitle] = useState("");
  const [program, setProgram] = useState("دورة تدريبية");
  const [lecturer, setLecturer] = useState(lecturers[0] ? lecturers[0].name : "د. هاشم غريب");
  const [scheduleDay, setScheduleDay] = useState("السبت");
  const [selectedDays, setSelectedDays] = useState(["السبت"]);
  const [daySchedules, setDaySchedules] = useState({
    السبت: { startTime: "10:00", endTime: "12:00", date: "2026-12-12" }
  });
  const [defaultDate, setDefaultDate] = useState("2026-12-12");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [notes, setNotes] = useState("");
  const [groupStudents, setGroupStudents] = useState([{ name: "", attendanceMode: "\u062d\u0636\u0648\u0631\u064a" }]);
  const [timingStatus, setTimingStatus] = useState("upcoming");

  const [feedback, setFeedback] = useState("");
  const [isError, setIsError] = useState(false);

  const modalTitleRef = useRef(null);
  const lastFocusSignalRef = useRef(focusNewFormSignal || 0);

  const openNewLectureModal = (prefillDay = "السبت", prefillHour = 10) => {
    const dayVal = prefillDay || "السبت";
    const startH = String(prefillHour).padStart(2, "0");
    const endH = String(Math.min(20, prefillHour + 2)).padStart(2, "0");
    const initStart = `${startH}:00`;
    const initEnd = `${endH}:00`;
    const initDate = computeDateForDay(dayVal, "2026-12-12");
    setEditingLectureId(null);
    setTitle("");
    setProgram("دورة تدريبية");
    setLecturer(lecturerFilter !== "all" ? lecturerFilter : lecturers[0]?.name || "د. هاشم غريب");
    setScheduleDay(dayVal);
    setSelectedDays([dayVal]);
    setDaySchedules({
      [dayVal]: { startTime: initStart, endTime: initEnd, date: initDate }
    });
    setDefaultDate(initDate);
    setStartTime(initStart);
    setEndTime(initEnd);
    setNotes("");
    setGroupStudents([{ name: "", attendanceMode: "\u062d\u0636\u0648\u0631\u064a" }]);
    setTimingStatus("upcoming");
    setIsError(false);
    setFeedback("");
    setIsModalOpen(true);
  };

  const openEditLectureModal = (lec) => {
    const dayVal = lec.scheduleDay || "السبت";
    const sTime = lec.startTime || "10:00";
    const eTime = lec.endTime || "12:00";
    const dDate = lec.defaultDate || "2026-12-12";
    setEditingLectureId(lec.id);
    setTitle(lec.title || "");
    setProgram(lec.program || "دورة تدريبية");
    setLecturer(lec.lecturer || (lecturers[0] ? lecturers[0].name : "د. هاشم غريب"));
    setScheduleDay(dayVal);
    setSelectedDays([dayVal]);
    setDaySchedules({
      [dayVal]: { startTime: sTime, endTime: eTime, date: dDate }
    });
    setDefaultDate(dDate);
    setStartTime(sTime);
    setEndTime(eTime);
    setNotes(lec.notes || "");
    setGroupStudents(
      Array.isArray(lec.students) && lec.students.length > 0
        ? lec.students.map((student) => ({
            name: typeof student === "string" ? student : student?.name || "",
            attendanceMode: typeof student === "string" ? "\u062d\u0636\u0648\u0631\u064a" : student?.attendanceMode || "\u062d\u0636\u0648\u0631\u064a"
          }))
        : [{ name: "", attendanceMode: "\u062d\u0636\u0648\u0631\u064a" }]
    );
    setTimingStatus(lec.timingStatus || "upcoming");
    setIsError(false);
    setFeedback("");
    setIsModalOpen(true);
  };

  const handleToggleDaySelection = (arDay) => {
    setSelectedDays((prev) => {
      const exists = prev.includes(arDay);
      if (exists) {
        if (prev.length === 1) return prev;
        const next = prev.filter((d) => d !== arDay);
        if (scheduleDay === arDay) {
          const fallbackDay = next[0];
          setScheduleDay(fallbackDay);
          const slot = daySchedules[fallbackDay];
          if (slot) {
            setStartTime(slot.startTime || "10:00");
            setEndTime(slot.endTime || "12:00");
            setDefaultDate(slot.date || computeDateForDay(fallbackDay, defaultDate));
          }
        }
        return next;
      } else {
        const next = [...prev, arDay];
        setDaySchedules((ds) => ({
          ...ds,
          [arDay]: ds[arDay] || {
            startTime: startTime || "10:00",
            endTime: endTime || "12:00",
            date: computeDateForDay(arDay, defaultDate)
          }
        }));
        return next;
      }
    });
  };

  const handleUpdateDayScheduleField = (arDay, field, value) => {
    setDaySchedules((prev) => {
      const current = prev[arDay] || {
        startTime: startTime || "10:00",
        endTime: endTime || "12:00",
        date: computeDateForDay(arDay, defaultDate)
      };
      const updatedSlot = { ...current, [field]: value };
      if (arDay === scheduleDay) {
        if (field === "startTime") setStartTime(value);
        if (field === "endTime") setEndTime(value);
        if (field === "date") setDefaultDate(value);
      }
      return {
        ...prev,
        [arDay]: updatedSlot
      };
    });
  };

  useEffect(() => {
    if (focusNewFormSignal > lastFocusSignalRef.current) {
      lastFocusSignalRef.current = focusNewFormSignal;
      openNewLectureModal();
    }
  }, [focusNewFormSignal]);

  useEffect(() => {
    if (isModalOpen && modalTitleRef.current) {
      setTimeout(() => {
        modalTitleRef.current?.focus();
      }, 40);
    }
  }, [isModalOpen]);

  useEffect(() => {
    if (externalTimingFilter && ["all", "active", "upcoming", "completed"].includes(externalTimingFilter)) {
      setTimingFilter(externalTimingFilter);
    }
  }, [externalTimingFilter]);

  useEffect(() => {
    if (!highlightedLectureId) return;
    const timer = setTimeout(() => {
      if (onClearHighlightedLecture) {
        onClearHighlightedLecture();
      }
    }, 3200);
    return () => clearTimeout(timer);
  }, [highlightedLectureId, onClearHighlightedLecture]);

  const analysis = useMemo(() => analyzeScheduleConflictsAndMetrics(lectures), [lectures]);
  const conflictMap = analysis.conflictMap || {};

  const combinedSearch = `${scheduleQuery || ""} ${localSearch || ""}`.trim().toLowerCase();

  const filteredLectures = useMemo(() => {
    return lectures.filter((lec) => {
      if (lec.timingStatus === "cancelled" || (lec.timingStatus || "upcoming") === "upcoming") {
        return false;
      }
      if (lecturerFilter !== "all" && lec.lecturer !== lecturerFilter) {
        return false;
      }
      if (timingFilter !== "all" && (lec.timingStatus || "upcoming") !== timingFilter) {
        return false;
      }
      if (!combinedSearch) return true;
      const hay = `${lec.title || ""} ${lec.titleEn || ""} ${lec.lecturer || ""} ${
        lec.lecturerEn || ""
      } ${lec.program || ""} ${lec.scheduleDay || ""}`.toLowerCase();
      return hay.includes(combinedSearch);
    });
  }, [lectures, lecturerFilter, timingFilter, combinedSearch]);

  const handleImportStudentsCsv = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const rows = parseCsvRows(String(loadEvent.target?.result || "").replace(/^\uFEFF/, ""));
      const imported = [];
      let skipped = 0;
      const existingNames = new Set(
        groupStudents.map((student) => (student.name || "").trim().toLowerCase()).filter(Boolean)
      );
      rows.forEach((row, rowIndex) => {
        const firstCell = (row[0] || "").toLowerCase();
        if (
          rowIndex === 0 &&
          (firstCell.includes("name") || firstCell.includes("student") || firstCell.includes("\u0627\u0633\u0645"))
        ) {
          return;
        }
        const name = (row[0] || "").trim();
        if (!name) {
          skipped += 1;
          return;
        }
        const modeText = (row[1] || "").trim().toLowerCase();
        const isOnline =
          modeText === "online" ||
          modeText.includes("\u0627\u0648\u0646\u0644\u0627\u064a\u0646") ||
          modeText.includes("\u0639\u0646 \u0628\u0639\u062f");
        const normalizedName = name.toLowerCase();
        if (existingNames.has(normalizedName)) {
          skipped += 1;
          return;
        }
        existingNames.add(normalizedName);
        imported.push({
          name,
          attendanceMode: isOnline ? "\u0623\u0648\u0646\u0644\u0627\u064a\u0646" : "\u062d\u0636\u0648\u0631\u064a"
        });
      });
      if (imported.length === 0) {
        setIsError(true);
        setFeedback(t.csvImportEmpty);
        return;
      }
      setGroupStudents((prev) => [
        ...prev.filter((student) => (student.name || "").trim()),
        ...imported
      ]);
      setIsError(skipped > 0);
      setFeedback(
        (skipped > 0 ? t.csvImportPartial : t.csvImportSuccess)
          .replace("{count}", String(imported.length))
          .replace("{skipped}", String(skipped))
      );
    };
    reader.onerror = () => {
      setIsError(true);
      setFeedback(t.csvImportError);
    };
    reader.readAsText(file, "UTF-8");
  };
  const handleSaveLecture = (e) => {
    e.preventDefault();
    if (!title.trim() || !lecturer.trim()) {
      setIsError(true);
      setFeedback(t.lectureValidationError);
      return;
    }

    const daysToSave = editingLectureId
      ? [scheduleDay]
      : (selectedDays && selectedDays.length > 0 ? selectedDays : [scheduleDay]);

    const existingStudents = editingLectureId
      ? lectures.find((item) => item.id === editingLectureId)?.students || []
      : [];

    const candidates = daysToSave.map((dayItem, idx) => {
      const slot = daySchedules[dayItem] || {};
      const itemStart = daysToSave.length === 1 && idx === 0 ? startTime : (slot.startTime || startTime);
      const itemEnd = daysToSave.length === 1 && idx === 0 ? endTime : (slot.endTime || endTime);
      const itemDate = daysToSave.length === 1 && idx === 0 ? defaultDate : (slot.date || computeDateForDay(dayItem, defaultDate));
      const itemId = editingLectureId
        ? editingLectureId
        : `LEC-${Date.now().toString().slice(-4)}-${idx + 1}`;

      return {
        id: itemId,
        title: title.trim(),
        titleEn: title.trim(),
        program,
        lecturer: lecturer.trim(),
        lecturerEn: lecturer.trim(),
        scheduleDay: dayItem,
        defaultDate: itemDate,
        startTime: itemStart,
        endTime: itemEnd,
        notes: notes.trim(),
        timingStatus,
        students: groupStudents
          .map((student) => ({
            name: (student.name || "").trim(),
            attendanceMode: student.attendanceMode || "\u062d\u0636\u0648\u0631\u064a"
          }))
          .filter((student) => student.name)
      };
    });

    const nextLectures = editingLectureId
      ? lectures.map((item) => (item.id === editingLectureId ? candidates[0] : item))
      : [...candidates, ...lectures];

    const nextAnalysis = analyzeScheduleConflictsAndMetrics(nextLectures);
    for (const cand of candidates) {
      const conflictReason = nextAnalysis.conflictMap?.[cand.id];
      if (conflictReason) {
        setIsError(true);
        setFeedback(`${t.conflictErrorPrefix}${conflictReason}`);
        return;
      }
    }

    onUpdateState({
      ...state,
      lectures: nextLectures
    });

    setIsError(false);
    setFeedback(t.lectureSavedSuccess);
    setIsModalOpen(false);
  };

  const handleDeleteLecture = (id) => {
    const nextLectures = lectures.filter((item) => item.id !== id);
    onUpdateState({
      ...state,
      lectures: nextLectures
    });
  };

  const handleActivateLecture = (id) => {
    onUpdateState({
      ...state,
      lectures: lectures.map((item) =>
        item.id === id ? { ...item, timingStatus: "active", activatedAt: new Date().toISOString() } : item
      )
    });
    setFeedback(t.lectureActivatedSuccess);
    setIsError(false);
  };

  const handleCancelLecture = (id) => {
    const reason = window.prompt(t.cancelReasonPrompt, "");
    if (reason === null) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      setIsError(true);
      setFeedback(t.cancelReasonRequired);
      return;
    }
    onUpdateState({
      ...state,
      lectures: lectures.map((item) =>
        item.id === id
          ? {
              ...item,
              timingStatus: "cancelled",
              cancelledReason: trimmedReason,
              cancelledAt: new Date().toISOString()
            }
          : item
      )
    });
    setFeedback(t.lectureCancelledSuccess);
    setIsError(false);
  };

  const timingCounts = useMemo(() => {
    const upcoming = lectures.filter((l) => (l.timingStatus || "upcoming") === "upcoming").length;
    const active = lectures.filter((l) => l.timingStatus === "active").length;
    const completed = lectures.filter((l) => l.timingStatus === "completed").length;
    return {
      all: lectures.length,
      upcoming,
      active,
      completed
    };
  }, [lectures]);

  const lecturerSidebarStats = useMemo(() => {
    return lecturers.map((lec) => {
      const ownLectures = lectures.filter((l) => l.lecturer === lec.name);
      const hrs = ownLectures.reduce((sum, l) => {
        const diff = Math.max(1, parseHour(l.endTime) - parseHour(l.startTime));
        return sum + diff;
      }, 0);
      return {
        ...lec,
        lectureCount: ownLectures.length,
        hours: hrs
      };
    });
  }, [lecturers, lectures]);

  return (
    <div className="view-stack">
      <section className="hero-card">
        <div>
          <div className="hero-kicker">
            {lang === "en" ? "Weekly Academic Schedule" : "الجدول الدراسي الأسبوعي"}
          </div>
          <h1 className="hero-title">{t.scheduleHeroTitle}</h1>
          <p className="hero-desc">{t.scheduleHeroDesc}</p>
        </div>
      </section>

      <div className="schedule-top-bar-row">
        <div className="schedule-primary-actions">
          <button type="button" className="btn btn-primary" onClick={() => openNewLectureModal()}>
            {t.addLectureBtn}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onSelectTab("students")}
          >
            <span>👥</span>
            <span>{lang === "en" ? "Students Registry" : "سجل الطلاب"}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onSelectTab("lecturers")}
          >
            <span>👨‍🏫</span>
            <span>{lang === "en" ? "Lecturers Registry" : "سجل المحاضرين"}</span>
          </button>
        </div>

        <div className="schedule-inline-metrics">
          <span className="metric-pill-soft">
            {analysis.totalLectures} {lang === "en" ? "lectures" : "محاضرة"}
          </span>
          <span className="metric-pill-soft">
            {analysis.totalHours} {lang === "en" ? "hrs/wk" : "س أسبوعياً"}
          </span>
          <span className="metric-pill-soft">
            {analysis.totalOvertimeHours} {lang === "en" ? "overtime" : "س إضافي"}
          </span>
          <span className="metric-pill-soft">
            {analysis.conflictCount} {lang === "en" ? "conflicts" : "تعارض"}
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setLecturerFilter("all");
            setTimingFilter("all");
            setLocalSearch("");
          }}
        >
          {lang === "en" ? "Show All Lectures & Lecturers" : "عرض كل المحاضرات وكل المحاضرين"}
        </button>
      </div>

      {feedback && !isModalOpen && (
        <div className={`feedback-banner ${isError ? "feedback-error" : "feedback-success"}`}>
          {feedback}
        </div>
      )}

      <div className="schedule-workspace-layout">
        <div className="schedule-main-column">
          <section className="card" style={{ marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label htmlFor="schedule-search-input" className="form-label">
                {lang === "en" ? "Search Schedules" : "البحث في المواعيد"}
              </label>
              <input
                id="schedule-search-input"
                type="search"
                className="form-control"
                placeholder={
                  lang === "en"
                    ? "Type subject name, lecturer, or day..."
                    : "اكتب اسم المادة أو المحاضر أو اليوم"
                }
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>

            <div className="timing-filter-bar">
              <span className="timing-filter-label">
                {lang === "en" ? "Schedule Status" : "حالة الموعد"}
              </span>
              <button
                type="button"
                className={`timing-pill-btn ${timingFilter === "all" ? "active" : ""}`}
                onClick={() => setTimingFilter("all")}
              >
                {lang === "en" ? `All ${timingCounts.all}` : `كل المواعيد ${timingCounts.all}`}
              </button>
              <button
                type="button"
                className={`timing-pill-btn ${timingFilter === "active" ? "active" : ""}`}
                onClick={() => setTimingFilter("active")}
              >
                {lang === "en" ? `Active ${timingCounts.active}` : `الجارية الآن ${timingCounts.active}`}
              </button>
              <button
                type="button"
                className={`timing-pill-btn ${timingFilter === "completed" ? "active" : ""}`}
                onClick={() => setTimingFilter("completed")}
              >
                {lang === "en" ? `Completed ${timingCounts.completed}` : `المنتهية ${timingCounts.completed}`}
              </button>
            </div>
          </section>

          <section className="card schedule-grid-card">
            <div className="weekly-matrix-scroll">
              <table className="weekly-matrix-table">
                <thead>
                  <tr>
                    <th className="matrix-day-col">{lang === "en" ? "Day" : "اليوم"}</th>
                    {SLOTS.map((slot) => (
                      <th
                        key={slot.hour}
                        className={`matrix-slot-head ${slot.isBreak ? "is-break-col" : ""}`}
                      >
                        <div>{lang === "en" ? slot.labelEn : slot.label}</div>
                        {slot.isBreak && (
                          <div className="break-sub-tag">
                            {lang === "en" ? "Break" : "استراحة"}
                          </div>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAYS_OPTIONS.map((dayObj) => {
                    const dayLectures = filteredLectures.filter(
                      (l) => (l.scheduleDay || "السبت") === dayObj.ar
                    );
                    return (
                      <tr key={dayObj.ar}>
                        <td className="matrix-day-cell">
                          <div className="matrix-day-name">
                            {lang === "en" ? dayObj.en : dayObj.ar}
                          </div>
                          <div className="matrix-day-date">{dayObj.date}</div>
                        </td>
                        {SLOTS.map((slot) => {
                          const matching = dayLectures.filter(
                            (l) => parseHour(l.startTime) === slot.hour
                          );
                          return (
                            <td
                              key={slot.hour}
                              className={`matrix-slot-cell ${slot.isBreak ? "is-break-cell" : ""}`}
                              onClick={() => {
                                if (matching.length === 0) {
                                  openNewLectureModal(dayObj.ar, slot.hour);
                                }
                              }}
                            >
                              {matching.map((lec) => {
                                const dur = Math.max(
                                  1,
                                  parseHour(lec.endTime) - parseHour(lec.startTime)
                                );
                                const isHighlighted = lec.id === highlightedLectureId;
                                const isConflict = Boolean(conflictMap[lec.id]);
                                return (
                                  <div
                                    key={lec.id}
                                    className={`matrix-lecture-block ${
                                      isHighlighted ? "highlighted-row" : ""
                                    } ${isConflict ? "has-conflict" : ""}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openEditLectureModal(lec);
                                    }}
                                  >
                                    <div className="matrix-lec-title">
                                      {lang === "en" ? lec.titleEn || lec.title : lec.title}
                                    </div>
                                    <div className="matrix-lec-meta">
                                      {lang === "en" ? lec.lecturerEn || lec.lecturer : lec.lecturer}
                                    </div>
                                    <div className="matrix-lec-sub">
                                      {dur} {lang === "en" ? "h" : "س"}
                                    </div>
                                    <div className="matrix-lec-actions">
                                      <button
                                        type="button"
                                        className="mini-action-link"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          openEditLectureModal(lec);
                                        }}
                                      >
                                        {t.editBtn}
                                      </button>
                                      <button
                                        type="button"
                                        className="mini-action-link danger"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleCancelLecture(lec.id);
                                        }}
                                      >
                                        {t.cancelLectureBtn}
                                      </button>
                                      <button
                                        type="button"
                                        className="mini-action-link danger"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteLecture(lec.id);
                                        }}
                                      >
                                        {t.deleteBtn}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card schedule-management-sections">
            <div className="schedule-section-heading">
              <div>
                <h2 className="section-title">{t.upcomingLecturesTitle}</h2>
                <p className="section-note">{t.upcomingLecturesNote}</p>
              </div>
              <span className="sidebar-count-badge">{upcomingLectures.length}</span>
            </div>
            {upcomingLectures.length === 0 ? (
              <p className="empty-state-note">{t.noUpcomingLectures}</p>
            ) : (
              <div className="schedule-management-list">
                {upcomingLectures.map((lec) => (
                  <div className="schedule-management-item" key={lec.id}>
                    <div>
                      <strong>{lang === "en" ? lec.titleEn || lec.title : lec.title}</strong>
                      <div className="schedule-management-meta">
                        {lang === "en" ? lec.lecturerEn || lec.lecturer : lec.lecturer} · {lec.scheduleDay} · {lec.defaultDate} · {lec.startTime} - {lec.endTime}
                      </div>
                      {lec.notes && <div className="schedule-management-detail">{lec.notes}</div>}
                    </div>
                    <div className="schedule-management-actions">
                      <button type="button" className="btn btn-primary" onClick={() => handleActivateLecture(lec.id)}>{t.activateLectureBtn}</button>
                      <button type="button" className="btn btn-secondary" onClick={() => handleCancelLecture(lec.id)}>{t.cancelLectureBtn}</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card schedule-management-sections cancelled-section">
            <div className="schedule-section-heading">
              <div>
                <h2 className="section-title">{t.cancelledLecturesTitle}</h2>
                <p className="section-note">{t.cancelledLecturesNote}</p>
              </div>
              <span className="sidebar-count-badge">{cancelledLectures.length}</span>
            </div>
            {cancelledLectures.length === 0 ? (
              <p className="empty-state-note">{t.noCancelledLectures}</p>
            ) : (
              <div className="schedule-management-list">
                {cancelledLectures.map((lec) => (
                  <div className="schedule-management-item cancelled-item" key={lec.id}>
                    <div>
                      <strong>{lang === "en" ? lec.titleEn || lec.title : lec.title}</strong>
                      <div className="schedule-management-meta">
                        {lang === "en" ? lec.lecturerEn || lec.lecturer : lec.lecturer} · {lec.scheduleDay} · {lec.defaultDate} · {lec.startTime} - {lec.endTime}
                      </div>
                      <div className="schedule-management-detail"><b>{t.cancellationReasonLabel}:</b> {lec.cancelledReason || t.noCancellationReason}</div>
                      {lec.cancelledAt && <div className="schedule-management-detail"><b>{t.cancellationDateLabel}:</b> {new Date(lec.cancelledAt).toLocaleString(lang === "en" ? "en-US" : "ar-EG")}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="schedule-lecturers-sidebar">
          <div className="card" style={{ padding: 16 }}>
            <div className="sidebar-top-header">
              <h2 className="sidebar-title">
                {lang === "en" ? "Lecturers" : "المحاضرون"}
              </h2>
              <span className="sidebar-count-badge">
                {lecturers.length} {lang === "en" ? "lecturers" : "محاضر"}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary sidebar-add-btn"
              onClick={() => onSelectTab("lecturers")}
            >
              <span>+</span>
              <span>{lang === "en" ? "Add New Lecturer" : "إضافة محاضر جديد"}</span>
            </button>

            <div className="sidebar-filter-label">
              {lang === "en" ? "Filter by Name or Specialty" : "بحث بالاسم أو التخصص"}
            </div>
            <input
              type="search"
              className="form-control"
              style={{ marginBottom: 10 }}
              placeholder={lang === "en" ? "e.g. Dr. Nasser" : "مثال: د. ناصر"}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />

            <button
              type="button"
              className={`sidebar-all-btn ${lecturerFilter === "all" ? "active" : ""}`}
              onClick={() => setLecturerFilter("all")}
            >
              {lang === "en" ? "All Lecturers Schedule" : "جدول كل المحاضرين"}
            </button>

            <div className="sidebar-lecturers-list">
              {lecturerSidebarStats.map((item) => {
                const selected = lecturerFilter === item.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sidebar-lecturer-row ${selected ? "selected" : ""}`}
                    onClick={() =>
                      setLecturerFilter((prev) => (prev === item.name ? "all" : item.name))
                    }
                  >
                    <div className="sidebar-lec-info">
                      <div className="sidebar-lec-name">
                        <span className="lec-dot" />
                        <span>{lang === "en" ? item.nameEn || item.name : item.name}</span>
                      </div>
                      <div className="sidebar-lec-spec">
                        {(lang === "en" ? item.specialtyEn || item.specialty : item.specialty) ||
                          ""}{" "}
                        • {item.lectureCount}{" "}
                        {lang === "en" ? "lectures" : "محاضرة"}
                      </div>
                    </div>
                    <div className="sidebar-lec-hours">
                      {item.hours} {lang === "en" ? "h" : "س"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="modal-card">
            <div className="modal-top-bar">
              <div>
                <div className="modal-kicker">{t.addLectureModalKicker}</div>
                <h2
                  id="schedule-modal-title"
                  ref={modalTitleRef}
                  tabIndex={-1}
                  className="modal-title"
                >
                  {editingLectureId ? t.editLectureTitle : t.addLectureTitle}
                </h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
                aria-label={t.cancelBtn}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLecture} className="modal-form-grid">
              <div className="form-group full-span">
                <label htmlFor="modal-lec-title" className="form-label">
                  {t.lectureTitleLabel}
                </label>
                <input
                  id="modal-lec-title"
                  type="text"
                  className="form-control"
                  placeholder={t.lectureTitlePlaceholder}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-lec-program" className="form-label">
                  {t.lectureProgramLabel}
                </label>
                <select
                  id="modal-lec-program"
                  className="form-control"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                >
                  {PROGRAM_OPTIONS.map((opt) => (
                    <option key={opt.ar} value={opt.ar}>
                      {lang === "en" ? opt.en : opt.ar}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-lec-lecturer" className="form-label">
                  {t.lecturerNameLabel}
                </label>
                <select
                  id="modal-lec-lecturer"
                  className="form-control"
                  value={lecturer}
                  onChange={(e) => setLecturer(e.target.value)}
                >
                  {lecturers.map((l) => (
                    <option key={l.id} value={l.name}>
                      {lang === "en" ? l.nameEn || l.name : l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-span">
                <label className="form-label">
                  {t.dayLabel} ({lang === "en" ? "Select one or more days" : "يمكن اختيار يوم أو أكثر خلال الأسبوع"})
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {DAYS_OPTIONS.map((d) => {
                    const isChecked = editingLectureId
                      ? scheduleDay === d.ar
                      : selectedDays.includes(d.ar);
                    return (
                      <button
                        key={d.ar}
                        type="button"
                        className={`btn ${isChecked ? "btn-primary" : "btn-secondary"}`}
                        style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                        onClick={() => {
                          if (editingLectureId) {
                            setScheduleDay(d.ar);
                            setSelectedDays([d.ar]);
                          } else {
                            handleToggleDaySelection(d.ar);
                            if (!selectedDays.includes(d.ar)) {
                              setScheduleDay(d.ar);
                            }
                          }
                        }}
                      >
                        {isChecked ? "✓ " : ""}
                        {lang === "en" ? d.en : d.ar}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDays.length > 1 && !editingLectureId ? (
                <div className="form-group full-span" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {selectedDays.map((dayItem) => {
                    const slot = daySchedules[dayItem] || {
                      startTime: startTime || "10:00",
                      endTime: endTime || "12:00",
                      date: computeDateForDay(dayItem, defaultDate)
                    };
                    return (
                      <div
                        key={dayItem}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                          gap: "10px",
                          padding: "10px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #e2e8f0)",
                          background: "var(--surface-alt, rgba(15, 23, 42, 0.02))"
                        }}
                      >
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">{t.dayLabel}</label>
                          <input
                            type="text"
                            className="form-control"
                            value={dayItem}
                            readOnly
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">{t.dateLabel}</label>
                          <input
                            type="date"
                            className="form-control"
                            value={slot.date || computeDateForDay(dayItem, defaultDate)}
                            onChange={(e) => handleUpdateDayScheduleField(dayItem, "date", e.target.value)}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">{t.startTimeLabel}</label>
                          <input
                            type="time"
                            className="form-control"
                            value={slot.startTime || startTime}
                            onChange={(e) => handleUpdateDayScheduleField(dayItem, "startTime", e.target.value)}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">{t.endTimeLabel}</label>
                          <input
                            type="time"
                            className="form-control"
                            value={slot.endTime || endTime}
                            onChange={(e) => handleUpdateDayScheduleField(dayItem, "endTime", e.target.value)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="modal-lec-date" className="form-label">
                      {t.dateLabel}
                    </label>
                    <input
                      id="modal-lec-date"
                      type="date"
                      className="form-control"
                      value={defaultDate}
                      onChange={(e) => {
                        setDefaultDate(e.target.value);
                        setDaySchedules((prev) => ({
                          ...prev,
                          [scheduleDay]: {
                            ...(prev[scheduleDay] || { startTime, endTime }),
                            date: e.target.value
                          }
                        }));
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-lec-start" className="form-label">
                      {t.startTimeLabel}
                    </label>
                    <input
                      id="modal-lec-start"
                      type="time"
                      className="form-control"
                      value={startTime}
                      onChange={(e) => {
                        setStartTime(e.target.value);
                        setDaySchedules((prev) => ({
                          ...prev,
                          [scheduleDay]: {
                            ...(prev[scheduleDay] || { date: defaultDate, endTime }),
                            startTime: e.target.value
                          }
                        }));
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-lec-end" className="form-label">
                      {t.endTimeLabel}
                    </label>
                    <input
                      id="modal-lec-end"
                      type="time"
                      className="form-control"
                      value={endTime}
                      onChange={(e) => {
                        setEndTime(e.target.value);
                        setDaySchedules((prev) => ({
                          ...prev,
                          [scheduleDay]: {
                            ...(prev[scheduleDay] || { date: defaultDate, startTime }),
                            endTime: e.target.value
                          }
                        }));
                      }}
                    />
                  </div>
                </>
              )}

              <div className="form-group full-span">
                <label className="form-label">
                  {t.groupStudentsLabel}
                </label>
                <div style={{ display: "grid", gap: "8px" }}>
                  {groupStudents.map((student, index) => (
                    <div
                      key={`student-${index}`}
                      style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 160px auto", gap: "8px" }}
                    >
                      <input
                        type="text"
                        className="form-control"
                        placeholder={t.groupStudentNamePlaceholder}
                        value={student.name}
                        onChange={(e) =>
                          setGroupStudents((prev) =>
                            prev.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                      />
                      <select
                        className="form-control"
                        value={student.attendanceMode}
                        onChange={(e) =>
                          setGroupStudents((prev) =>
                            prev.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, attendanceMode: e.target.value }
                                : item
                            )
                          )
                        }
                      >
                        <option value="\u062d\u0636\u0648\u0631\u064a">{t.inPersonOption}</option>
                        <option value="\u0623\u0648\u0646\u0644\u0627\u064a\u0646">{t.onlineOption}</option>
                      </select>
                      {groupStudents.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() =>
                            setGroupStudents((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
                          }
                        >
                          {t.removeStudentBtn}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setGroupStudents((prev) => [...prev, { name: "", attendanceMode: "\u062d\u0636\u0648\u0631\u064a" }])}
                  >
                    {t.addAnotherStudentBtn}
                  </button>
                  <label htmlFor="group-students-csv" className="btn btn-secondary" style={{ cursor: "pointer" }}>
                    {t.importStudentsCsvBtn}
                  </label>
                  <input
                    id="group-students-csv"
                    type="file"
                    accept=".csv,text/csv"
                    style={{ display: "none" }}
                    onChange={handleImportStudentsCsv}
                  />
                </div>
              </div>

              <div className="form-group full-span">
                <label htmlFor="modal-lec-timing" className="form-label">
                  {t.timingStatusLabel}
                </label>
                <select
                  id="modal-lec-timing"
                  className="form-control"
                  value={timingStatus}
                  onChange={(e) => setTimingStatus(e.target.value)}
                >
                  <option value="upcoming">{t.statusUpcoming}</option>
                  <option value="active">{t.statusActive}</option>
                  <option value="completed">{t.statusCompleted}</option>
                </select>
              </div>

              <div className="form-group full-span">
                <label htmlFor="modal-lec-notes" className="form-label">
                  {t.notesLabel}
                </label>
                <textarea
                  id="modal-lec-notes"
                  className="form-control"
                  placeholder={t.notesPlaceholder}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {isError && feedback && (
                <div className="feedback-banner feedback-error full-span" style={{ marginTop: 0 }}>
                  {feedback}
                </div>
              )}

              <div className="modal-footer-actions full-span">
                <button type="submit" className="btn btn-primary modal-submit-wide">
                  {t.saveLectureBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  {t.cancelBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


