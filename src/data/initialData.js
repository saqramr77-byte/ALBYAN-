export const STORAGE_KEY = "albayan_attendance_react_v2";

export const ACADEMIC_PROGRAMS = [
  {
    id: "training_course",
    name: "دورة تدريبية",
    nameEn: "Training Course",
    durationLabel: "شهران (60 يوماً)",
    durationLabelEn: "2 Months (60 Days)",
    durationDays: 60
  },
  {
    id: "professional_master",
    name: "ماجستير مهني",
    nameEn: "Professional Master",
    durationLabel: "6 أشهر (180 يوماً)",
    durationLabelEn: "6 Months (180 Days)",
    durationDays: 180
  },
  {
    id: "professional_doctorate",
    name: "دكتوراه مهنية",
    nameEn: "Professional Doctorate",
    durationLabel: "8 أشهر (240 يوماً)",
    durationLabelEn: "8 Months (240 Days)",
    durationDays: 240
  }
];

export const INITIAL_STATE = {
  lectures: [
    {
      id: "LEC-101",
      title: "الذكاء الاصطناعي التطبيقي وهندسة البرومبت - جلسة 1",
      titleEn: "Applied AI & Prompt Engineering - Session 1",
      program: "دورة تدريبية",
      programEn: "Training Course",
      track: "دبلوم الذكاء الاصطناعي التطبيقي",
      trackEn: "Applied AI Diploma",
      lecturer: "د. هاشم غريب",
      lecturerEn: "Dr. Hashem Gharib",
      scheduleDay: "السبت",
      scheduleDayEn: "Saturday",
      sessionTime: "10:00 - 12:00",
      startTime: "10:00",
      endTime: "12:00",

      notes: "",
      defaultDate: "2026-12-12",
      timingStatus: "active"
    },
    {
      id: "LEC-102",
      title: "بناء الأنظمة التفاعلية بالـ React - جلسة 2",
      titleEn: "Building Interactive React Systems - Session 2",
      program: "ماجستير مهني",
      programEn: "Professional Master",
      track: "هندسة البرمجيات وتطبيقات الويب",
      trackEn: "Software & Web Engineering",
      lecturer: "د. هاشم غريب",
      lecturerEn: "Dr. Hashem Gharib",
      scheduleDay: "الثلاثاء",
      scheduleDayEn: "Tuesday",
      sessionTime: "18:00 - 20:00",
      startTime: "18:00",
      endTime: "20:00",

      notes: "",
      defaultDate: "2026-12-15",
      timingStatus: "upcoming"
    },
    {
      id: "LEC-201",
      title: "إدارة الشبكات والأمن السيبراني العملي",
      titleEn: "Practical Networks & Cybersecurity Administration",
      program: "دكتوراه مهنية",
      programEn: "Professional Doctorate",
      track: "البنية التحتية والأمن السيبراني",
      trackEn: "Infrastructure & Cybersecurity",
      lecturer: "م. طارق منصور",
      lecturerEn: "Eng. Tarek Mansour",
      scheduleDay: "الأحد",
      scheduleDayEn: "Sunday",
      sessionTime: "14:00 - 16:00",
      startTime: "14:00",
      endTime: "16:00",

      notes: "فترة استراحة (أوفر تايم)",
      defaultDate: "2026-12-13",
      timingStatus: "upcoming"
    },
    {
      id: "LEC-202",
      title: "تحليل البيانات ولوحات ذكاء الأعمال",
      titleEn: "Data Analytics & BI Dashboards",
      program: "ماجستير مهني",
      programEn: "Professional Master",
      track: "تحليل البيانات وذكاء الأعمال",
      trackEn: "Data Analytics & BI",
      lecturer: "أ. ندى حسن",
      lecturerEn: "Ms. Nada Hassan",
      scheduleDay: "الإثنين",
      scheduleDayEn: "Monday",
      sessionTime: "16:00 - 18:00",
      startTime: "16:00",
      endTime: "18:00",

      notes: "",
      defaultDate: "2026-12-14",
      timingStatus: "active"
    }
  ],
  students: [
    {
      id: "STU-01",
      name: "أحمد محمود السيد",
      nameEn: "Ahmed Mahmoud El-Sayed",
      program: "دورة تدريبية",
      programEn: "Training Course",
      attendanceMode: "حضوري",
      attendanceModeEn: "In-Person",
      specialization: "الذكاء الاصطناعي التطبيقي",
      specializationEn: "Applied AI",
      enrollmentDate: "2026-10-15",
      email: "ahmed@example.com",
      phone: "+971 50 111 2233",
      academicStatus: "منتظم",
      academicStatusEn: "Regular",
      financialStatus: "مسدد",
      financialStatusEn: "Paid",
      documentsStatus: "مكتملة",
      documentsStatusEn: "Complete"
    },
    {
      id: "STU-02",
      name: "سارة إبراهيم حسن",
      nameEn: "Sara Ibrahim Hassan",
      program: "ماجستير مهني",
      programEn: "Professional Master",
      attendanceMode: "عن بُعد",
      attendanceModeEn: "Remote",
      specialization: "هندسة البرمجيات والـ AI",
      specializationEn: "Software Engineering & AI",
      enrollmentDate: "2026-07-01",
      email: "sara@example.com",
      phone: "+971 50 222 3344",
      academicStatus: "منتظم",
      academicStatusEn: "Regular",
      financialStatus: "مسدد",
      financialStatusEn: "Paid",
      documentsStatus: "مكتملة",
      documentsStatusEn: "Complete"
    },
    {
      id: "STU-03",
      name: "كريم أشرف عبد الله",
      nameEn: "Karim Ashraf Abdallah",
      program: "دورة تدريبية",
      programEn: "Training Course",
      attendanceMode: "حضوري",
      attendanceModeEn: "In-Person",
      specialization: "الذكاء الاصطناعي التطبيقي",
      specializationEn: "Applied AI",
      enrollmentDate: "2026-10-20",
      email: "karim@example.com",
      phone: "+971 50 333 4455",
      academicStatus: "منتظم",
      academicStatusEn: "Regular",
      financialStatus: "متبقي",
      financialStatusEn: "Balance Due",
      documentsStatus: "ناقصة",
      documentsStatusEn: "Incomplete"
    },
    {
      id: "STU-04",
      name: "مريم خالد فتحي",
      nameEn: "Mariam Khaled Fathy",
      program: "دكتوراه مهنية",
      programEn: "Professional Doctorate",
      attendanceMode: "حضوري",
      attendanceModeEn: "In-Person",
      specialization: "البنية التحتية والأمن السيبراني",
      specializationEn: "Infrastructure & Cybersecurity",
      enrollmentDate: "2026-05-10",
      email: "mariam@example.com",
      phone: "+971 50 444 5566",
      academicStatus: "منتظم",
      academicStatusEn: "Regular",
      financialStatus: "مسدد",
      financialStatusEn: "Paid",
      documentsStatus: "مكتملة",
      documentsStatusEn: "Complete"
    }
  ],
  lecturers: [
    {
      id: "LCT-01",
      name: "د. هاشم غريب",
      nameEn: "Dr. Hashem Gharib",
      specialty: "الذكاء الاصطناعي التطبيقي والأنظمة والمناهج",
      specialtyEn: "Applied AI, Enterprise Systems & Curriculum",
      coursesCount: 2
    },
    {
      id: "LCT-02",
      name: "م. طارق منصور",
      nameEn: "Eng. Tarek Mansour",
      specialty: "الشبكات والأنظمة والأمن السيبراني",
      specialtyEn: "Networks, Systems & Cybersecurity",
      coursesCount: 1
    },
    {
      id: "LCT-03",
      name: "أ. ندى حسن",
      nameEn: "Ms. Nada Hassan",
      specialty: "تحليل البيانات ولوحات ذكاء الأعمال",
      specialtyEn: "Data Analytics & BI Dashboards",
      coursesCount: 1
    }
  ],
  attendanceRecords: {
    "LEC-101__2026-12-05": {
      "STU-01": "present",
      "STU-03": "absent"
    },
    "LEC-101__2026-12-08": {
      "STU-01": "present",
      "STU-03": "absent"
    },
    "LEC-101__2026-12-10": {
      "STU-01": "present",
      "STU-03": "absent"
    },
    "LEC-201__2026-12-06": {
      "STU-04": "present"
    },
    "LEC-201__2026-12-09": {
      "STU-04": "absent"
    }
  },
  certificates: [
    {
      certNumber: "ALB-2026-1001",
      studentId: "STU-01",
      studentName: "أحمد محمود السيد",
      studentNameEn: "Ahmed Mahmoud El-Sayed",
      program: "دورة تدريبية",
      programEn: "Training Course",
      grade: "امتياز",
      issuedDate: "2026-12-10"
    }
  ]
};

