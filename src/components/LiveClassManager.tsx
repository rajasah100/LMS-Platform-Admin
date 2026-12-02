"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FaVideo, FaPlus, FaEdit, FaTrash, FaTimes, FaCopy, FaExternalLinkAlt, FaClone, FaBell, FaCheckCircle,
  FaCalendarAlt, FaClock, FaUserTie, FaHistory, FaChevronDown, FaRedoAlt, FaYoutube, FaGoogle, FaLink,
} from "react-icons/fa";
import api from "@/api/client";

const PLATFORMS = [
  // SiZoom is the wide "zoom" wordmark and renders tiny at icon size, so use a camera.
  { value: "Zoom", icon: FaVideo, color: "text-[#2D8CFF]" },
  { value: "Google Meet", icon: FaGoogle, color: "text-[#00897B]" },
  { value: "YouTube Live", icon: FaYoutube, color: "text-red-500" },
  { value: "Other", icon: FaLink, color: "text-ink/50" },
];
const DURATIONS = [30, 45, 60, 90, 120];
const REMINDER_MINUTES = 30;

const pad = (n) => String(n).padStart(2, "0");
// Date ↔ the browser's local "YYYY-MM-DD" / "HH:MM" strings for the inputs.
const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toTimeInput = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
// Interpreted in the admin's browser timezone and sent as UTC ISO, so the
// server's own timezone never shifts the class time.
const toISO = (date, time) => new Date(`${date}T${time}`).toISOString();

const detectPlatform = (url = "") =>
  /zoom\.us/i.test(url) ? "Zoom" : /meet\.google/i.test(url) ? "Google Meet" : /youtu\.?be/i.test(url) ? "YouTube Live" : null;

const fmtTime = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const fmtDay = (d) => new Date(d).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

const relative = (d) => {
  const mins = Math.round((new Date(d).getTime() - Date.now()) / 60000);
  if (mins < 60) return `in ${Math.max(mins, 1)} min`;
  const h = Math.round(mins / 60);
  if (h < 24) return `in ${h}h`;
  const days = Math.round(h / 24);
  return days === 1 ? "tomorrow" : `in ${days} days`;
};

