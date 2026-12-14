import React, { useState, useMemo, useEffect } from "react";
import { computeAbsenceSummary, generateCertificateNumber } from "../data/initialData";

export default function AttendanceView({
  t,
  lang,
  state,
  onUpdateState,
  onSelectTab,
  preselectedStudentId
}) {
  const lectures = Array.isArray(state.lectures) ? state.lectures : [];
  const students = Array.isArray(state.students) ? state.students : [];
  const certificates = Array.isArray(state.certificates) ? state.certificates : [];

  const [selectedLectureId, setSelectedLectureId] = useState(
    lectures[0] ? lectures[0].id : ""
  );
  const [sessionDate, setSessionDate] = useState(
    lectures[0] && lectures[0].defaultDate ? lectures[0].defaultDate : "2026-12-12"
  );
  const [studentSearch, setStudentSearch] = useState("");
  const [filterByLectureProgram, setFilterByLectureProgram] = useState(false);
  const [rosterLoaded, setRosterLoaded] = useState(true);
  const [draftStatuses, setDraftStatuses] = useState({});
  const [attendanceFeedback, setAttendanceFeedback] = useState("");

  const [certStudentId, setCertStudentId] = useState(
    preselectedStudentId || (students[0] ? students[0].id : "")
  );
  const [certGrade, setCertGrade] = useState("ممتاز");
  const [certFeedback, setCertFeedback] = useState("");

  const activeLecture = useMemo(
    () => lectures.find((l) => l.id === selectedLectureId) || null,
    [lectures, selectedLectureId]
  );

  const sessionKey = selectedLectureId ? `${selectedLectureId}__${sessionDate || "2026-12-12"}` : "";

  const programFilteredStudents = useMemo(() => {
    if (!filterByLectureProgram || !activeLecture || !activeLecture.program) {
      return students;
    }
    const matching = students.filter((s) => s.program === activeLecture.program);
    return matching.length > 0 ? matching : students;
  }, [students, filterByLectureProgram, activeLecture]);

  useEffect(() => {
    if (!sessionKey) return;
    const savedMap = (state.attendanceRecords && state.attendanceRecords[sessionKey]) || {};
    const initialDraft = {};
    students.forEach((stu) => {
      initialDraft[stu.id] = savedMap[stu.id] || "present";
    });
    setDraftStatuses(initialDraft);
  }, [sessionKey, state.attendanceRecords, students]);

  useEffect(() => {
    if (preselectedStudentId) {
      setCertStudentId(preselectedStudentId);
      const stu = students.find((s) => s.id === preselectedStudentId);
      if (stu) {
        setStudentSearch(lang === "en" ? stu.nameEn || stu.name : stu.name);
      }
    }
  }, [preselectedStudentId, students, lang]);

  const summaryList = useMemo(() => computeAbsenceSummary(state), [state]);
  const summaryById = useMemo(() => {
    const map = {};
    summaryList.forEach((item) => {
      map[item.studentId] = item;
    });
    return map;
  }, [summaryList]);

  const visibleStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return programFilteredStudents;
    return programFilteredStudents.filter((stu) =>
      `${stu.name || ""} ${stu.nameEn || ""} ${stu.program || ""} ${stu.programEn || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [programFilteredStudents, studentSearch]);

  const handleLectureChange = (newLecId) => {
    setSelectedLectureId(newLecId);
    const foundLec = lectures.find((l) => l.id === newLecId);
    if (foundLec && foundLec.defaultDate) {
      setSessionDate(foundLec.defaultDate);
    }
    setRosterLoaded(true);
    setAttendanceFeedback("");
  };

  const handleLoadRoster = () => {
    if (!selectedLectureId) return;
    setRosterLoaded(true);
    setAttendanceFeedback("");
  };

  const handleSetDraftStatus = (studentId, status) => {
    setDraftStatuses((prev) => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleMarkVisiblePresent = () => {
    setDraftStatuses((prev) => {
      const next = { ...prev };
      visibleStudents.forEach((stu) => {
        next[stu.id] = "present";
      });
      return next;
    });
  };

  const handleSaveAttendance = () => {
    if (!sessionKey) return;
    const nextRecords = {
      ...(state.attendanceRecords || {}),
      [sessionKey]: { ...draftStatuses }
    };
    onUpdateState({
      ...state,
      attendanceRecords: nextRecords
    });
    setAttendanceFeedback(
      lang === "en"
        ? `Attendance saved for session (${sessionKey}).`
        : `تم حفظ سجل الحضور للجلسة (${sessionKey}) بنجاح.`
    );
  };

  const handleIssueCertificate = (e) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === certStudentId);
    if (!stu) return;

    const certNumber = generateCertificateNumber(certificates);
    const issuedDate = new Date().toISOString().slice(0, 10);
    const newCert = {
      certNumber,
      studentId: stu.id,
      studentName: stu.name,
      studentNameEn: stu.nameEn || stu.name,
      program: stu.program,
      programEn: stu.programEn || stu.program,
      grade: (certGrade || "").trim() || (lang === "en" ? "Distinction" : "امتياز"),
      issuedDate
    };

    onUpdateState({
      ...state,
      certificates: [newCert, ...certificates]
    });

    setCertFeedback(`${t.certIssuedSuccess} (${certNumber})`);
  };

  return (
    <div className="view-stack">
      <section className="hero-card">
        <div>
          <div className="hero-kicker">{t.tabs.attendance}</div>
          <h1 className="hero-title">{t.attendanceHeroTitle}</h1>
          <p className="hero-desc">{t.attendanceHeroDesc}</p>
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-secondary" onClick={() => onSelectTab("schedule")}>
            {t.tabs.schedule}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onSelectTab("students")}>
            {t.tabs.students}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSaveAttendance}>
            {t.saveAttendanceBtn}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{t.rosterCardTitle}</h2>
            <p className="card-note">{t.absenceSummaryNote}</p>
          </div>
          <div className="actions-row">
            <label className="status-pill" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={filterByLectureProgram}
                onChange={(e) => setFilterByLectureProgram(e.target.checked)}
              />
              <span>
                {lang === "en" ? "Match Lecture Program" : "مطابقة برنامج المحاضرة"}
              </span>
            </label>
            <button type="button" className="btn btn-secondary" onClick={handleMarkVisiblePresent}>
              {t.markAllPresentBtn}
            </button>
            <button type="button" className="btn btn-success" onClick={handleSaveAttendance}>
              {t.saveAttendanceBtn}
            </button>
          </div>
        </div>

        <div className="toolbar-grid">
          <div className="form-group">
            <label htmlFor="att-lecture-select" className="form-label">
              {t.lectureLabel}
            </label>
            <select
              id="att-lecture-select"
              className="form-control"
              value={selectedLectureId}
              onChange={(e) => handleLectureChange(e.target.value)}
            >
              {lectures.map((lec) => (
                <option key={lec.id} value={lec.id}>
                  {lang === "en" ? lec.titleEn || lec.title : lec.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="att-date-input" className="form-label">
              {t.sessionDateLabel}
            </label>
            <input
              id="att-date-input"
              type="date"
              className="form-control"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="att-student-filter" className="form-label">
              {t.searchStudentLabel}
            </label>
            <input
              id="att-student-filter"
              type="search"
              className="form-control"
              placeholder={t.filterStudentsAttendancePlaceholder}
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
            />
          </div>

          <div className="form-group">
            <button type="button" className="btn btn-primary" onClick={handleLoadRoster}>
              {t.loadRosterBtn}
            </button>
          </div>
        </div>

        {!rosterLoaded || !selectedLectureId ? (
          <div className="empty-cell">
            <strong>{t.noLectureSelected}</strong> — {t.selectLecturePrompt}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t.studentCol}</th>
                  <th>{t.programCol}</th>
                  <th>{t.sessionsCol}</th>
                  <th>{t.absenceRateCol}</th>
                  <th>{t.statusCol}</th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-cell">
                      {t.noStudentsMatch}
                    </td>
                  </tr>
                ) : (
                  visibleStudents.map((stu) => {
                    const currentStatus = draftStatuses[stu.id] || "present";
                    const stStats = summaryById[stu.id] || {
                      recordedSessions: 0,
                      absenceRate: 0,
                      exceedsThreshold: false
                    };

                    return (
                      <tr key={stu.id}>
                        <td>
                          <strong>{lang === "en" ? stu.nameEn || stu.name : stu.name}</strong>
                          {stStats.exceedsThreshold && (
                            <>
                              {" "}
                              <span className="badge badge-danger">{t.alertTriggered}</span>
                            </>
                          )}
                        </td>
                        <td>{lang === "en" ? stu.programEn || stu.program : stu.program}</td>
                        <td>{stStats.recordedSessions}</td>
                        <td>
                          <span
                            className={`badge ${
                              stStats.exceedsThreshold ? "badge-danger" : "badge-ok"
                            }`}
                          >
                            {stStats.absenceRate}%
                          </span>
                        </td>
                        <td>
                          <div className="status-group">
                            <button
                              type="button"
                              className={`status-pill ${
                                currentStatus === "present" ? "selected-present" : ""
                              }`}
                              onClick={() => handleSetDraftStatus(stu.id, "present")}
                            >
                              {t.presentLabel}
                            </button>
                            <button
                              type="button"
                              className={`status-pill ${
                                currentStatus === "absent" ? "selected-absent" : ""
                              }`}
                              onClick={() => handleSetDraftStatus(stu.id, "absent")}
                            >
                              {t.absentLabel}
                            </button>
                            <button
                              type="button"
                              className={`status-pill ${
                                currentStatus === "late" ? "selected-late" : ""
                              }`}
                              onClick={() => handleSetDraftStatus(stu.id, "late")}
                            >
                              {t.lateLabel}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {attendanceFeedback && (
          <div className="feedback-banner feedback-success">{attendanceFeedback}</div>
        )}
      </section>

      <section className="attendance-bottom-grid">
        <section className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">{t.certificatesTitle}</h2>
              <p className="card-note">{t.certificatesNote}</p>
            </div>
          </div>

          <form className="toolbar-grid" onSubmit={handleIssueCertificate}>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="cert-student" className="form-label">
                {t.studentCol}
              </label>
              <select
                id="cert-student"
                className="form-control"
                value={certStudentId}
                onChange={(e) => setCertStudentId(e.target.value)}
              >
                {students.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    {lang === "en" ? stu.nameEn || stu.name : stu.name} —{" "}
                    {lang === "en" ? stu.programEn || stu.program : stu.program}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="cert-grade" className="form-label">
                {t.gradeLabel}
              </label>
              <input
                id="cert-grade"
                type="text"
                className="form-control"
                placeholder={t.gradePlaceholder}
                value={certGrade}
                onChange={(e) => setCertGrade(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <button type="submit" className="btn btn-primary">
                {t.issueCertBtn}
              </button>
            </div>
          </form>

          {certFeedback && <div className="feedback-banner feedback-success">{certFeedback}</div>}

          <div className="card-header" style={{ marginTop: "18px" }}>
            <h3 className="card-title">{t.issuedCertsTitle}</h3>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t.certNumberCol}</th>
                  <th>{t.studentCol}</th>
                  <th>{t.gradeLabel}</th>
                  <th>{t.issueDateCol}</th>
                </tr>
              </thead>
              <tbody>
                {certificates.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty-cell">
                      {t.noSearchResults}
                    </td>
                  </tr>
                ) : (
                  certificates.map((cert) => (
                    <tr key={cert.certNumber}>
                      <td>
                        <span className="badge badge-brand">{cert.certNumber}</span>
                      </td>
                      <td>
                        <strong>
                          {lang === "en" ? cert.studentNameEn || cert.studentName : cert.studentName}
                        </strong>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          {lang === "en" ? cert.programEn || cert.program : cert.program}
                        </div>
                      </td>
                      <td>{cert.grade}</td>
                      <td>{cert.issuedDate}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">{t.absenceSummaryTitle}</h2>
              <p className="card-note">{t.absenceSummaryNote}</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t.studentCol}</th>
                  <th>{t.programCol}</th>
                  <th>{t.sessionsCol}</th>
                  <th>{t.presentCol}</th>
                  <th>{t.absentCol}</th>
                  <th>{t.absenceRateCol}</th>
                  <th>{t.alertCol}</th>
                </tr>
              </thead>
              <tbody>
                {summaryList.map((item) => (
                  <tr key={item.studentId}>
                    <td>
                      <strong>{lang === "en" ? item.nameEn : item.name}</strong>
                    </td>
                    <td>{lang === "en" ? item.programEn : item.program}</td>
                    <td>{item.recordedSessions}</td>
                    <td>{item.presentCount}</td>
                    <td>{item.absentCount}</td>
                    <td>
                      <div className="absence-bar-cell">
                        <span className="absence-rate-text">{item.absenceRate}%</span>
                        <div className="absence-progress-track">
                          <div
                            className={`absence-progress-fill ${
                              item.exceedsThreshold ? "danger" : "ok"
                            }`}
                            style={{ width: `${Math.min(100, item.absenceRate)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.exceedsThreshold ? "badge-danger" : "badge-brand"
                        }`}
                      >
                        {item.exceedsThreshold ? t.alertTriggered : t.regularStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>
  );
}
