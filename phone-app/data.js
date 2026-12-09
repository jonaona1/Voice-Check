// VoiceCheck - FAKE data for the demo. No real students, no real server.
// Everything here is made up. Attendance is saved only on this phone (localStorage).
window.VC_DATA = {
  semesterStart: "2026-10-05",          // Monday of week 1
  checkInWindow: { before: 15, after: 30 },   // minutes: open 15 min before start, close 30 min after

  students: [
    { id: "100001", pin: "1234", name: "Arta Berisha",  program: "Computer Science, year 4", campus: "Tetovo" },
    { id: "100002", pin: "1234", name: "Blerim Hoxha",  program: "Computer Science, year 3", campus: "Tetovo" },
    { id: "100003", pin: "1234", name: "Drita Selmani", program: "Software Engineering, year 2", campus: "Skopje" }
  ],

  courses: {
    AI:   { name: "Introduction to Artificial Intelligence", professor: "Prof. Dr. Arben Krasniqi" },
    DB:   { name: "Advanced Databases",                      professor: "Prof. Dr. Lindita Rexhepi" },
    WC:   { name: "Wireless Communications",                 professor: "Prof. Dr. Fatmir Shala" },
    SA:   { name: "Software Architecture",                   professor: "Prof. Dr. Merita Gashi" },
    DM:   { name: "Data Mining",                             professor: "Prof. Dr. Valon Ismaili" },
    WEB:  { name: "Web Programming",                         professor: "Prof. Dr. Teuta Ahmeti" },
    OOP:  { name: "Object-Oriented Programming",             professor: "Prof. Dr. Ilir Zeqiri" },
    MATH: { name: "Discrete Mathematics",                    professor: "Prof. Dr. Shpresa Limani" }
  },

  // day: 1 = Monday ... 5 = Friday. Times are 24h.
  schedules: {
    "100001": [
      { course: "DB",  day: 1, start: "09:00", end: "10:30", room: "Building 1, Room 104", type: "Lecture" },
      { course: "WC",  day: 1, start: "12:00", end: "13:30", room: "Building 302, Lab 2",  type: "Lab" },
      { course: "AI",  day: 2, start: "10:00", end: "11:30", room: "Building 1, Room 315", type: "Lecture" },
      { course: "SA",  day: 2, start: "14:00", end: "15:30", room: "Building 1, Room 210", type: "Lecture" },
      { course: "DM",  day: 3, start: "09:00", end: "10:30", room: "Building 302, Lab 1", type: "Lab" },
      { course: "AI",  day: 3, start: "13:00", end: "14:30", room: "Building 302, Lab 3", type: "Lab" },
      { course: "DB",  day: 4, start: "11:00", end: "12:30", room: "Building 302, Lab 2", type: "Lab" },
      { course: "WC",  day: 4, start: "15:00", end: "16:30", room: "Building 1, Room 104", type: "Lecture" },
      { course: "SA",  day: 5, start: "10:00", end: "11:30", room: "Building 1, Room 210", type: "Seminar" },
      { course: "DM",  day: 5, start: "12:00", end: "13:30", room: "Building 1, Room 315", type: "Lecture" }
    ],
    "100002": [
      { course: "WEB", day: 1, start: "10:00", end: "11:30", room: "Building 302, Lab 1", type: "Lab" },
      { course: "DB",  day: 2, start: "09:00", end: "10:30", room: "Building 1, Room 104", type: "Lecture" },
      { course: "AI",  day: 2, start: "12:00", end: "13:30", room: "Building 1, Room 315", type: "Lecture" },
      { course: "WEB", day: 3, start: "14:00", end: "15:30", room: "Building 1, Room 210", type: "Lecture" },
      { course: "DB",  day: 4, start: "10:00", end: "11:30", room: "Building 302, Lab 2", type: "Lab" },
      { course: "AI",  day: 5, start: "09:00", end: "10:30", room: "Building 302, Lab 3", type: "Lab" }
    ],
    "100003": [
      { course: "OOP",  day: 1, start: "09:00", end: "10:30", room: "Skopje, Room 12", type: "Lecture" },
      { course: "MATH", day: 2, start: "11:00", end: "12:30", room: "Skopje, Room 7",  type: "Lecture" },
      { course: "OOP",  day: 3, start: "13:00", end: "14:30", room: "Skopje, Lab A",   type: "Lab" },
      { course: "MATH", day: 4, start: "09:00", end: "10:30", room: "Skopje, Room 7",  type: "Exercises" },
      { course: "WEB",  day: 5, start: "11:00", end: "12:30", room: "Skopje, Lab B",   type: "Lab" }
    ]
  },

  // Chance that a FAKE past class is marked present (makes the history look real)
  pastPresentRate: { "100001": 0.9, "100002": 0.75, "100003": 0.85 }
};
