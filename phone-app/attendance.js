// VoiceCheck - fake attendance system (runs only in the browser, no server).
// Uses window.VC_DATA from data.js. Real check-ins are saved in localStorage.
(function (root) {
  const D = () => root.VC_DATA;
  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const minToHm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const weekday = d => d.getDay();                   // 0 = Sunday ... 6 = Saturday
  const atTime = (date, t) => { const d = new Date(date); const m = toMin(t); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; };

  // --- storage (one key per student) ---
  const KEY = id => "vc-attendance-" + id;
  function loadReal(id) { try { return JSON.parse(localStorage.getItem(KEY(id)) || "{}"); } catch (e) { return {}; } }
  function saveReal(id, rec) { try { localStorage.setItem(KEY(id), JSON.stringify(rec)); } catch (e) {} }
  function resetReal(id) { try { localStorage.removeItem(KEY(id)); } catch (e) {} }

  // --- small seeded random number, so fake history is the same every time ---
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 10000) / 10000;
  }

  function login(id, pin) {
    const s = D().students.find(x => x.id === String(id).trim());
    if (!s || s.pin !== String(pin).trim()) return null;
    return s;
  }

  const sessionsFor = id => (D().schedules[id] || []).map(s => ({ ...s, ...D().courses[s.course] }));
  const sessionKey = (date, s) => `${ymd(date)}|${s.course}|${s.start}`;

  function todaySessions(id, now) {
    return sessionsFor(id).filter(s => s.day === weekday(now)).sort((a, b) => toMin(a.start) - toMin(b.start));
  }

  // The class you can check in to right now (15 min before start until 30 min after start)
  function currentClass(id, now) {
    const w = D().checkInWindow, m = now.getHours() * 60 + now.getMinutes();
    return todaySessions(id, now).find(s => m >= toMin(s.start) - w.before && m <= toMin(s.start) + w.after) || null;
  }

  // Next class that has not started yet (looks up to 7 days ahead)
  function nextClass(id, now) {
    for (let add = 0; add <= 7; add++) {
      const day = new Date(now); day.setDate(day.getDate() + add);
      const list = sessionsFor(id).filter(s => s.day === weekday(day)).sort((a, b) => toMin(a.start) - toMin(b.start));
      for (const s of list) {
        const start = atTime(day, s.start);
        if (start > now) return { ...s, date: day, when: add === 0 ? "today" : add === 1 ? "tomorrow" : "on " + DAY_NAMES[weekday(day)] };
      }
    }
    return null;
  }

  function checkIn(id, now) {
    const s = currentClass(id, now);
    if (!s) {
      const n = nextClass(id, now);
      const w = D().checkInWindow;
      if (n && n.when === "today" && toMin(n.start) - (now.getHours() * 60 + now.getMinutes()) > w.before)
        return { ok: false, message: `Check-in is not open yet. ${n.name} starts at ${n.start}. Check-in opens at ${minToHm(toMin(n.start) - w.before)}.` };
      return { ok: false, message: "You have no class right now. " + describeNext(n) };
    }
    const real = loadReal(id), key = sessionKey(now, s);
    if (real[key]) return { ok: false, already: true, message: `You are already checked in to ${s.name}, at ${real[key].time}.` };
    real[key] = { status: "Present", time: hm(now), at: now.toISOString() };
    saveReal(id, real);
    return { ok: true, key, session: s, message: `You are checked in to ${s.name}, ${s.type}, in ${s.room}. Time: ${hm(now)}.` };
  }

  // Undo the last check-in, only while that class's check-in is still open
  function cancelLast(id, now) {
    const s = currentClass(id, now);
    const real = loadReal(id);
    if (s && real[sessionKey(now, s)]) {
      delete real[sessionKey(now, s)];
      saveReal(id, real);
      return { ok: true, message: `Your check-in to ${s.name} was cancelled. You are not marked present.` };
    }
    return { ok: false, message: "There is nothing to cancel." };
  }

  function describeNext(n) {
    if (!n) return "You have no more classes this week.";
    return `Your next class is ${n.name}, ${n.when} at ${n.start}, in ${n.room}.`;
  }

  // All classes from semester start until now, with status
  function history(id, now) {
    const start = new Date(D().semesterStart + "T00:00:00");
    const rate = (D().pastPresentRate || {})[id] ?? 0.85;
    const real = loadReal(id), today = ymd(now), rows = [];
    for (let d = new Date(start); d <= now; d.setDate(d.getDate() + 1)) {
      for (const s of sessionsFor(id).filter(x => x.day === weekday(d))) {
        const key = sessionKey(d, s), isToday = ymd(d) === today;
        let status;
        if (real[key]) status = "Present";
        else if (!isToday) status = seeded(id + key) < rate ? "Present" : "Absent";
        else if (atTime(d, s.start).getTime() + D().checkInWindow.after * 60000 < now.getTime()) status = "Absent";
        else continue;                               // today's class that is still open or upcoming
        rows.push({ ...s, date: ymd(d), dayName: DAY_NAMES[weekday(d)], status, time: real[key] ? real[key].time : "" });
      }
    }
    return rows.reverse();                         // newest first
  }

  function summary(id, now) {
    const per = {};
    for (const r of history(id, now)) {
      per[r.course] = per[r.course] || { course: r.course, name: r.name, present: 0, total: 0 };
      per[r.course].total++;
      if (r.status === "Present") per[r.course].present++;
    }
    return Object.values(per).map(p => ({ ...p, percent: Math.round(100 * p.present / p.total) }));
  }

  // A time in the middle of a class, for presenting the demo at any hour
  function demoTime(id, realNow) {
    for (let add = 0; add <= 7; add++) {
      const day = new Date(realNow); day.setDate(day.getDate() + add);
      const list = sessionsFor(id).filter(s => s.day === weekday(day)).sort((a, b) => toMin(a.start) - toMin(b.start));
      if (list.length) return new Date(atTime(day, list[0].start).getTime() + 5 * 60000);
    }
    return realNow;
  }

  const api = { login, todaySessions, currentClass, nextClass, checkIn, cancelLast, describeNext, history, summary, demoTime, resetReal, DAY_NAMES, ymd, hm, toMin };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.VCAttendance = api;
})(typeof window !== "undefined" ? window : globalThis);
