"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FaPlus, FaEdit, FaTrash, FaTimes, FaUpload, FaYoutube, FaGripVertical, FaPlay, FaArrowUp, FaArrowDown,
  FaCloudUploadAlt, FaFilePdf, FaSearch, FaStar, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle,
  FaVideo, FaRedo, FaImage, FaBookOpen,
} from "react-icons/fa";
import api from "@/api/client";

// ---------------------------------------------------------------- constants

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const MAX_VIDEO_MB = 100; // Cloudinary free-plan per-file limit (matches the backend)
const FREE_PREVIEW_COUNT = 3; // matches backend courseRoutes.js
const CATEGORIES = ["DSA", "Machine Learning", "Generative AI", "Data Science", "Cybersecurity", "Full Stack", "Other"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const STATUSES = ["Upcoming", "Ongoing", "Completed"];

const emptyCourse = {
  title: "",
  slug: "",
  category: "DSA",
  shortDescription: "",
  description: "",
  duration: "",
  level: "Beginner",
  price: "",
  discountPrice: "",
  thumbnail: "",
  thumbnailId: "",
  modules: [],
  syllabusUrl: "",
  featured: false,
  published: true,
  status: "Ongoing",
  instructorName: "",
  perks: "",
};

// ---------------------------------------------------------------- helpers

let keySeq = 0;
const newKey = () => `m${Date.now()}-${keySeq++}`;

const slugify = (title) => title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const youTubeId = (url = "") => url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)?.[1] || null;

// Thumbnail for a lesson: YouTube's own, or a frame from a Cloudinary video.
const lessonThumb = (url = "") => {
  const yt = youTubeId(url);
  if (yt) return `https://img.youtube.com/vi/${yt}/mqdefault.jpg`;
  if (url.includes("res.cloudinary.com") && url.includes("/video/upload/"))
    return url.replace("/video/upload/", "/video/upload/so_1,w_320/").replace(/\.[a-z0-9]+$/i, ".jpg");
  return null;
};

const sourceLabel = (url = "") =>
  !url ? null : youTubeId(url) ? "YouTube" : url.includes("res.cloudinary.com") ? "Uploaded" : "Link";

const fileTitle = (name) =>
  name
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());

// Upload with progress (fetch can't report upload progress, so XHR).
const uploadWithProgress = (path, field, file, onProgress) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}${path}`);
    const token = typeof window !== "undefined" ? localStorage.getItem("sw_admin_token") : null;
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body: any = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // non-JSON body
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body.message || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    const fd = new FormData();
    fd.append(field, file);
    xhr.send(fd);
  });

// Video title from YouTube via noembed (CORS-friendly); best effort.
const fetchYouTubeTitle = async (url) => {
  try {
    const r = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`);
    const j = await r.json();
    return j.title || "";
  } catch {
    return "";
  }
};

const Field = ({ label, hint = null, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/50">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-ink/40">{hint}</span>}
  </label>
);

const inputCls =
  "w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100";

const Card = ({ title, icon: Icon, right = null, children }) => (
  <section className="rounded-2xl border border-ink/5 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2.5 font-display text-base font-bold text-ink">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-sm text-primary-600">
          <Icon />
        </span>
        {title}
      </h3>
      {right}
    </div>
    {children}
  </section>
);

// ---------------------------------------------------------------- preview modal

