import React, { useState, useEffect } from "react";
import {
  INITIAL_STATE,
  STORAGE_KEY,
  normalizeState,
  computeAbsenceSummary
} from "./data/initialData";
import { TRANSLATIONS } from "./data/translations";
import Navbar from "./components/Navbar";
import GlobalSearchBar from "./components/GlobalSearchBar";
import DashboardView from "./components/DashboardView";
import AttendanceView from "./components/AttendanceView";
import ScheduleView from "./components/ScheduleView";
import StudentsView from "./components/StudentsView";
import LecturersView from "./components/LecturersView";

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      return INITIAL_STATE;
    }
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [theme, setTheme] = useState(() => window.localStorage.getItem("albayan_theme") || "light");
  const [lang, setLang] = useState(() => window.localStorage.getItem("albayan_lang") || "ar");
  const [focusNewFormSignal, setFocusNewFormSignal] = useState(0);

  const [lecturerQuery, setLecturerQuery] = useState("");
  const [studentQuery, setStudentQuery] = useState("");
  const [scheduleQuery, setScheduleQuery] = useState("");

  const [externalTimingFilter, setExternalTimingFilter] = useState("all");
  const [highlightedLectureId, setHighlightedLectureId] = useState("");
  const [preselectedStudentId, setPreselectedStudentId] = useState("");

  const t = TRANSLATIONS[lang] || TRANSLATIONS.ar;
  const summary = computeAbsenceSummary(state);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("albayan_theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    window.localStorage.setItem("albayan_lang", lang);
  }, [lang]);

  const handleUpdateState = (nextState) => {
    const normalized = normalizeState(nextState);
    setState(normalized);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  };

  const handleResetDemo = () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
    setState(INITIAL_STATE);
    setLecturerQuery("");
    setStudentQuery("");
    setScheduleQuery("");
    setExternalTimingFilter("all");
    setHighlightedLectureId("");
    setPreselectedStudentId("");
  };

  const handleOpenNewLectureChip = () => {
    setActiveTab("schedule");
    setFocusNewFormSignal((prev) => prev + 1);
  };

  const handleSelectScheduleFilterAndFocus = (lecture) => {
    if (lecture) {
      setExternalTimingFilter(lecture.timingStatus === "active" ? "active" : "upcoming");
      setHighlightedLectureId(lecture.id);
    }
    setActiveTab("schedule");
  };

  const handleSelectStudentForAttendance = (student) => {
    if (student && student.id) {
      setPreselectedStudentId(student.id);
    }
    setActiveTab("attendance");
  };

  const handleSelectLecturerFilter = (lecturerName) => {
    if (lecturerName) {
      setLecturerQuery(lecturerName);
    }
    setActiveTab("lecturers");
  };

  return (
    <>
      <Navbar
        t={t}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNewLectureChip={handleOpenNewLectureChip}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "ar" ? "en" : "ar"))}
      />

      <main className="page-container">
        <GlobalSearchBar
          t={t}
          lang={lang}
          state={state}
          lecturerQuery={lecturerQuery}
          setLecturerQuery={setLecturerQuery}
          studentQuery={studentQuery}
          setStudentQuery={setStudentQuery}
          scheduleQuery={scheduleQuery}
          setScheduleQuery={setScheduleQuery}
          onSelectTab={setActiveTab}
          onSelectScheduleFilterAndFocus={handleSelectScheduleFilterAndFocus}
          onSelectStudentForAttendance={handleSelectStudentForAttendance}
          onSelectLecturerFilter={handleSelectLecturerFilter}
        />

        {activeTab === "dashboard" && (
          <DashboardView
            t={t}
            lang={lang}
            state={state}
            summary={summary}
            onSelectTab={setActiveTab}
            onResetDemo={handleResetDemo}
          />
        )}

        {activeTab === "attendance" && (
          <AttendanceView
            t={t}
            lang={lang}
            state={state}
            onUpdateState={handleUpdateState}
            onSelectTab={setActiveTab}
            preselectedStudentId={preselectedStudentId}
          />
        )}

        {activeTab === "schedule" && (
          <ScheduleView
            t={t}
            lang={lang}
            state={state}
            onUpdateState={handleUpdateState}
            onSelectTab={setActiveTab}
            focusNewFormSignal={focusNewFormSignal}
            externalTimingFilter={externalTimingFilter}
            highlightedLectureId={highlightedLectureId}
            scheduleQuery={scheduleQuery}
            onClearHighlightedLecture={() => setHighlightedLectureId("")}
          />
        )}

        {activeTab === "students" && (
          <StudentsView
            t={t}
            lang={lang}
            state={state}
            onUpdateState={handleUpdateState}
            studentQuery={studentQuery}
            onSelectTab={setActiveTab}
          />
        )}

        {activeTab === "lecturers" && (
          <LecturersView
            t={t}
            lang={lang}
            state={state}
            onUpdateState={handleUpdateState}
            lecturerQuery={lecturerQuery}
            onSelectTab={setActiveTab}
          />
        )}
      </main>

      <footer className="site-footer">{t.footerCredit}</footer>
    </>
  );
}