const nextAt = (hour, addDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const blank = () => {
  const d = nextAt(19, 1);
  return {
    course: "",
    title: "",
    description: "",
    platform: "Zoom",
    meetingLink: "",
    date: toDateInput(d),
    time: toTimeInput(d),
    durationMinutes: 60,
    mentorName: "",
    mentorId: "",
    repeatWeeks: 1,
  };
};

const inputCls =
  "w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100";

const Label = ({ children }) => <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/50">{children}</span>;

const PlatformIcon = ({ platform, className = "" }) => {
  const p = PLATFORMS.find((x) => x.value === platform) || PLATFORMS[3];
  return <p.icon className={`${p.color} ${className}`} />;
};

// ---------------------------------------------------------------- class row

const ClassRow = ({ c, onEdit, onDuplicate, onDelete }) => {
  const d = new Date(c.scheduledAt);
  const end = new Date(d.getTime() + (c.durationMinutes || 60) * 60000);
  const live = c.status === "live";
  const ended = c.status === "ended";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.meetingLink);
      toast.success("Meeting link copied");
    } catch {
      toast.error("Couldn't copy");
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={`group flex gap-4 rounded-2xl border bg-white p-4 transition-all hover:shadow-md ${
        live ? "border-red-200 ring-2 ring-red-100" : "border-ink/10"
      } ${ended ? "opacity-60" : ""}`}
    >
      <div className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 ${live ? "bg-red-500 text-white" : "bg-primary-50 text-primary-700"}`}>
        <span className="text-[10px] font-bold uppercase">{d.toLocaleString("en-US", { month: "short" })}</span>
        <span className="font-display text-xl font-black leading-none">{d.getDate()}</span>
        <span className="text-[10px] font-semibold opacity-75">{d.toLocaleString("en-US", { weekday: "short" })}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {live && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" /> LIVE NOW
            </span>
          )}
          {!live && !ended && <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-bold text-ink/60">{relative(c.scheduledAt)}</span>}
          {!ended &&
            (c.reminderSent ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <FaCheckCircle size={8} /> Reminder sent
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                <FaBell size={8} /> Reminder {REMINDER_MINUTES} min before
              </span>
            ))}
        </div>
        <p className="mt-1 truncate font-display text-sm font-bold text-ink">{c.title}</p>
        <p className="truncate text-xs text-ink/50">{c.course?.title}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold text-ink/55">
          <span className="flex items-center gap-1">
            <FaClock className="text-ink/30" /> {fmtTime(d)} – {fmtTime(end)}
          </span>
          <span className="flex items-center gap-1">
            <PlatformIcon platform={c.platform} /> {c.platform}
          </span>
          {c.mentorName && (
            <span className="flex items-center gap-1">
              <FaUserTie className="text-ink/30" /> {c.mentorName}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        <div className="flex items-center gap-0.5">
          {c.meetingLink && (
            <>
              <button type="button" onClick={copy} title="Copy meeting link" className="rounded-lg p-2 text-ink/35 hover:bg-ink/5 hover:text-ink">
                <FaCopy size={12} />
              </button>
              <a href={c.meetingLink} target="_blank" rel="noreferrer" title="Open meeting" className="rounded-lg p-2 text-ink/35 hover:bg-ink/5 hover:text-ink">
                <FaExternalLinkAlt size={11} />
              </a>
            </>
          )}
          <button type="button" onClick={() => onDuplicate(c)} title="Duplicate for next week" className="rounded-lg p-2 text-ink/35 hover:bg-ink/5 hover:text-ink">
            <FaClone size={12} />
          </button>
          <button type="button" onClick={() => onDelete(c)} title="Delete" className="rounded-lg p-2 text-ink/35 hover:bg-red-50 hover:text-red-500">
            <FaTrash size={11} />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onEdit(c)}
          className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 hover:bg-primary-100"
        >
          <FaEdit size={11} /> Edit
        </button>
      </div>
    </motion.div>
  );
};

// ---------------------------------------------------------------- main

const LiveClassManager = ({ courses = [], mentors = [], onSaved = () => {}, mentorMode = false }) => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showPast, setShowPast] = useState(false);
  const [courseFilter, setCourseFilter] = useState("all");
  const classesUrl = mentorMode ? "/mentor/live-classes" : "/live-classes";

  const load = useCallback(() => {
    setLoading(true);
    api
      .get(classesUrl)
      .then((r) => setClasses(r.data))
      .catch(() => toast.error("Couldn't load live classes"))
      .finally(() => setLoading(false));
  }, [classesUrl]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const filtered = useMemo(
    () => classes.filter((c) => courseFilter === "all" || (c.course?._id || c.course) === courseFilter),
    [classes, courseFilter]
  );
  const live = filtered.filter((c) => c.status === "live");
  const upcoming = filtered.filter((c) => c.status === "upcoming");
  const past = filtered.filter((c) => c.status === "ended").reverse();
  const weekEnd = Date.now() + 7 * 86400000;
  const thisWeek = upcoming.filter((c) => new Date(c.scheduledAt).getTime() <= weekEnd).length;

  // upcoming grouped by day
  const groups = useMemo(() => {
    const map = new Map();
    upcoming.forEach((c) => {
      const key = new Date(c.scheduledAt).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(c);
    });
    return [...map.entries()];
  }, [upcoming]);

  const fillFrom = (c, shiftDays = 0) => {
    const d = new Date(new Date(c.scheduledAt).getTime() + shiftDays * 86400000);
    return {
      course: c.course?._id || c.course || "",
      title: c.title || "",
      description: c.description || "",
      platform: c.platform || "Zoom",
      meetingLink: c.meetingLink || "",
      date: toDateInput(d),
      time: toTimeInput(d),
      durationMinutes: c.durationMinutes || 60,
      mentorName: c.mentorName || "",
      mentorId: c.mentor?._id || c.mentorId || "",
      repeatWeeks: 1,
    };
  };

  const scrollToForm = () => document.getElementById("live-class-form")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const startEdit = (c) => {
    setForm(fillFrom(c));
    setEditingId(c._id);
    scrollToForm();
  };

  const duplicate = (c) => {
    setForm(fillFrom(c, 7));
    setEditingId(null);
    scrollToForm();
    toast("Copied for next week — check the details and save", { icon: "📋" });
  };

  const reset = () => {
    setForm(blank());
    setEditingId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.course) return toast.error("Choose a course");
    if (!/^https?:\/\//i.test(form.meetingLink.trim())) return toast.error("Meeting link must start with https://");
    const start = new Date(`${form.date}T${form.time}`);
    if (Number.isNaN(start.getTime())) return toast.error("Pick a valid date and time");
    if (!editingId && start.getTime() < Date.now() - 5 * 60000) return toast.error("That time is in the past");

    const assignedMentor = mentors.find((mentor) => mentor._id === form.mentorId);
    const base = {
      ...(!mentorMode || !editingId ? { course: form.course } : {}),
      title: form.title.trim(),
      description: form.description.trim(),
      platform: form.platform,
      meetingLink: form.meetingLink.trim(),
      durationMinutes: Number(form.durationMinutes) || 60,
      ...(!mentorMode ? {
        mentorId: form.mentorId || null,
        mentorName: assignedMentor?.name || "",
      } : {}),
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`${classesUrl}/${editingId}`, { ...base, scheduledAt: toISO(form.date, form.time) });
        toast.success("Live class updated");
      } else {
        const weeks = Math.max(1, Math.min(20, Number(form.repeatWeeks) || 1));
        for (let i = 0; i < weeks; i++) {
          const at = new Date(start.getTime() + i * 7 * 86400000).toISOString();
          await api.post(classesUrl, { ...base, scheduledAt: at });
        }
        toast.success(weeks > 1 ? `${weeks} weekly classes scheduled` : "Live class scheduled");
      }
      reset();
      load();
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save class");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!confirm(`Delete "${c.title}" on ${fmtDay(c.scheduledAt)}?`)) return;
    try {
      await api.delete(`${classesUrl}/${c._id}`);
      toast.success("Live class deleted");
      if (editingId === c._id) reset();
      load();
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const presets = [
    { label: "Today 7 PM", d: nextAt(19, 0) },
    { label: "Tomorrow 7 PM", d: nextAt(19, 1) },
    { label: "Sat 10 AM", d: (() => { const d = nextAt(10, 0); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); return d; })() },
  ].filter((p) => p.d.getTime() > Date.now());

  const stats = [
    { label: "Live now", value: live.length, accent: live.length ? "text-red-600" : "text-ink" },
    { label: "Upcoming", value: upcoming.length, accent: "text-ink" },
    { label: "Next 7 days", value: thisWeek, accent: "text-ink" },
    { label: "Completed", value: past.length, accent: "text-ink/60" },
  ];

  return (
    <div className="space-y-6">
      {/* STATS */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-ink/5 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-ink/40">{s.label}</p>
            <p className={`mt-1 flex items-center gap-2 font-display text-3xl font-black ${s.accent}`}>
              {s.value}
              {s.label === "Live now" && s.value > 0 && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* FORM */}
        <form id="live-class-form" onSubmit={handleSave} className="scroll-mt-6 space-y-5 rounded-2xl border border-ink/5 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-sm text-primary-600">
                {editingId ? <FaEdit /> : <FaPlus />}
              </span>
              {editingId ? "Edit live class" : "Schedule a live class"}
            </h2>
            {editingId && (
              <button type="button" onClick={reset} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                <FaTimes /> Cancel
              </button>
            )}
          </div>

          {(!mentorMode || !editingId) && <label className="block">
            <Label>Course</Label>
            <select required value={form.course} onChange={(e) => set({ course: e.target.value })} className={inputCls}>
              <option value="">Select a course…</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>}

          <label className="block">
            <Label>Class title</Label>
            <input required value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Live Q&A — Week 3" className={inputCls} />
          </label>

          <div>
            <Label>Date & time</Label>
            <div className="grid grid-cols-2 gap-3">
              <input required type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} className={inputCls} />
              <input required type="time" value={form.time} onChange={(e) => set({ time: e.target.value })} className={inputCls} />
            </div>
            {!editingId && presets.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => set({ date: toDateInput(p.d), time: toTimeInput(p.d) })}
                    className="rounded-full bg-ink/5 px-2.5 py-1 text-[11px] font-semibold text-ink/60 hover:bg-primary-50 hover:text-primary-700"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            <p className="mt-1.5 text-[11px] text-ink/40">Your local time ({Intl.DateTimeFormat().resolvedOptions().timeZone}).</p>
          </div>

          <div>
            <Label>Duration</Label>
            <div className="flex flex-wrap gap-1.5">
              {DURATIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => set({ durationMinutes: m })}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    Number(form.durationMinutes) === m ? "bg-primary-600 text-white" : "bg-ink/5 text-ink/60 hover:bg-ink/10"
                  }`}
                >
                  {m < 60 ? `${m} min` : `${m / 60} hr`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Platform</Label>
            <div className="grid grid-cols-2 gap-2">
              {PLATFORMS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => set({ platform: p.value })}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                    form.platform === p.value ? "border-primary-400 bg-primary-50 text-ink ring-2 ring-primary-100" : "border-ink/10 text-ink/60 hover:border-ink/20"
                  }`}
                >
                  <p.icon className={p.color} /> {p.value}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <Label>Meeting link</Label>
            <input
              required
              value={form.meetingLink}
              onChange={(e) => {
                const url = e.target.value;
                const detected = detectPlatform(url);
                set({ meetingLink: url, ...(detected ? { platform: detected } : {}) });
              }}
              placeholder="https://zoom.us/j/… or https://meet.google.com/…"
              className={inputCls}
            />
            <span className="mt-1 block text-[11px] text-ink/40">Only enrolled students see this link. Platform is detected automatically.</span>
          </label>

          {!mentorMode && <label className="block">
            <Label>Mentor</Label>
            <select value={form.mentorId} onChange={(e) => set({ mentorId: e.target.value })} className={inputCls}>
              <option value="">Unassigned</option>
              {mentors.map((mentor) => (
                <option key={mentor._id} value={mentor._id}>
                  {mentor.name}
                </option>
              ))}
            </select>
          </label>}

          <label className="block">
            <Label>Description (optional)</Label>
            <textarea rows={2} value={form.description} onChange={(e) => set({ description: e.target.value })} className={inputCls} />
          </label>

          {!editingId && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-ink/[0.03] px-3.5 py-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <FaRedoAlt className="text-primary-600" /> Repeat weekly
              </span>
              <span className="flex items-center gap-2 text-sm text-ink/60">
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.repeatWeeks}
                  onChange={(e) => set({ repeatWeeks: e.target.value })}
                  className="w-16 rounded-lg border border-ink/10 px-2 py-1.5 text-center text-sm"
                />
                {Number(form.repeatWeeks) > 1 ? "weeks" : "week (once)"}
              </span>
            </div>
          )}

          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
            <FaBell className="mt-0.5 shrink-0" /> Enrolled students get an email reminder about {REMINDER_MINUTES} minutes before each class.
          </p>

          <button type="submit" disabled={saving} className="btn-primary w-full justify-center disabled:opacity-60">
            {saving ? "Saving…" : editingId ? "Save changes" : Number(form.repeatWeeks) > 1 ? `Schedule ${form.repeatWeeks} classes` : "Schedule class"}
          </button>
        </form>

        {/* SCHEDULE */}
        <div className="space-y-5 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/5 bg-white px-5 py-4 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
              <FaCalendarAlt className="text-primary-600" /> Schedule
            </h2>
            <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="rounded-xl border border-ink/10 px-3 py-2 text-sm">
              <option value="all">All courses</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : (
            <>
              {live.length > 0 && (
                <section>
                  <p className="mb-2 text-xs font-bold uppercase tracking-widest text-red-600">Happening now</p>
                  <div className="space-y-3">
                    {live.map((c) => (
                      <ClassRow key={c._id} c={c} onEdit={startEdit} onDuplicate={duplicate} onDelete={handleDelete} />
                    ))}
                  </div>
                </section>
              )}

              {groups.length === 0 && live.length === 0 && (
                <div className="rounded-2xl border-2 border-dashed border-ink/10 bg-white px-6 py-12 text-center">
                  <FaVideo className="mx-auto text-3xl text-ink/15" />
                  <p className="mt-3 font-display font-bold text-ink">No upcoming classes</p>
                  <p className="mt-1 text-sm text-ink/50">Schedule one with the form — it'll appear on the homepage and the course page.</p>
                </div>
              )}

              <AnimatePresence>
                {groups.map(([day, list]) => (
                  <section key={day}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-ink/40">{fmtDay(list[0].scheduledAt)}</p>
                    <div className="space-y-3">
                      {list.map((c) => (
                        <ClassRow key={c._id} c={c} onEdit={startEdit} onDuplicate={duplicate} onDelete={handleDelete} />
                      ))}
                    </div>
                  </section>
                ))}
              </AnimatePresence>

              {past.length > 0 && (
                <section>
                  <button
                    type="button"
                    onClick={() => setShowPast((s) => !s)}
                    className="flex w-full items-center justify-between rounded-2xl border border-ink/5 bg-white px-5 py-3.5 text-sm font-bold text-ink/60 shadow-sm hover:text-ink"
                  >
                    <span className="flex items-center gap-2">
                      <FaHistory /> Past classes ({past.length})
                    </span>
                    <FaChevronDown className={`transition-transform ${showPast ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {showPast && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="mt-3 space-y-3">
                          {past.map((c) => (
                            <ClassRow key={c._id} c={c} onEdit={startEdit} onDuplicate={duplicate} onDelete={handleDelete} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveClassManager;