const PreviewModal = ({ lesson, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const yt = youTubeId(lesson.videoUrl);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl overflow-hidden rounded-2xl bg-black shadow-2xl"
      >
        <div className="flex items-center justify-between bg-ink px-4 py-3 text-white">
          <p className="truncate text-sm font-semibold">{lesson.title || "Lesson preview"}</p>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 hover:bg-white/10">
            <FaTimes />
          </button>
        </div>
        <div className="aspect-video">
          {yt ? (
            <iframe
              src={`https://www.youtube.com/embed/${yt}?autoplay=1`}
              title={lesson.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <video src={lesson.videoUrl} controls autoPlay className="h-full w-full" />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

// ---------------------------------------------------------------- lesson row

const LessonRow = ({
  lesson, index, total, isFreeCourse, dragState, onDragStart, onDragOverRow, onDragEnd, onDrop,
  onChange, onRemove, onMove, onPreview, onReplace, onRetry,
}) => {
  const thumb = lessonThumb(lesson.videoUrl);
  const src = sourceLabel(lesson.videoUrl);
  const uploading = typeof lesson._progress === "number";
  const isPreview = isFreeCourse || index < FREE_PREVIEW_COUNT;
  const isDragging = dragState.from === index;
  const showLineAbove = dragState.over === index && dragState.from !== null && dragState.from > index;
  const showLineBelow = dragState.over === index && dragState.from !== null && dragState.from < index;

  return (
    <div
      onDragOver={(e) => onDragOverRow(e, index)}
      onDrop={(e) => onDrop(e, index)}
      className="relative"
    >
      {showLineAbove && <span className="absolute -top-1.5 left-0 right-0 h-1 rounded-full bg-primary-500" />}
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 40 }}
        className={`group flex gap-3 rounded-2xl border bg-white p-3 transition-all ${
          isDragging ? "border-primary-300 opacity-40" : "border-ink/10 hover:border-primary-200 hover:shadow-md"
        } ${lesson._error ? "border-red-300 bg-red-50/40" : ""}`}
      >
        {/* drag handle */}
        <div
          draggable={!uploading}
          onDragStart={(e) => onDragStart(e, index)}
          onDragEnd={onDragEnd}
          title="Drag to reorder"
          className="flex w-6 shrink-0 cursor-grab flex-col items-center justify-center gap-1 rounded-lg text-ink/25 hover:bg-ink/5 hover:text-ink/60 active:cursor-grabbing"
        >
          <FaGripVertical />
        </div>

        {/* thumbnail */}
        <button
          type="button"
          onClick={() => lesson.videoUrl && !uploading && onPreview(lesson)}
          className="relative h-[68px] w-[120px] shrink-0 overflow-hidden rounded-xl bg-ink/5"
          title={lesson.videoUrl ? "Preview video" : "No video yet"}
        >
          {thumb && <img src={thumb} alt="" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />}
          {!thumb && !uploading && (
            <span className="flex h-full w-full items-center justify-center text-xl text-ink/20">
              <FaVideo />
            </span>
          )}
          {uploading ? (
            <span className="absolute inset-0 flex flex-col items-center justify-center bg-ink/70 text-white">
              <span className="text-sm font-bold">{lesson._progress}%</span>
              <span className="mt-1 h-1 w-16 overflow-hidden rounded-full bg-white/25">
                <span className="block h-full bg-white transition-all" style={{ width: `${lesson._progress}%` }} />
              </span>
            </span>
          ) : (
            lesson.videoUrl && (
              <span className="absolute inset-0 flex items-center justify-center bg-ink/0 text-white opacity-0 transition-all group-hover:bg-ink/40 group-hover:opacity-100">
                <FaPlay />
              </span>
            )
          )}
          <span className="absolute left-1.5 top-1.5 rounded-md bg-ink/75 px-1.5 py-0.5 text-[10px] font-bold text-white">{index + 1}</span>
        </button>

        {/* fields */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            value={lesson.title}
            onChange={(e) => onChange(index, { title: e.target.value })}
            placeholder="Lesson title"
            className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-ink outline-none hover:border-ink/10 focus:border-primary-300 focus:bg-white"
          />
          <input
            value={lesson.subtitle}
            onChange={(e) => onChange(index, { subtitle: e.target.value })}
            placeholder="Subtitle (optional)"
            className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs text-ink/60 outline-none hover:border-ink/10 focus:border-primary-300 focus:bg-white"
          />
          <div className="flex flex-wrap items-center gap-1.5 px-2">
            {uploading ? (
              <span className="text-[11px] font-semibold text-primary-600">Uploading… {lesson._fileName}</span>
            ) : lesson._error ? (
              <>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600">
                  <FaExclamationTriangle /> {lesson._error}
                </span>
                {lesson._file && (
                  <button type="button" onClick={() => onRetry(index)} className="flex items-center gap-1 text-[11px] font-bold text-primary-600 hover:underline">
                    <FaRedo size={9} /> Retry
                  </button>
                )}
              </>
            ) : src ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  src === "YouTube" ? "bg-red-50 text-red-600" : src === "Uploaded" ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-sky-700"
                }`}
              >
                {src}
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">No video</span>
            )}
            {isPreview && !uploading && (
              <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                {isFreeCourse ? "Free" : "Free preview"}
              </span>
            )}
          </div>
        </div>

        {/* actions */}
        <div className="flex shrink-0 flex-col items-end justify-between gap-1">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMove(index, index - 1)}
              aria-label="Move up"
              className="rounded-lg p-1.5 text-ink/30 hover:bg-ink/5 hover:text-ink disabled:opacity-30"
            >
              <FaArrowUp size={11} />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={() => onMove(index, index + 1)}
              aria-label="Move down"
              className="rounded-lg p-1.5 text-ink/30 hover:bg-ink/5 hover:text-ink disabled:opacity-30"
            >
              <FaArrowDown size={11} />
            </button>
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label="Remove lesson"
              className="rounded-lg p-1.5 text-ink/30 hover:bg-red-50 hover:text-red-500"
            >
              <FaTrash size={11} />
            </button>
          </div>
          {!uploading && (
            <label className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold text-primary-600 hover:bg-primary-50">
              {lesson.videoUrl ? "Replace" : "Add video"}
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) onReplace(index, f);
                }}
              />
            </label>
          )}
        </div>
      </motion.div>
      {showLineBelow && <span className="absolute -bottom-1.5 left-0 right-0 h-1 rounded-full bg-primary-500" />}
    </div>
  );
};

// ---------------------------------------------------------------- main

const CourseManager = ({ mentors = [], onSaved }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCourse);
  const [saving, setSaving] = useState(false);
  const [thumbUploading, setThumbUploading] = useState(false);
  const [syllabusUploading, setSyllabusUploading] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [ytInput, setYtInput] = useState("");
  const [addingYt, setAddingYt] = useState(false);
  const [previewLesson, setPreviewLesson] = useState(null);
  const [dragState, setDragState] = useState({ from: null, over: null });
  const editorRef = useRef(null);

  // Upload queue: one video at a time so large files don't compete.
  const queue = useRef([]);
  const busy = useRef(false);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get("/courses/admin/all")
      .then((r) => setCourses(r.data))
      .catch(() => toast.error("Couldn't load courses"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setModules = (fn) => setForm((f) => ({ ...f, modules: fn(f.modules) }));
  const patchLesson = (key, patch) => setModules((ms) => ms.map((m) => (m._key === key ? { ...m, ...patch } : m)));

  const isFreeCourse = form.price !== "" && Number(form.discountPrice !== "" ? form.discountPrice : form.price) <= 0;
  const anyUploading = form.modules.some((m) => typeof m._progress === "number");

  // ---------- upload queue ----------
  const pump = async () => {
    if (busy.current) return;
    const job = queue.current.shift();
    if (!job) return;
    busy.current = true;
    patchLesson(job.key, { _progress: 0, _error: null, _fileName: job.file.name });
    try {
      const data: any = await uploadWithProgress("/upload/video", "video", job.file, (p) => patchLesson(job.key, { _progress: p }));
      patchLesson(job.key, { videoUrl: data.url, _progress: undefined, _file: undefined, _fileName: undefined });
    } catch (err) {
      patchLesson(job.key, { _progress: undefined, _error: err.message || "Upload failed" });
    } finally {
      busy.current = false;
      pump();
    }
  };

  const enqueue = (key, file) => {
    if (!file.type.startsWith("video/")) {
      toast.error(`${file.name} is not a video file`);
      return false;
    }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      toast.error(`${file.name} is larger than ${MAX_VIDEO_MB}MB — use a YouTube link instead`);
      return false;
    }
    patchLesson(key, { _file: file, _error: null });
    queue.current.push({ key, file });
    pump();
    return true;
  };

  const addVideoFiles = (files: FileList) => {
    const videos = (Array.from(files) as File[]).filter((f) => {
      if (!f.type.startsWith("video/")) {
        toast.error(`${f.name} is not a video — skipped`);
        return false;
      }
      if (f.size > MAX_VIDEO_MB * 1024 * 1024) {
        toast.error(`${f.name} is over ${MAX_VIDEO_MB}MB — skipped (use a YouTube link)`);
        return false;
      }
      return true;
    });
    if (!videos.length) return;
    const created = videos.map((f) => ({ _key: newKey(), title: fileTitle(f.name), subtitle: "", videoUrl: "", _progress: 0, _fileName: f.name }));
    setModules((ms) => [...ms, ...created]);
    created.forEach((m, i) => {
      queue.current.push({ key: m._key, file: videos[i] });
    });
    // patch _file after state lands so Retry works
    setTimeout(() => created.forEach((m, i) => patchLesson(m._key, { _file: videos[i] })), 0);
    pump();
    toast.success(`${videos.length} video${videos.length > 1 ? "s" : ""} added — uploading`);
  };

  const addYouTubeLinks = async () => {
    const urls = ytInput
      .split(/[\s,]+/)
      .map((u) => u.trim())
      .filter(Boolean);
    if (!urls.length) return;
    const bad = urls.filter((u) => !youTubeId(u) && !/^https?:\/\//.test(u));
    if (bad.length) {
      toast.error("Paste full links (YouTube or a direct video URL)");
      return;
    }
    setAddingYt(true);
    const created = await Promise.all(
      urls.map(async (u) => ({
        _key: newKey(),
        title: youTubeId(u) ? await fetchYouTubeTitle(u) : "",
        subtitle: "",
        videoUrl: u,
      }))
    );
    setModules((ms) => [...ms, ...created]);
    setYtInput("");
    setAddingYt(false);
    toast.success(`${created.length} lesson${created.length > 1 ? "s" : ""} added`);
  };

  // ---------- reorder ----------
  const move = (from, to) =>
    setModules((ms) => {
      if (to < 0 || to >= ms.length || from === to) return ms;
      const next = [...ms];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  const onDragStart = (e, index) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/x-lesson", String(index));
    setDragState({ from: index, over: index });
  };
  const onDragOverRow = (e, index) => {
    if (dragState.from === null) return; // a file drag — handled by the drop zone
    e.preventDefault();
    if (dragState.over !== index) setDragState((s) => ({ ...s, over: index }));
  };
  const onDropRow = (e, index) => {
    if (dragState.from === null) return;
    e.preventDefault();
    e.stopPropagation();
    move(dragState.from, index);
    setDragState({ from: null, over: null });
  };
  const onDragEnd = () => setDragState({ from: null, over: null });

  // ---------- file drop zone ----------
  const isFileDrag = (e) => Array.from(e.dataTransfer?.types || []).includes("Files");
  const onZoneDragOver = (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    setDropActive(true);
  };
  const onZoneDrop = (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    setDropActive(false);
    addVideoFiles(e.dataTransfer.files);
  };

  // ---------- simple uploads ----------
  const uploadThumbnail = async (file) => {
    if (!file?.type.startsWith("image/")) return toast.error("Please choose an image");
    setThumbUploading(true);
    try {
      const data: any = await uploadWithProgress("/upload", "image", file, null);
      set({ thumbnail: data.url, thumbnailId: data.publicId });
      toast.success("Thumbnail uploaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setThumbUploading(false);
    }
  };

  const uploadSyllabus = async (file) => {
    if (file?.type !== "application/pdf") return toast.error("Please choose a PDF file");
    setSyllabusUploading(true);
    try {
      const data: any = await uploadWithProgress("/upload/document", "file", file, null);
      set({ syllabusUrl: data.url });
      toast.success("Syllabus uploaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSyllabusUploading(false);
    }
  };

  // ---------- open / close ----------
  const openNew = () => {
    setForm(emptyCourse);
    setEditingId(null);
    setEditorOpen(true);
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const openEdit = (c) => {
    setForm({
      title: c.title || "",
      slug: c.slug || "",
      category: c.category || "DSA",
      shortDescription: c.shortDescription || "",
      description: c.description || "",
      duration: c.duration || "",
      level: c.level || "Beginner",
      price: c.price ?? "",
      discountPrice: c.discountPrice ?? "",
      thumbnail: c.thumbnail || "",
      thumbnailId: c.thumbnailId || "",
      modules: (c.modules || []).map((m) => ({ _key: newKey(), title: m.title || "", subtitle: m.subtitle || "", videoUrl: m.videoUrl || "" })),
      syllabusUrl: c.syllabusUrl || "",
      featured: !!c.featured,
      published: c.published !== false,
      status: c.status || "Ongoing",
      instructorName: c.instructor?.name || "",
      perks: (c.perks || []).join(", "),
    });
    setEditingId(c._id);
    setEditorOpen(true);
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const close = () => {
    if (anyUploading && !confirm("Videos are still uploading. Close anyway?")) return;
    queue.current = [];
    setEditorOpen(false);
    setEditingId(null);
    setForm(emptyCourse);
  };

  // ---------- save ----------
  const handleSave = async (e) => {
    e.preventDefault();
    if (anyUploading) return toast.error("Wait for the videos to finish uploading");
    const missingVideo = form.modules.findIndex((m) => !m.videoUrl.trim());
    if (missingVideo !== -1) return toast.error(`Lesson ${missingVideo + 1} has no video yet`);
    const missingTitle = form.modules.findIndex((m) => !m.title.trim());
    if (missingTitle !== -1) return toast.error(`Lesson ${missingTitle + 1} needs a title`);
    if (!form.thumbnail) return toast.error("Add a thumbnail image");

    const mentor = mentors.find((m) => m.name === form.instructorName);
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      category: form.category,
      shortDescription: form.shortDescription,
      description: form.description,
      duration: form.duration,
      level: form.level,
      price: Number(form.price),
      discountPrice: form.discountPrice === "" ? null : Number(form.discountPrice),
      thumbnail: form.thumbnail,
      thumbnailId: form.thumbnailId || null,
      modules: form.modules.map((m) => ({
        title: m.title.trim(),
        ...(m.subtitle?.trim() ? { subtitle: m.subtitle.trim() } : {}),
        videoUrl: m.videoUrl.trim(),
      })),
      syllabusUrl: form.syllabusUrl || null,
      featured: form.featured,
      published: form.published,
      status: form.status,
      instructor: mentor ? { name: mentor.name, title: mentor.title, photo: mentor.photo } : {},
      perks: form.perks
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean),
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, payload);
        toast.success("Course updated");
      } else {
        await api.post("/courses", payload);
        toast.success("Course created");
      }
      setEditorOpen(false);
      setEditingId(null);
      setForm(emptyCourse);
      load();
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!confirm(`Delete "${c.title}"? Students enrolled in it will lose access.`)) return;
    try {
      await api.delete(`/courses/${c._id}`);
      toast.success("Course deleted");
      load();
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const togglePublished = async (c) => {
    try {
      await api.put(`/courses/${c._id}`, { published: !c.published });
      toast.success(c.published ? "Moved to drafts" : "Published");
      load();
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }, [courses, search]);

  const finalPrice = (c) => c.discountPrice ?? c.price;

  // ---------------------------------------------------------------- render
  return (
    <div className="space-y-8">
      {/* ===== LIST ===== */}
      <div className="rounded-2xl border border-ink/5 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-ink">Courses</h2>
            <p className="text-xs text-ink/50">
              {courses.length} total · {courses.filter((c) => c.published).length} published ·{" "}
              {courses.filter((c) => finalPrice(c) <= 0).length} free
            </p>
          </div>
          <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
            <div className="relative w-full max-w-xs">
              <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-ink/30" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses…" className={`${inputCls} pl-9`} />
            </div>
            <button type="button" onClick={openNew} className="btn-primary">
              <FaPlus /> New course
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-ink/5">
                <div className="h-32 bg-ink/5" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 rounded bg-ink/10" />
                  <div className="h-3 w-1/2 rounded bg-ink/5" />
                </div>
              </div>
            ))}
          {!loading && visible.length === 0 && <p className="col-span-full py-8 text-center text-sm text-ink/40">No courses found.</p>}
          {!loading &&
            visible.map((c) => {
              const price = finalPrice(c);
              const missing = (c.modules || []).filter((m) => !m.videoUrl).length;
              return (
                <div
                  key={c._id}
                  className={`group overflow-hidden rounded-2xl border bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                    editingId === c._id ? "border-primary-400 ring-2 ring-primary-100" : "border-ink/10"
                  }`}
                >
                  <div className="relative h-32 overflow-hidden bg-ink/5">
                    {c.thumbnail && <img src={c.thumbnail} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                    <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                      {!c.published && <span className="rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold text-white">Draft</span>}
                      {c.featured && (
                        <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-ink">
                          <FaStar size={8} /> Featured
                        </span>
                      )}
                    </div>
                    <span
                      className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow ${
                        price <= 0 ? "bg-emerald-500" : "bg-ink/80"
                      }`}
                    >
                      {price <= 0 ? "FREE" : `Rs ${Number(price).toLocaleString("en-IN")}`}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-bold text-primary-600">
                      {c.category} · {c.level}
                    </p>
                    <h3 className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-ink">{c.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold text-ink/50">
                      <span className="flex items-center gap-1">
                        <FaVideo /> {c.modules?.length || 0} lessons
                      </span>
                      <span>{c.status}</span>
                      {missing > 0 && <span className="text-amber-600">{missing} missing video</span>}
                    </div>
                    <div className="mt-3 flex items-center gap-2 border-t border-ink/5 pt-3">
                      <button type="button" onClick={() => openEdit(c)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-50 py-2 text-xs font-bold text-primary-700 hover:bg-primary-100">
                        <FaEdit /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePublished(c)}
                        title={c.published ? "Unpublish (move to drafts)" : "Publish"}
                        className="rounded-lg p-2 text-ink/40 hover:bg-ink/5 hover:text-ink"
                      >
                        {c.published ? <FaEye /> : <FaEyeSlash />}
                      </button>
                      <button type="button" onClick={() => handleDelete(c)} title="Delete" className="rounded-lg p-2 text-ink/40 hover:bg-red-50 hover:text-red-500">
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* ===== EDITOR ===== */}
      <AnimatePresence>
        {editorOpen && (
          <motion.form
            ref={editorRef}
            onSubmit={handleSave}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35 }}
            className="scroll-mt-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-ink">{editingId ? `Edit: ${form.title || "course"}` : "New course"}</h2>
              <button type="button" onClick={close} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-ink/50 hover:bg-ink/5 hover:text-ink">
                <FaTimes /> Close
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* MAIN COLUMN */}
              <div className="space-y-6 lg:col-span-2">
                <Card title="Basics" icon={FaBookOpen}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field label="Course title">
                        <input
                          required
                          value={form.title}
                          onChange={(e) => set({ title: e.target.value, ...(editingId ? {} : { slug: slugify(e.target.value) }) })}
                          placeholder="e.g. Data Structures & Algorithms Mastery"
                          className={inputCls}
                        />
                      </Field>
                    </div>
                    <Field label="URL slug" hint={`achieverpath.com/courses/${form.slug || slugify(form.title) || "…"}`}>
                      <input value={form.slug} onChange={(e) => set({ slug: slugify(e.target.value) })} className={inputCls} />
                    </Field>
                    <Field label="Category">
                      <select value={form.category} onChange={(e) => set({ category: e.target.value })} className={inputCls}>
                        {CATEGORIES.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Level">
                      <select value={form.level} onChange={(e) => set({ level: e.target.value })} className={inputCls}>
                        {LEVELS.map((l) => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Duration">
                      <input required value={form.duration} onChange={(e) => set({ duration: e.target.value })} placeholder="e.g. 12 weeks" className={inputCls} />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Short description" hint="Shown on course cards (1–2 lines).">
                        <input required value={form.shortDescription} onChange={(e) => set({ shortDescription: e.target.value })} className={inputCls} />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label="Full description">
                        <textarea required rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} className={inputCls} />
                      </Field>
                    </div>
                  </div>
                </Card>

                {/* LESSONS */}
                <Card
                  title={`Lessons (${form.modules.length})`}
                  icon={FaVideo}
                  right={
                    anyUploading ? (
                      <span className="flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-primary-500" /> Uploading…
                      </span>
                    ) : form.modules.length > 0 ? (
                      <span className="text-xs font-semibold text-ink/40">Drag ⠿ to reorder</span>
                    ) : null
                  }
                >
                  <div
                    onDragOver={onZoneDragOver}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropActive(false);
                    }}
                    onDrop={onZoneDrop}
                    className={`relative rounded-2xl transition-colors ${dropActive ? "bg-primary-50 ring-2 ring-dashed ring-primary-400" : ""}`}
                  >
                    {dropActive && (
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-primary-50/90">
                        <p className="flex items-center gap-2 font-display text-base font-bold text-primary-700">
                          <FaCloudUploadAlt className="text-2xl" /> Drop videos to add them as lessons
                        </p>
                      </div>
                    )}

                    {form.modules.length > 0 && (
                      <div className="space-y-2.5">
                        {form.modules.map((m, i) => (
                          <LessonRow
                            key={m._key}
                            lesson={m}
                            index={i}
                            total={form.modules.length}
                            isFreeCourse={isFreeCourse}
                            dragState={dragState}
                            onDragStart={onDragStart}
                            onDragOverRow={onDragOverRow}
                            onDragEnd={onDragEnd}
                            onDrop={onDropRow}
                            onChange={(idx, patch) => setModules((ms) => ms.map((x, j) => (j === idx ? { ...x, ...patch } : x)))}
                            onRemove={(idx) => {
                              const l = form.modules[idx];
                              if (typeof l._progress === "number") queue.current = queue.current.filter((q) => q.key !== l._key);
                              setModules((ms) => ms.filter((_, j) => j !== idx));
                            }}
                            onMove={move}
                            onPreview={setPreviewLesson}
                            onReplace={(idx, file) => enqueue(form.modules[idx]._key, file)}
                            onRetry={(idx) => {
                              const l = form.modules[idx];
                              if (l._file) enqueue(l._key, l._file);
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* ADD LESSONS */}
                    <div className={`grid gap-3 ${form.modules.length ? "mt-4" : ""} md:grid-cols-2`}>
                      <label
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
                          dropActive ? "border-primary-500 bg-primary-50" : "border-ink/15 hover:border-primary-400 hover:bg-primary-50/40"
                        }`}
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-2xl text-primary-600">
                          <FaCloudUploadAlt />
                        </span>
                        <span className="mt-3 text-sm font-bold text-ink">Drag & drop videos here</span>
                        <span className="mt-0.5 text-xs text-ink/50">or click to choose · several at once · max {MAX_VIDEO_MB}MB each</span>
                        <input
                          type="file"
                          accept="video/*"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.length) addVideoFiles(e.target.files);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <div className="flex flex-col justify-center rounded-2xl border border-ink/10 bg-ink/[0.02] p-4">
                        <span className="flex items-center gap-2 text-sm font-bold text-ink">
                          <FaYoutube className="text-lg text-red-500" /> Add from YouTube
                        </span>
                        <span className="mt-0.5 text-xs text-ink/50">Paste one or more links — titles fill in automatically.</span>
                        <div className="mt-3 flex gap-2">
                          <input
                            value={ytInput}
                            onChange={(e) => setYtInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addYouTubeLinks();
                              }
                            }}
                            placeholder="https://youtube.com/watch?v=…"
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={addYouTubeLinks}
                            disabled={addingYt || !ytInput.trim()}
                            className="shrink-0 rounded-xl bg-ink px-4 text-xs font-bold text-white hover:bg-ink/85 disabled:opacity-40"
                          >
                            {addingYt ? "…" : "Add"}
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-ink/40">
                      {isFreeCourse
                        ? "Free course — every lesson is open to everyone."
                        : `The first ${FREE_PREVIEW_COUNT} lessons are free previews; the rest unlock after enrollment.`}
                    </p>
                  </div>
                </Card>
              </div>

              {/* SIDEBAR */}
              <div className="space-y-6">
                <div className="space-y-6 lg:sticky lg:top-6">
                  <Card title="Publish" icon={FaCheckCircle}>
                    <div className="space-y-4">
                      <label className="flex cursor-pointer items-center justify-between rounded-xl bg-ink/[0.03] px-3.5 py-3">
                        <span>
                          <span className="block text-sm font-bold text-ink">Published</span>
                          <span className="block text-xs text-ink/50">{form.published ? "Visible on the website" : "Saved as a draft"}</span>
                        </span>
                        <input type="checkbox" checked={form.published} onChange={(e) => set({ published: e.target.checked })} className="h-5 w-5 accent-primary-600" />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between rounded-xl bg-ink/[0.03] px-3.5 py-3">
                        <span>
                          <span className="block text-sm font-bold text-ink">Featured</span>
                          <span className="block text-xs text-ink/50">Shown on the homepage</span>
                        </span>
                        <input type="checkbox" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} className="h-5 w-5 accent-primary-600" />
                      </label>
                      <Field label="Batch status" hint="Powers the Ongoing / Upcoming counts.">
                        <select value={form.status} onChange={(e) => set({ status: e.target.value })} className={inputCls}>
                          {STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </Field>
                      <button type="submit" disabled={saving || anyUploading || thumbUploading || syllabusUploading} className="btn-primary w-full justify-center disabled:opacity-60">
                        {saving ? "Saving…" : anyUploading ? "Waiting for uploads…" : editingId ? "Save changes" : "Create course"}
                      </button>
                    </div>
                  </Card>

                  <Card title="Pricing" icon={FaStar}>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Price (Rs)">
                        <input required type="number" min="0" value={form.price} onChange={(e) => set({ price: e.target.value })} className={inputCls} />
                      </Field>
                      <Field label="Discount (Rs)">
                        <input type="number" min="0" value={form.discountPrice} onChange={(e) => set({ discountPrice: e.target.value })} placeholder="optional" className={inputCls} />
                      </Field>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => set({ price: "0", discountPrice: "" })} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                        Make it free
                      </button>
                      {isFreeCourse && <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">FREE · instant access</span>}
                    </div>
                  </Card>

                  <Card title="Thumbnail" icon={FaImage}>
                    <label
                      onDragOver={(e) => isFileDrag(e) && e.preventDefault()}
                      onDrop={(e) => {
                        if (!isFileDrag(e)) return;
                        e.preventDefault();
                        e.stopPropagation();
                        uploadThumbnail(e.dataTransfer.files[0]);
                      }}
                      className="group relative block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-ink/15 hover:border-primary-400"
                    >
                      {form.thumbnail ? (
                        <>
                          <img src={form.thumbnail} alt="" className="aspect-video w-full object-cover" />
                          <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-sm font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
                            Change image
                          </span>
                        </>
                      ) : (
                        <span className="flex aspect-video flex-col items-center justify-center text-center text-ink/40">
                          <FaUpload className="text-xl" />
                          <span className="mt-2 text-xs font-semibold">{thumbUploading ? "Uploading…" : "Drop an image or click"}</span>
                        </span>
                      )}
                      {thumbUploading && form.thumbnail && (
                        <span className="absolute inset-0 flex items-center justify-center bg-ink/60 text-sm font-bold text-white">Uploading…</span>
                      )}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadThumbnail(e.target.files[0])} />
                    </label>
                  </Card>

                  <Card title="Details" icon={FaFilePdf}>
                    <div className="space-y-4">
                      <Field label="Instructor" hint="Shown on the mentor's profile under “Courses taught”.">
                        <select value={form.instructorName} onChange={(e) => set({ instructorName: e.target.value })} className={inputCls}>
                          <option value="">— None —</option>
                          {mentors.map((m) => (
                            <option key={m._id} value={m.name}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Perks" hint="Comma separated, e.g. 1:1 mentorship, Certificate">
                        <input value={form.perks} onChange={(e) => set({ perks: e.target.value })} className={inputCls} />
                      </Field>
                      <div>
                        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/50">Syllabus PDF</span>
                        {form.syllabusUrl ? (
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-ink/[0.03] px-3.5 py-2.5">
                            <a href={form.syllabusUrl} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 text-sm font-semibold text-primary-600 hover:underline">
                              <FaFilePdf className="shrink-0" /> <span className="truncate">View syllabus</span>
                            </a>
                            <button type="button" onClick={() => set({ syllabusUrl: "" })} className="text-xs font-bold text-ink/40 hover:text-red-500">
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/15 px-3 py-3 text-xs font-semibold text-ink/50 hover:border-primary-400 hover:text-primary-600">
                            <FaUpload /> {syllabusUploading ? "Uploading…" : "Upload PDF"}
                            <input type="file" accept="application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && uploadSyllabus(e.target.files[0])} />
                          </label>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <AnimatePresence>{previewLesson && <PreviewModal lesson={previewLesson} onClose={() => setPreviewLesson(null)} />}</AnimatePresence>
    </div>
  );
};

export default CourseManager;
