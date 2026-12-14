import React, { useMemo, useState } from "react";

function computeLectureHours(startTime, endTime) {
  if (!startTime || !endTime) return 2;
  const [sh, sm] = String(startTime).split(":").map(Number);
  const [eh, em] = String(endTime).split(":").map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return 2;
  const diff = (eh * 60 + em - (sh * 60 + sm)) / 60;
  return diff > 0 ? Number(diff.toFixed(2)) : 2;
}

const STATUS_LABELS = {
  active: { ar: "نشط", en: "Active" },
  available: { ar: "متاح", en: "Available" },
  on_leave: { ar: "أجازة", en: "On Leave" },
  inactive: { ar: "غير نشط", en: "Inactive" }
};

export default function LecturersView({
  t,
  lang,
  state,
  onUpdateState,
  lecturerQuery = "",
  onSelectTab
}) {
  const lecturers = Array.isArray(state?.lecturers) ? state.lecturers : [];
  const lectures = Array.isArray(state?.lectures) ? state.lectures : [];

  const [searchTerm, setSearchTerm] = useState(lecturerQuery || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("active");
  const [errorMsg, setErrorMsg] = useState("");

  const weeklyHoursByLecturer = useMemo(() => {
    const map = {};
    for (const lec of lectures) {
      const key = (lec.lecturer || "").trim();
      if (!key) continue;
      const hrs = computeLectureHours(lec.startTime, lec.endTime);
      map[key] = Number(((map[key] || 0) + hrs).toFixed(2));
    }
    return map;
  }, [lectures]);

  const effectiveQuery = `${lecturerQuery || ""} ${searchTerm || ""}`.trim().toLowerCase();

  const filteredLecturers = useMemo(() => {
    return lecturers.filter((item) => {
      if (statusFilter !== "all" && (item.status || "active") !== statusFilter) {
        return false;
      }
      if (!effectiveQuery) return true;
      const hay = `${item.name || ""} ${item.nameEn || ""} ${item.specialty || ""} ${
        item.specialtyEn || ""
      } ${item.email || ""} ${item.phone || ""}`.toLowerCase();
      return hay.includes(effectiveQuery);
    });
  }, [lecturers, statusFilter, effectiveQuery]);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setSpecialty("");
    setEmail("");
    setPhone("");
    setStatus("active");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setName(item.name || "");
    setSpecialty(item.specialty || "");
    setEmail(item.email || "");
    setPhone(item.phone || "");
    setStatus(item.status || "active");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSpecialty = specialty.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (!cleanName || !cleanSpecialty) {
      setErrorMsg(
        lang === "en"
          ? "Please enter lecturer name and specialty."
          : "يرجى إدخال اسم المحاضر والتخصص."
      );
      return;
    }

    const existingItem = editingId ? lecturers.find((l) => l.id === editingId) : null;
    const oldName = existingItem ? (existingItem.name || "").trim() : "";

    const payload = {
      ...(existingItem || {}),
      id: editingId || `LEC-${Date.now().toString().slice(-5)}`,
      name: cleanName,
      nameEn: existingItem?.nameEn && existingItem.name !== cleanName ? cleanName : existingItem?.nameEn || cleanName,
      specialty: cleanSpecialty,
      specialtyEn:
        existingItem?.specialtyEn && existingItem.specialty !== cleanSpecialty
          ? cleanSpecialty
          : existingItem?.specialtyEn || cleanSpecialty,
      email: cleanEmail,
      phone: cleanPhone,
      status: status || "active"
    };

    const nextLecturers = editingId
      ? lecturers.map((l) => (l.id === editingId ? payload : l))
      : [payload, ...lecturers];

    // Keep schedule lecturer assignments synchronized if an existing lecturer name was renamed
    const nextLectures =
      editingId && oldName && oldName !== cleanName
        ? lectures.map((lec) =>
            (lec.lecturer || "").trim() === oldName ? { ...lec, lecturer: cleanName } : lec
          )
        : lectures;

    onUpdateState({
      ...state,
      lecturers: nextLecturers,
      lectures: nextLectures
    });

    setEditingId(null);
    setErrorMsg("");
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    const nextLecturers = lecturers.filter((l) => l.id !== id);
    onUpdateState({
      ...state,
      lecturers: nextLecturers
    });
  };

  const saveLabel =
    t?.saveBtn ||
    (editingId
      ? lang === "en"
        ? "Save Changes"
        : "حفظ التعديلات"
      : lang === "en"
      ? "Save Lecturer"
      : "حفظ المحاضر");

  return (
    <div className="view-stack">
      <section className="hero-card">
        <div>
          <div className="hero-kicker">{lang === "en" ? "Faculty" : "هيئة المحاضرين"}</div>
          <h1 className="hero-title">
            {lang === "en" ? "Lecturers & Specializations" : "المحاضرون والتخصصات"}
          </h1>
          <p className="hero-desc">
            {lang === "en"
              ? "Manage lecturers, specializations, and weekly teaching hours calculated automatically from the schedule."
              : "بيانات المحاضرين وتخصصاتهم وساعاتهم الأسبوعية المحسوبة من الجدول، مع إمكانية الإضافة والتعديل."}
          </p>
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            {lang === "en" ? "+ Add Lecturer" : "+ إضافة محاضر"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onSelectTab("schedule")}>
            {t.tabs.schedule}
          </button>
        </div>
      </section>

      <section className="card">
        <div className="toolbar-grid" style={{ marginBottom: 0 }}>
          <div className="form-group">
            <label htmlFor="lec-search-input" className="form-label">
              {lang === "en" ? "Search" : "بحث"}
            </label>
            <input
              id="lec-search-input"
              type="search"
              className="form-control"
              placeholder={lang === "en" ? "Lecturer name or specialty..." : "اسم المحاضر أو التخصص"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="lec-status-select" className="form-label">
              {lang === "en" ? "Status" : "الحالة"}
            </label>
            <select
              id="lec-status-select"
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">{lang === "en" ? "All" : "الكل"}</option>
              <option value="active">{lang === "en" ? "Active" : "نشط"}</option>
              <option value="available">{lang === "en" ? "Available" : "متاح"}</option>
              <option value="on_leave">{lang === "en" ? "On Leave" : "أجازة"}</option>
              <option value="inactive">{lang === "en" ? "Inactive" : "غير نشط"}</option>
            </select>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === "en" ? "Lecturer" : "المحاضر"}</th>
                <th>{lang === "en" ? "Specialty" : "التخصص"}</th>
                <th>{lang === "en" ? "Email" : "البريد"}</th>
                <th>{lang === "en" ? "Phone" : "الهاتف"}</th>
                <th>{lang === "en" ? "Weekly Hours" : "الساعات الأسبوعية"}</th>
                <th>{lang === "en" ? "Status" : "الحالة"}</th>
                <th>{t.statusCol}</th>
              </tr>
            </thead>
            <tbody>
              {filteredLecturers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    {lang === "en" ? "No matching lecturers found." : "لا توجد بيانات مطابقة للمحاضرين."}
                  </td>
                </tr>
              ) : (
                filteredLecturers.map((item) => {
                  const hours = weeklyHoursByLecturer[item.name] || 0;
                  const st = item.status || "active";
                  const badgeClass =
                    st === "on_leave" || st === "inactive" ? "badge-warn" : "badge-ok";
                  const labelObj = STATUS_LABELS[st] || STATUS_LABELS.active;
                  return (
                    <tr key={item.id}>
                      <td><strong>{lang === "en" ? item.nameEn || item.name : item.name}</strong></td>
                      <td>{lang === "en" ? item.specialtyEn || item.specialty : item.specialty}</td>
                      <td>{item.email || "—"}</td>
                      <td>{item.phone || "—"}</td>
                      <td>{hours} {lang === "en" ? "hrs" : "ساعة"}</td>
                      <td>
                        <span className={`badge ${badgeClass}`}>
                          {lang === "en" ? labelObj.en : labelObj.ar}
                        </span>
                      </td>
                      <td>
                        <div className="actions-row">
                          <button type="button" className="btn btn-secondary" onClick={() => openEditModal(item)}>
                            {t.editBtn}
                          </button>
                          <button type="button" className="btn btn-secondary" onClick={() => handleDelete(item.id)}>
                            {t.deleteBtn}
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
      </section>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="modal-card">
            <div className="modal-top-bar">
              <div>
                <div className="modal-kicker">{lang === "en" ? "Faculty" : "هيئة المحاضرين"}</div>
                <h2 className="modal-title">
                  {editingId
                    ? (lang === "en" ? "Edit Lecturer" : "تعديل بيانات محاضر")
                    : (lang === "en" ? "Add Lecturer" : "إضافة محاضر")}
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

            <form onSubmit={handleSave} className="modal-form-grid">
              <div className="form-group">
                <label className="form-label">{lang === "en" ? "Lecturer Name" : "اسم المحاضر"}</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{lang === "en" ? "Specialty" : "التخصص"}</label>
                <input
                  type="text"
                  className="form-control"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{lang === "en" ? "Email" : "البريد الإلكتروني"}</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{lang === "en" ? "Phone" : "رقم الهاتف"}</label>
                <input
                  type="text"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group full-span">
                <label className="form-label">{lang === "en" ? "Status" : "الحالة"}</label>
                <select
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="active">{lang === "en" ? "Active" : "نشط"}</option>
                  <option value="available">{lang === "en" ? "Available" : "متاح"}</option>
                  <option value="on_leave">{lang === "en" ? "On Leave" : "أجازة"}</option>
                  <option value="inactive">{lang === "en" ? "Inactive" : "غير نشط"}</option>
                </select>
              </div>

              {errorMsg && (
                <div className="feedback-banner feedback-error full-span" style={{ marginTop: 0 }}>
                  {errorMsg}
                </div>
              )}

              <div className="modal-footer-actions full-span">
                <button
                  type="submit"
                  className="btn btn-primary modal-submit-wide"
                  style={{
                    backgroundColor: "#0077b6",
                    color: "#ffffff",
                    borderColor: "#0077b6",
                    opacity: 1
                  }}
                >
                  {saveLabel}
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
