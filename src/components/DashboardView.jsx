import React from "react";

export default function DashboardView({
  t,
  lang,
  state,
  summary,
  onSelectTab,
  onResetDemo
}) {
  const atRisk = summary.filter((item) => item.exceedsThreshold);
  const totalSessions = Object.keys(state.attendanceRecords || {}).length;

  return (
    <>
      <section className="hero-card">
        <div>
          <div className="hero-kicker">{t.tabs.dashboard}</div>
          <h1 className="hero-title">{t.heroDashboardTitle}</h1>
          <p className="hero-desc">{t.heroDashboardDesc}</p>
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-primary" onClick={() => onSelectTab("attendance")}>
            {t.manageAttendanceBtn}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onResetDemo}>
            {t.resetDemoBtn}
          </button>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">{t.statsLectures}</div>
          <div className="stat-value">{state.lectures.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.statsStudents}</div>
          <div className="stat-value">{state.students.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.statsSessions}</div>
          <div className="stat-value">{totalSessions}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t.statsCertificates}</div>
          <div className="stat-value">{state.certificates.length}</div>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{t.atRiskTitle}</h2>
            <p className="card-note">{t.atRiskNote}</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t.studentCol}</th>
                <th>{t.programCol}</th>
                <th>{t.sessionsCol}</th>
                <th>{t.absentCol}</th>
                <th>{t.absenceRateCol}</th>
                <th>{t.alertCol}</th>
              </tr>
            </thead>
            <tbody>
              {!atRisk.length ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    {t.noAtRisk}
                  </td>
                </tr>
              ) : (
                atRisk.map((item) => (
                  <tr key={item.studentId}>
                    <td>
                      <strong>{lang === "en" ? item.nameEn : item.name}</strong>
                    </td>
                    <td>{lang === "en" ? item.programEn : item.program}</td>
                    <td>{item.recordedSessions}</td>
                    <td>{item.absentCount}</td>
                    <td>
                      <span className="badge badge-danger">{item.absenceRate}%</span>
                    </td>
                    <td>
                      <span className="badge badge-danger">{t.alertTriggered}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