export function getProgramDurationDays(programName) {
  const p = (programName || "").trim();
  if (p.includes("دكتوراه") || p.toLowerCase().includes("doctorate")) return 240;
  if (p.includes("ماجستير") || p.toLowerCase().includes("master")) return 180;
  return 60;
}

export function computeExpectedEndDate(enrollmentDate, programName) {
  if (!enrollmentDate) return "";
  const base = new Date(`${enrollmentDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return "";
  const days = getProgramDurationDays(programName);
  const end = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
  return end.toISOString().slice(0, 10);
}

function timeToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return null;
  const parts = hhmm.trim().split(":");
  if (parts.length < 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function parseSessionTimeRange(lec) {
  let startMin = timeToMinutes(lec.startTime);
  let endMin = timeToMinutes(lec.endTime);

  if ((startMin === null || endMin === null) && lec.sessionTime) {
    const clean = String(lec.sessionTime).replace(/\s+/g, " ").trim();
    const parts = clean.split("-").map((s) => s.trim());
    if (parts.length === 2) {
      const parse12Or24 = (str) => {
        const ampmMatch = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (ampmMatch) {
          let h = Number(ampmMatch[1]);
          const m = Number(ampmMatch[2]);
          const period = ampmMatch[3].toUpperCase();
          if (period === "PM" && h < 12) h += 12;
          if (period === "AM" && h === 12) h = 0;
          return h * 60 + m;
        }
        return timeToMinutes(str);
      };
      startMin = parse12Or24(parts[0]);
      endMin = parse12Or24(parts[1]);
    }
  }

  if (startMin === null || endMin === null) {
    return { startMin: 10 * 60, endMin: 12 * 60, durationHours: 2, overtimeHours: 0, isBreakOvertime: false };
  }

  let diffMin = endMin - startMin;
  if (diffMin <= 0) diffMin = 120;
  const durationHours = Number((diffMin / 60).toFixed(2));

  // Official hours: 10:00 (600) to 20:00 (1200); break window: 14:00 (840) to 16:00 (960) counts as overtime
  const breakStart = 14 * 60;
  const breakEnd = 16 * 60;
  const overlapBreakMin = Math.max(0, Math.min(endMin, breakEnd) - Math.max(startMin, breakStart));

  const outsideBeforeMin = Math.max(0, Math.min(endMin, 600) - startMin);
  const outsideAfterMin = Math.max(0, endMin - Math.max(startMin, 1200));

  const overtimeMin = overlapBreakMin + outsideBeforeMin + outsideAfterMin;
  const overtimeHours = Number((overtimeMin / 60).toFixed(2));

  return {
    startMin,
    endMin,
    durationHours,
    overtimeHours,
    isBreakOvertime: overlapBreakMin > 0
  };
}

export function analyzeScheduleConflictsAndMetrics(lectures) {
  const list = Array.isArray(lectures) ? lectures : [];
  let totalHours = 0;
  let totalOvertimeHours = 0;
  const conflictMap = {};

  const analyzed = list.map((lec) => {
    const info = parseSessionTimeRange(lec);
    totalHours += info.durationHours;
    totalOvertimeHours += info.overtimeHours;
    return {
      ...lec,
      durationHours: info.durationHours,
      overtimeHours: info.overtimeHours,
      isBreakOvertime: info.isBreakOvertime,
      startMin: info.startMin,
      endMin: info.endMin
    };
  });

  for (let i = 0; i < analyzed.length; i++) {
    for (let j = i + 1; j < analyzed.length; j++) {
      const a = analyzed[i];
      const b = analyzed[j];
      const sameDay = (a.scheduleDay || "") === (b.scheduleDay || "");
      const overlapsTime = sameDay && a.startMin < b.endMin && b.startMin < a.endMin;
      if (!overlapsTime) continue;

      const sameLecturer =
        (a.lecturer || "").trim().toLowerCase() === (b.lecturer || "").trim().toLowerCase();

      if (sameLecturer) {
        const reason = "تعارض موعد المحاضر";
        conflictMap[a.id] = reason;
        conflictMap[b.id] = reason;
      }
    }
  }

  return {
    items: analyzed,
    totalLectures: analyzed.length,
    totalHours: Number(totalHours.toFixed(1)),
    totalOvertimeHours: Number(totalOvertimeHours.toFixed(1)),
    conflictCount: Object.keys(conflictMap).length,
    conflictMap
  };
}

export function normalizeState(rawParsed) {
  if (!rawParsed || typeof rawParsed !== "object") {
    return INITIAL_STATE;
  }

  const rawStudents = Array.isArray(rawParsed.students) ? rawParsed.students : INITIAL_STATE.students;
  const migratedStudents = rawStudents.map((stu, idx) => ({
    id: stu.id || `STU-${String(idx + 1).padStart(2, "0")}`,
    name: stu.name || "",
    nameEn: stu.nameEn || stu.name || "",
    program: stu.program || "دورة تدريبية",
    programEn: stu.programEn || stu.program || "Training Course",
    attendanceMode: stu.attendanceMode || "حضوري",
    attendanceModeEn: stu.attendanceModeEn || "In-Person",
    specialization: stu.specialization || stu.program || "تخصص عام",
    specializationEn: stu.specializationEn || stu.specialization || "General Track",
    enrollmentDate: stu.enrollmentDate || "2026-10-01",
    email: stu.email || "student@example.com",
    phone: stu.phone || "+971 50 000 0000",
    academicStatus: stu.academicStatus || "منتظم",
    academicStatusEn: stu.academicStatusEn || "Regular",
    financialStatus: stu.financialStatus || "مسدد",
    financialStatusEn: stu.financialStatusEn || "Paid",
    documentsStatus: stu.documentsStatus || "مكتملة",
    documentsStatusEn: stu.documentsStatusEn || "Complete"
  }));

  const rawLectures = Array.isArray(rawParsed.lectures) ? rawParsed.lectures : INITIAL_STATE.lectures;
  const migratedLectures = rawLectures.map((lec, idx) => ({
    id: lec.id || `LEC-${100 + idx + 1}`,
    title: lec.title || "",
    titleEn: lec.titleEn || lec.title || "",
    program: lec.program || "دورة تدريبية",
    programEn: lec.programEn || lec.program || "Training Course",
    track: lec.track || lec.program || "",
    trackEn: lec.trackEn || lec.track || "",
    lecturer: lec.lecturer || "د. هاشم غريب",
    lecturerEn: lec.lecturerEn || lec.lecturer || "Dr. Hashem Gharib",
    scheduleDay: lec.scheduleDay || "السبت",
    scheduleDayEn: lec.scheduleDayEn || lec.scheduleDay || "Saturday",
    sessionTime: lec.sessionTime || "10:00 - 12:00",
    startTime: lec.startTime || "10:00",
    endTime: lec.endTime || "12:00",

    notes: lec.notes || "",
    defaultDate: lec.defaultDate || "2026-12-12",
    timingStatus: lec.timingStatus || "upcoming",
    activatedAt: lec.activatedAt || "",
    cancelledReason: lec.cancelledReason || "",
    cancelledAt: lec.cancelledAt || ""
  }));

  return {
    lectures: migratedLectures,
    students: migratedStudents,
    lecturers: Array.isArray(rawParsed.lecturers) ? rawParsed.lecturers : INITIAL_STATE.lecturers,
    attendanceRecords:
      rawParsed.attendanceRecords && typeof rawParsed.attendanceRecords === "object"
        ? rawParsed.attendanceRecords
        : INITIAL_STATE.attendanceRecords,
    certificates: Array.isArray(rawParsed.certificates)
      ? rawParsed.certificates
      : INITIAL_STATE.certificates
  };
}

export function computeAbsenceSummary(state) {
  const sessionKeys = Object.keys(state.attendanceRecords || {});
  const students = Array.isArray(state.students) ? state.students : [];
  return students.map((student) => {
    let recordedSessions = 0;
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;

    sessionKeys.forEach((key) => {
      const dayMap = state.attendanceRecords[key] || {};
      if (Object.prototype.hasOwnProperty.call(dayMap, student.id)) {
        recordedSessions += 1;
        const status = dayMap[student.id];
        if (status === "present") presentCount += 1;
        else if (status === "absent") absentCount += 1;
        else if (status === "late") lateCount += 1;
      }
    });

    const absenceRate = recordedSessions > 0 ? (absentCount / recordedSessions) * 100 : 0;
    const exceedsThreshold = absenceRate > 25;

    return {
      studentId: student.id,
      name: student.name,
      nameEn: student.nameEn || student.name,
      program: student.program,
      programEn: student.programEn || student.program,
      attendanceMode: student.attendanceMode || "حضوري",
      attendanceModeEn: student.attendanceModeEn || "In-Person",
      specialization: student.specialization || "",
      specializationEn: student.specializationEn || student.specialization || "",
      enrollmentDate: student.enrollmentDate || "",
      expectedEndDate: computeExpectedEndDate(student.enrollmentDate, student.program),
      email: student.email || "",
      phone: student.phone || "",
      academicStatus: student.academicStatus || "منتظم",
      academicStatusEn: student.academicStatusEn || "Regular",
      financialStatus: student.financialStatus || "مسدد",
      financialStatusEn: student.financialStatusEn || "Paid",
      documentsStatus: student.documentsStatus || "مكتملة",
      documentsStatusEn: student.documentsStatusEn || "Complete",
      recordedSessions,
      presentCount,
      absentCount,
      lateCount,
      absenceRate: Number(absenceRate.toFixed(1)),
      exceedsThreshold
    };
  });
}

export function generateCertificateNumber(certificates) {
  const year = new Date().getFullYear();
  const nextSeq = 1001 + (certificates ? certificates.length : 0);
  return `ALB-${year}-${nextSeq}`;
}
