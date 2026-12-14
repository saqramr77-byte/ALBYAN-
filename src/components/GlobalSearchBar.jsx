import React, { useMemo, useState } from "react";

export default function GlobalSearchBar({
  t,
  lang,
  state,
  lecturerQuery,
  setLecturerQuery,
  studentQuery,
  setStudentQuery,
  scheduleQuery,
  setScheduleQuery,
  onSelectTab,
  onSelectScheduleFilterAndFocus,
  onSelectStudentForAttendance,
  onSelectLecturerFilter
}) {
  const [focusedField, setFocusedField] = useState("");

  const lecturers = Array.isArray(state?.lecturers) ? state.lecturers : [];
  const students = Array.isArray(state?.students) ? state.students : [];
  const lectures = Array.isArray(state?.lectures) ? state.lectures : [];

  const lecturerMatches = useMemo(() => {
    const q = (lecturerQuery || "").trim().toLowerCase();
    if (!q) return [];
    return lecturers.filter((l) => {
      const hay = `${l.name || ""} ${l.nameEn || ""} ${l.specialty || ""} ${
        l.specialtyEn || ""
      } ${l.email || ""} ${l.phone || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [lecturers, lecturerQuery]);

  const studentMatches = useMemo(() => {
    const q = (studentQuery || "").trim().toLowerCase();
    if (!q) return [];
    return students.filter((s) => {
      const hay = `${s.name || ""} ${s.program || ""} ${s.specialization || ""} ${
        s.email || ""
      } ${s.phone || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [students, studentQuery]);

  const scheduleMatches = useMemo(() => {
    const q = (scheduleQuery || "").trim().toLowerCase();
    if (!q) return [];
    return lectures.filter((lec) => {
      const hay = `${lec.subject || ""} ${lec.title || ""} ${lec.titleEn || ""} ${lec.lecturer || ""} ${lec.lecturerEn || ""} ${lec.scheduleDay || ""} ${lec.scheduleDayEn || ""} ${lec.defaultDate || ""} ${lec.timingStatus || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [lectures, scheduleQuery]);

  return (
    <section className="global-search-card" aria-label={t.quickSearchTitle}>
      <div className="card-header" style={{ marginBottom: 6 }}>
        <h2 className="card-title" style={{ fontSize: "1.02rem" }}>
          {t.quickSearchTitle}
        </h2>
        <span className="card-note">{t.quickSearchDesc}</span>
      </div>

      <div className="global-search-grid">
        <div className="search-field-group">
          <label htmlFor="global-search-lecturer" className="search-field-label">
            {t.searchLecturerLabel}
          </label>
          <div className="search-input-wrap">
            <input
              id="global-search-lecturer"
              type="search"
              className="search-input"
              placeholder={t.searchLecturerPlaceholder}
              value={lecturerQuery}
              onFocus={() => setFocusedField("lecturer")}
              onBlur={() => setTimeout(() => setFocusedField(""), 180)}
              onChange={(e) => setLecturerQuery(e.target.value)}
            />
            {lecturerQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setLecturerQuery("")}
                aria-label="Clear lecturer search"
              >
                ✕
              </button>
            )}
          </div>
          {focusedField === "lecturer" && lecturerQuery.trim() && (
            <div className="search-results-popover">
              {lecturerMatches.length === 0 ? (
                <div className="search-empty">{t.noSearchResults}</div>
              ) : (
                lecturerMatches.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="search-result-item"
                    onMouseDown={() => {
                      onSelectLecturerFilter(item.name);
                      setFocusedField("");
                    }}
                  >
                    <span className="result-main">
                      {lang === "en" ? item.nameEn || item.name : item.name}
                    </span>
                    <span className="result-sub">
                      {lang === "en" ? item.specialtyEn || item.specialty : item.specialty}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="search-field-group">
          <label htmlFor="global-search-student" className="search-field-label">
            {t.searchStudentLabel}
          </label>
          <div className="search-input-wrap">
            <input
              id="global-search-student"
              type="search"
              className="search-input"
              placeholder={t.searchStudentPlaceholder}
              value={studentQuery}
              onFocus={() => setFocusedField("student")}
              onBlur={() => setTimeout(() => setFocusedField(""), 180)}
              onChange={(e) => setStudentQuery(e.target.value)}
            />
            {studentQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setStudentQuery("")}
                aria-label="Clear student search"
              >
                ✕
              </button>
            )}
          </div>
          {focusedField === "student" && studentQuery.trim() && (
            <div className="search-results-popover">
              {studentMatches.length === 0 ? (
                <div className="search-empty">{t.noSearchResults}</div>
              ) : (
                studentMatches.slice(0, 6).map((stu) => (
                  <button
                    key={stu.id}
                    type="button"
                    className="search-result-item"
                    onMouseDown={() => {
                      onSelectStudentForAttendance(stu);
                      setFocusedField("");
                    }}
                  >
                    <span className="result-main">{stu.name}</span>
                    <span className="result-sub">
                      {stu.program || ""} {stu.specialization ? `• ${stu.specialization}` : ""}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="search-field-group">
          <label htmlFor="global-search-schedule" className="search-field-label">
            {t.searchScheduleLabel}
          </label>
          <div className="search-input-wrap">
            <input
              id="global-search-schedule"
              type="search"
              className="search-input"
              placeholder={t.searchSchedulePlaceholder}
              value={scheduleQuery}
              onFocus={() => setFocusedField("schedule")}
              onBlur={() => setTimeout(() => setFocusedField(""), 180)}
              onChange={(e) => setScheduleQuery(e.target.value)}
            />
            {scheduleQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setScheduleQuery("")}
                aria-label="Clear schedule search"
              >
                ✕
              </button>
            )}
          </div>
          {focusedField === "schedule" && scheduleQuery.trim() && (
            <div className="search-results-popover">
              {scheduleMatches.length === 0 ? (
                <div className="search-empty">{t.noSearchResults}</div>
              ) : (
                scheduleMatches.slice(0, 6).map((lec) => (
                  <button
                    key={lec.id}
                    type="button"
                    className="search-result-item"
                    onMouseDown={() => {
                      onSelectScheduleFilterAndFocus(lec);
                      setFocusedField("");
                    }}
                  >
                    <span className="result-main">
                      {lec.subject || lec.title || "محاضرة"}
                    </span>
                    <span className="result-sub">
                      {lec.lecturer || ""} • {lec.day || ""} {lec.date || ""}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
