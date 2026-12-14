import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  ACADEMIC_PROGRAMS,
  computeAbsenceSummary,
  computeExpectedEndDate
} from "../data/initialData";

export default function StudentsView({
  t,
  lang,
  state,
  onUpdateState,
  studentQuery,
  onSelectTab
}) {
  const students = Array.isArray(state.students) ? state.students : [];
  const summary = useMemo(() => computeAbsenceSummary(state), [state]);

  const [localSearch, setLocalSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");
  const [academicFilter, setAcademicFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);

  const [name, setName] = useState("");
  const [attendanceMode, setAttendanceMode] = useState("حضوري");
  const [program, setProgram] = useState("دورة تدريبية");
  const [specialization, setSpecialization] = useState("");
  const [enrollmentDate, setEnrollmentDate] = useState("2026-12-12");
  const [phone, setPhone] = useState("+971 50 000 0000");
  const [email, setEmail] = useState("student@example.com");
  const [academicStatus, setAcademicStatus] = useState("منتظم");
  const [financialStatus, setFinancialStatus] = useState("متبقي");
  const [documentsStatus, setDocumentsStatus] = useState("ناقصة");

  const [feedback, setFeedback] = useState("");
  const [isError, setIsError] = useState(false);

  const nameInputRef = useRef(null);

  useEffect(() => {
    if (isModalOpen && nameInputRef.current) {
      setTimeout(() => {
        nameInputRef.current?.focus();
      }, 40);
    }
  }, [isModalOpen]);

  const openNewStudentModal = () => {
    setEditingStudentId(null);
    setName("");
    setAttendanceMode("حضوري");
    setProgram("دورة تدريبية");
    setSpecialization("");
    setEnrollmentDate(new Date().toISOString().slice(0, 10));
    setPhone("+971 50 000 0000");
    setEmail("student@example.com");
    setAcademicStatus("منتظم");
    setFinancialStatus("متبقي");
    setDocumentsStatus("ناقصة");
    setIsError(false);
    setFeedback("");
    setIsModalOpen(true);
  };

  const openEditStudentModal = (item) => {
    setEditingStudentId(item.studentId);
    setName(item.name || "");
    setAttendanceMode(item.attendanceMode || "حضوري");
    setProgram(item.program || "دورة تدريبية");
    setSpecialization(item.specialization || "");
    setEnrollmentDate(item.enrollmentDate || "2026-12-12");
    setPhone(item.phone || "+971 50 000 0000");
    setEmail(item.email || "student@example.com");
    setAcademicStatus(item.academicStatus || "منتظم");
    setFinancialStatus(item.financialStatus || "متبقي");
    setDocumentsStatus(item.documentsStatus || "ناقصة");
    setIsError(false);
    setFeedback("");
    setIsModalOpen(true);
  };

  const combinedQuery = `${studentQuery || ""} ${localSearch || ""}`.trim().toLowerCase();

  const filtered = useMemo(() => {
    return summary.filter((item) => {
      if (modeFilter !== "all" && item.attendanceMode !== modeFilter) return false;
      if (programFilter !== "all" && item.program !== programFilter) return false;
      if (academicFilter !== "all" && item.academicStatus !== academicFilter) return false;
      if (!combinedQuery) return true;

      return `${item.name || ""} ${item.nameEn || ""} ${item.program || ""} ${
        item.programEn || ""
      } ${item.specialization || ""} ${item.email || ""}`
        .toLowerCase()
        .includes(combinedQuery);
    });
  }, [summary, modeFilter, programFilter, academicFilter, combinedQuery]);

  const handleSaveStudent = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setIsError(true);
      setFeedback(t.studentValidationError);
      return;
    }

    const modeEnMap = {
      حضوري: "In-Person",
      "عن بُعد": "Remote"
    };
    const progObj = ACADEMIC_PROGRAMS.find((p) => p.name === program) || ACADEMIC_PROGRAMS[0];
    const acadEnMap = {
      منتظم: "Regular",
      موقوف: "Suspended",
      متخرج: "Graduated"
    };
    const finEnMap = {
      مسدد: "Paid",
      متبقي: "Balance Due",
      متأخر: "Overdue"
    };
    const docEnMap = {
      مكتملة: "Complete",
      ناقصة: "Incomplete"
    };

    const studentRecord = {
      id: editingStudentId || `STU-${String(students.length + 1).padStart(2, "0")}`,
      name: name.trim(),
      nameEn: name.trim(),
      program: progObj.name,
      programEn: progObj.nameEn,
      attendanceMode,
      attendanceModeEn: modeEnMap[attendanceMode] || attendanceMode,
      specialization: (specialization || "").trim() || progObj.name,
      specializationEn: (specialization || "").trim() || progObj.nameEn,
      enrollmentDate: enrollmentDate || new Date().toISOString().slice(0, 10),
      email: (email || "").trim() || "student@example.com",
      phone: (phone || "").trim() || "+971 50 000 0000",
      academicStatus,
      academicStatusEn: acadEnMap[academicStatus] || academicStatus,
      financialStatus,
      financialStatusEn: finEnMap[financialStatus] || financialStatus,
      documentsStatus,
      documentsStatusEn: docEnMap[documentsStatus] || documentsStatus
    };

    const nextStudents = editingStudentId
      ? students.map((s) => (s.id === editingStudentId ? studentRecord : s))
      : [...students, studentRecord];

    onUpdateState({
      ...state,
      students: nextStudents
    });

    setIsModalOpen(false);
    setEditingStudentId(null);
    setIsError(false);
    setFeedback(t.studentSavedSuccess);
  };

  const handleDeleteStudent = (studentId) => {
    const nextStudents = students.filter((s) => s.id !== studentId);
    const nextRecords = { ...(state.attendanceRecords || {}) };
    Object.keys(nextRecords).forEach((key) => {
      const dayMap = { ...(nextRecords[key] || {}) };
      if (Object.prototype.hasOwnProperty.call(dayMap, studentId)) {
        delete dayMap[studentId];
        nextRecords[key] = dayMap;
      }
    });
    const nextCerts = (state.certificates || []).filter((c) => c.studentId !== studentId);

    onUpdateState({
      ...state,
      students: nextStudents,
      attendanceRecords: nextRecords,
      certificates: nextCerts
    });
  };

  const computedPreviewEnd = computeExpectedEndDate(enrollmentDate, program);

  return (
    <div className="view-stack">
      <section className="hero-card">
        <div>
          <div className="hero-kicker">{t.tabs.students}</div>
          <h1 className="hero-title">{t.studentsHeroTitle}</h1>
          <p className="hero-desc">{t.studentsHeroDesc}</p>
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-primary" onClick={openNewStudentModal}>
            {t.registerStudentBtn}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onSelectTab("attendance")}>
            {t.manageAttendanceBtn}
          </button>
        </div>
      </section>

      {feedback && (
        <div className={`feedback-banner ${isError ? "feedback-error" : "feedback-success"}`}>
          {feedback}
        </div>
      )}

      <section className="programs-grid">
        {ACADEMIC_PROGRAMS.map((prog) => {
          const count = students.filter((s) => s.program === prog.name).length;
          return (
            <div
              key={prog.id}
              className={`program-summary-card ${programFilter === prog.name ? "selected" : ""}`}
              onClick={() =>
                setProgramFilter((prev) => (prev === prog.name ? "all" : prog.name))
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setProgramFilter((prev) => (prev === prog.name ? "all" : prog.name));
                }
              }}
            >
              <div className="program-card-title">{lang === "en" ? prog.nameEn : prog.name}</div>
              <div className="program-card-duration">
                {lang === "en" ? prog.durationLabelEn : prog.durationLabel}
              </div>
              <div className="program-card-count">
                {count} {t.enrolledStudentsCount}
              </div>
            </div>
          );
        })}
      </section>

      <section className="card">
        <div className="toolbar-grid" style={{ marginBottom: 0 }}>
          <div className="form-group">
            <label htmlFor="stu-filter-search" className="form-label">
              {lang === "en" ? "Search" : "بحث"}
            </label>
            <input
              id="stu-filter-search"
              type="search"
              className="form-control"
              placeholder={
                lang === "en" ? "Student name or specialization..." : "اسم الطالب أو التخصص"
              }
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="stu-filter-mode" className="form-label">
              {t.attendanceModeLabel}
            </label>
            <select
              id="stu-filter-mode"
              className="form-control"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
            >
              <option value="all">{t.allFilterOption}</option>
              <option value="حضوري">{t.inPersonOption}</option>
              <option value="عن بُعد">{t.remoteOption}</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="stu-filter-program" className="form-label">
              {t.programCol}
            </label>
            <select
              id="stu-filter-program"
              className="form-control"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              <option value="all">
                {lang === "en" ? "All Programs" : "كل البرامج"}
              </option>
              {ACADEMIC_PROGRAMS.map((prog) => (
                <option key={prog.id} value={prog.name}>
                  {lang === "en" ? prog.nameEn : prog.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="stu-filter-academic" className="form-label">
              {t.academicStatusLabel}
            </label>
            <select
              id="stu-filter-academic"
              className="form-control"
              value={academicFilter}
              onChange={(e) => setAcademicFilter(e.target.value)}
            >
              <option value="all">{t.allFilterOption}</option>
              <option value="منتظم">{lang === "en" ? "Regular" : "منتظم"}</option>
              <option value="موقوف">{lang === "en" ? "Suspended" : "موقوف"}</option>
              <option value="متخرج">{lang === "en" ? "Graduated" : "متخرج"}</option>
            </select>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t.studentCol}</th>
                <th>{t.programCol}</th>
                <th>{t.attendanceModeLabel}</th>
                <th>{t.specializationLabel}</th>
                <th>{t.enrollmentDateLabel}</th>
                <th>{t.expectedEndCol}</th>
                <th>{t.academicStatusLabel}</th>
                <th>{t.financialStatusLabel}</th>
                <th>{t.documentsStatusLabel}</th>
                <th>{t.statusCol}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="empty-cell">
                    {t.noStudentsMatch}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.studentId}>
                    <td>
                      <strong>{lang === "en" ? item.nameEn : item.name}</strong>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        {item.email}
                      </div>
                    </td>
                    <td>{lang === "en" ? item.programEn : item.program}</td>
                    <td>{lang === "en" ? item.attendanceModeEn : item.attendanceMode}</td>
                    <td>{lang === "en" ? item.specializationEn : item.specialization}</td>
                    <td>{item.enrollmentDate}</td>
                    <td>{item.expectedEndDate || "-"}</td>
                    <td>
                      <span className="badge badge-ok">
                        {lang === "en" ? item.academicStatusEn : item.academicStatus}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.financialStatus === "مسدد" ? "badge-ok" : "badge-warn"
                        }`}
                      >
                        {lang === "en" ? item.financialStatusEn : item.financialStatus}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.documentsStatus === "مكتملة" ? "badge-brand" : "badge-danger"
                        }`}
                      >
                        {lang === "en" ? item.documentsStatusEn : item.documentsStatus}
                      </span>
                    </td>
                    <td>
                      <div className="actions-row">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => openEditStudentModal(item)}
                        >
                          {t.editBtn}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleDeleteStudent(item.studentId)}
                        >
                          {t.deleteBtn}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="modal-card">
            <div className="modal-top-bar">
              <div>
                <div className="modal-kicker">{t.studentModalKicker}</div>
                <h2 id="student-modal-title" className="modal-title">
                  {editingStudentId ? t.editStudentTitle : t.registerStudentTitle}
                </h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
                aria-label={t.cancelBtn}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="modal-form-grid">
              <div className="form-group full-span">
                <label htmlFor="modal-stu-name" className="form-label">
                  {t.studentNameLabel}
                </label>
                <input
                  id="modal-stu-name"
                  ref={nameInputRef}
                  type="text"
                  className="form-control"
                  placeholder={t.studentNamePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-mode" className="form-label">
                  {t.attendanceModeLabel}
                </label>
                <select
                  id="modal-stu-mode"
                  className="form-control"
                  value={attendanceMode}
                  onChange={(e) => setAttendanceMode(e.target.value)}
                >
                  <option value="حضوري">{t.inPersonOption}</option>
                  <option value="عن بُعد">{t.remoteOption}</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-program" className="form-label">
                  {t.programCol}
                </label>
                <select
                  id="modal-stu-program"
                  className="form-control"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                >
                  {ACADEMIC_PROGRAMS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {lang === "en" ? p.nameEn : p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-spec" className="form-label">
                  {t.specializationLabel}
                </label>
                <input
                  id="modal-stu-spec"
                  type="text"
                  className="form-control"
                  placeholder={t.specializationPlaceholder}
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-enroll" className="form-label">
                  {t.enrollmentDateLabel}
                </label>
                <input
                  id="modal-stu-enroll"
                  type="date"
                  className="form-control"
                  value={enrollmentDate}
                  onChange={(e) => setEnrollmentDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-phone" className="form-label">
                  {t.phoneLabel}
                </label>
                <input
                  id="modal-stu-phone"
                  type="text"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-email" className="form-label">
                  {t.emailLabel}
                </label>
                <input
                  id="modal-stu-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-academic" className="form-label">
                  {t.academicStatusLabel}
                </label>
                <select
                  id="modal-stu-academic"
                  className="form-control"
                  value={academicStatus}
                  onChange={(e) => setAcademicStatus(e.target.value)}
                >
                  <option value="منتظم">{lang === "en" ? "Regular" : "منتظم"}</option>
                  <option value="موقوف">{lang === "en" ? "Suspended" : "موقوف"}</option>
                  <option value="متخرج">{lang === "en" ? "Graduated" : "متخرج"}</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modal-stu-financial" className="form-label">
                  {t.financialStatusLabel}
                </label>
                <select
                  id="modal-stu-financial"
                  className="form-control"
                  value={financialStatus}
                  onChange={(e) => setFinancialStatus(e.target.value)}
                >
                  <option value="مسدد">{lang === "en" ? "Paid" : "مسدد"}</option>
                  <option value="متبقي">{lang === "en" ? "Balance Due" : "متبقي"}</option>
                  <option value="متأخر">{lang === "en" ? "Overdue" : "متأخر"}</option>
                </select>
              </div>

              <div className="form-group full-span">
                <label htmlFor="modal-stu-docs" className="form-label">
                  {t.documentsStatusLabel}
                </label>
                <select
                  id="modal-stu-docs"
                  className="form-control"
                  value={documentsStatus}
                  onChange={(e) => setDocumentsStatus(e.target.value)}
                >
                  <option value="ناقصة">{lang === "en" ? "Incomplete" : "ناقصة"}</option>
                  <option value="مكتملة">{lang === "en" ? "Complete" : "مكتملة"}</option>
                </select>
              </div>

              <div className="full-span" style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                {t.expectedEndCol}: <strong>{computedPreviewEnd || "-"}</strong>
              </div>

              {feedback && isError && (
                <div className="feedback-banner feedback-error full-span" style={{ marginTop: 0 }}>
                  {feedback}
                </div>
              )}

              <div className="modal-footer-actions full-span">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  {t.cancelBtn}
                </button>
                <button type="submit" className="btn btn-primary modal-submit-wide">
                  {t.saveStudentBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
