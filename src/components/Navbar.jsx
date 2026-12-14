import React, { useState } from "react";

export default function Navbar({
  t,
  activeTab,
  onSelectTab,
  onOpenNewLectureChip,
  theme,
  onToggleTheme,
  lang,
  onToggleLang
}) {
  const [logoSrc, setLogoSrc] = useState("/assets/logo.png");
  const [hideLogo, setHideLogo] = useState(false);

  const navItems = [
    { id: "dashboard", label: t.tabs.dashboard },
    { id: "schedule", label: t.tabs.schedule },
    { id: "lecturers", label: t.tabs.lecturers },
    { id: "students", label: t.tabs.students },
    { id: "attendance", label: t.tabs.attendance }
  ];

  const handleImgError = () => {
    if (logoSrc === "/assets/logo.png") {
      setLogoSrc("/logo.png");
    } else if (logoSrc === "/logo.png") {
      setLogoSrc("/favicon.png");
    } else {
      setHideLogo(true);
    }
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <div
          className="brand-cluster"
          role="button"
          tabIndex={0}
          onClick={() => onSelectTab("dashboard")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onSelectTab("dashboard");
          }}
        >
          {!hideLogo && (
            <div className="brand-logo-wrap">
              <img
                src={logoSrc}
                onError={handleImgError}
                alt="معهد البيان للخدمات التعليمية"
                className="brand-logo-img"
              />
            </div>
          )}
          <div className="brand-text-group">
            <div className="brand-main-title">{t.instituteName}</div>
            <div className="brand-sub-title">{t.dashboardSubtitle}</div>
            <div className="brand-dept-line">{t.deptLine}</div>
          </div>
        </div>

        <div className="nav-controls-wrap">
          <nav className="nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${activeTab === item.id ? "active" : ""}`}
                onClick={() => onSelectTab(item.id)}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              className="new-lecture-chip"
              onClick={onOpenNewLectureChip}
            >
              {t.newLectureChip}
            </button>
          </nav>

          <div className="icon-toggles">
            <button
              type="button"
              className="icon-toggle-btn"
              onClick={onToggleTheme}
              title={theme === "dark" ? t.themeLight : t.themeDark}
              aria-label="Toggle Light/Dark Theme"
            >
              <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
              <span>{theme === "dark" ? t.themeLight : t.themeDark}</span>
            </button>

            <button
              type="button"
              className="icon-toggle-btn"
              onClick={onToggleLang}
              title="Switch Arabic / English"
              aria-label="Toggle Arabic/English Language"
            >
              <span aria-hidden="true">🌐</span>
              <span>{t.langLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
