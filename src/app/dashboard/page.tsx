"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FaTrash, FaUpload, FaSignOutAlt, FaTachometerAlt, FaBook,
  FaChalkboardTeacher, FaUserGraduate, FaProjectDiagram, FaEnvelopeOpenText,
  FaTags, FaChartLine, FaUsersCog, FaFileCsv, FaBullhorn, FaVideo,
  FaEdit, FaTimes, FaQuoteLeft, FaHandshake, FaImages, FaAd, FaCog, FaBookOpen, FaExternalLinkAlt,
} from "react-icons/fa";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import api from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import CourseManager from "@/components/CourseManager";
import LiveClassManager from "@/components/LiveClassManager";

const emptyMentor = {
  name: "",
  title: "",
  education: "",
  description: "",
  achievements: "",
  photo: "",
  photoId: "",
  facebook: "",
  linkedin: "",
  twitter: "",
  email: "",
  password: "",
  website: "",
  offersFreeSession: false,
};

const emptySkill = {
  name: "",
  image: "",
  imageId: "",
  color: "#3776AB",
  bg: "#EEF4FA",
};

const emptyStep = {
  icon: "route",
  title: "",
  description: "",
  highlights: "",
  color: "#FF6F5E",
  image: "",
  imageId: "",
};

const stepIconOptions = [
  { value: "route", label: "Route / Path" },
  { value: "code", label: "Code / Laptop" },
  { value: "users", label: "Users / Mentorship" },
  { value: "calendar", label: "Calendar / Schedule" },
  { value: "rocket", label: "Rocket" },
  { value: "certificate", label: "Certificate" },
  { value: "chart", label: "Chart / Growth" },
  { value: "chat", label: "Chat / Support" },
];

const emptyAlumnus = {
  name: "",
  role: "",
  organization: "",
  orgInitial: "",
  orgColor: "#0C8A6C",
  photo: "",
  photoId: "",
};

const emptyProject = {
  title: "",
  description: "",
  category: "Web Development",
  techStack: "",
  thumbnail: "",
  thumbnailId: "",
  githubUrl: "",
  liveUrl: "",
  author: "",
  featured: false,
};

const emptyBroadcast = {
  subject: "",
  message: "",
  audience: "both",
};


const emptyPost = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  coverImageId: "",
  author: "AchieverPath Team",
  tags: "",
};

const emptyJob = {
  title: "",
  company: "",
  location: "Remote",
  type: "Full-time",
  description: "",
  applyUrl: "",
};

const emptyFaq = {
  question: "",
  answer: "",
  category: "General",
};

// Library (public /library page) — must match the backend's Resource rules.
const resourceCategories = ["DSA", "Machine Learning", "Generative AI", "Data Science", "Cybersecurity", "Full Stack", "Other"];
const resourceTypes = ["Book", "Notes", "Cheat Sheet", "Link", "Video"];

const emptyResource = {
  title: "",
  author: "",
  description: "",
  coverImage: "",
  coverImageId: "",
  category: "DSA",
  type: "Book",
  url: "",
  fileId: "",
};

const emptyCoupon = {
  code: "",
  discountType: "percent",
  discountValue: "",
  maxUses: "0",
  expiresAt: "",
};

const emptyAdminInvite = {
  name: "",
  email: "",
  password: "",
  role: "editor",
};

const emptyTestimonial = {
  name: "",
  role: "",
  company: "",
  photo: "",
  photoId: "",
  message: "",
  rating: "5",
};

const emptyPartner = {
  name: "",
  logo: "",
  logoId: "",
};

const emptyHeroBanner = {
  image: "",
  imageId: "",
  heading: "",
  description: "",
  buttonText: "",
  link: "",
};

const emptyAd = {
  image: "",
  imageId: "",
  link: "",
  active: true,
};

// Converts a Date/ISO string to the "YYYY-MM-DD" shape <input type="date"> needs.
const toDateInputValue = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

const navItems = [
  { id: "overview", label: "Overview", icon: FaTachometerAlt },
  { id: "heroBanners", label: "Hero Banners", icon: FaImages },
  { id: "ads", label: "Ad Banner", icon: FaAd },
  { id: "courses", label: "Courses", icon: FaBook },
  { id: "mentors", label: "Mentors", icon: FaChalkboardTeacher },
  { id: "alumni", label: "Alumni", icon: FaUserGraduate },
  { id: "projects", label: "Projects", icon: FaProjectDiagram },
  { id: "testimonials", label: "Testimonials", icon: FaQuoteLeft },
  { id: "partners", label: "Partners", icon: FaHandshake },
  { id: "liveClasses", label: "Live Classes", icon: FaVideo },
  { id: "blog", label: "Blog", icon: FaBook },
  { id: "jobs", label: "Jobs", icon: FaProjectDiagram },
  { id: "faqs", label: "FAQs", icon: FaEnvelopeOpenText },
  { id: "library", label: "Library", icon: FaBookOpen },
  { id: "coupons", label: "Coupons", icon: FaTags },
  { id: "analytics", label: "Analytics", icon: FaChartLine },
  { id: "inquiries", label: "Inquiries", icon: FaEnvelopeOpenText },
  { id: "broadcast", label: "Broadcast", icon: FaBullhorn },
  { id: "admins", label: "Team", icon: FaUsersCog },
  { id: "settings", label: "Settings", icon: FaCog },
];

// Placeholder rows shown in a list while the dashboard's first load is in flight.
const ListSkeleton = ({ rows = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex animate-pulse items-center gap-3 rounded-lg border border-ink/5 p-3">
        <div className="h-10 w-10 shrink-0 rounded-lg bg-ink/10" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 rounded bg-ink/10" />
          <div className="h-2.5 w-1/2 rounded bg-ink/5" />
        </div>
      </div>
    ))}
  </div>
);

const AdminDashboard = () => {
  const { admin, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState("overview");
  const topRef = useRef(null);

  const scrollToForm = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [dataLoading, setDataLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [alumniList, setAlumniList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [resources, setResources] = useState([]);
  const [resourceForm, setResourceForm] = useState(emptyResource);
  const [editingResourceId, setEditingResourceId] = useState(null);
  const [savingResource, setSavingResource] = useState(false);
  const [resourceUploading, setResourceUploading] = useState(false);
  const [liveClasses, setLiveClasses] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [partners, setPartners] = useState([]);
  const [heroBanners, setHeroBanners] = useState([]);
  const [ads, setAds] = useState([]);
  const [siteStatsForm, setSiteStatsForm] = useState({ studentsTrained: "", placementRate: "", qualifiedMentors: "", hiringPartners: "" });
  const [savingSiteStats, setSavingSiteStats] = useState(false);

  const [siteSettingsForm, setSiteSettingsForm] = useState({
    facebook: "", instagram: "", linkedin: "", youtube: "", discord: "",
    contactPhone: "", contactAddress: "", contactEmail: "",
  });
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);

  const [skills, setSkills] = useState([]);
  const [skillForm, setSkillForm] = useState(emptySkill);
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [savingSkill, setSavingSkill] = useState(false);
  const [skillUploading, setSkillUploading] = useState(false);

  const [trainingSteps, setTrainingSteps] = useState([]);
  const [stepForm, setStepForm] = useState(emptyStep);
  const [editingStepId, setEditingStepId] = useState(null);
  const [savingStep, setSavingStep] = useState(false);
  const [stepUploading, setStepUploading] = useState(false);

  const [mentorForm, setMentorForm] = useState(emptyMentor);
  const [alumnusForm, setAlumnusForm] = useState(emptyAlumnus);
  const [projectForm, setProjectForm] = useState(emptyProject);
  const [couponForm, setCouponForm] = useState(emptyCoupon);
  const [adminForm, setAdminForm] = useState(emptyAdminInvite);
  const [postForm, setPostForm] = useState(emptyPost);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [faqForm, setFaqForm] = useState(emptyFaq);
  const [broadcastForm, setBroadcastForm] = useState(emptyBroadcast);
  const [testimonialForm, setTestimonialForm] = useState(emptyTestimonial);
  const [partnerForm, setPartnerForm] = useState(emptyPartner);
  const [heroBannerForm, setHeroBannerForm] = useState(emptyHeroBanner);
  const [adForm, setAdForm] = useState(emptyAd);

  const [editingMentorId, setEditingMentorId] = useState(null);
  const [editingAlumnusId, setEditingAlumnusId] = useState(null);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editingJobId, setEditingJobId] = useState(null);
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [editingTestimonialId, setEditingTestimonialId] = useState(null);
  const [editingPartnerId, setEditingPartnerId] = useState(null);
  const [editingHeroBannerId, setEditingHeroBannerId] = useState(null);
  const [editingAdId, setEditingAdId] = useState(null);

  const [mentorUploading, setMentorUploading] = useState(false);
  const [alumnusUploading, setAlumnusUploading] = useState(false);
  const [projectUploading, setProjectUploading] = useState(false);
  const [postUploading, setPostUploading] = useState(false);
  const [testimonialUploading, setTestimonialUploading] = useState(false);
  const [partnerUploading, setPartnerUploading] = useState(false);
  const [heroBannerUploading, setHeroBannerUploading] = useState(false);
  const [adUploading, setAdUploading] = useState(false);

  const [savingMentor, setSavingMentor] = useState(false);
  const [savingAlumnus, setSavingAlumnus] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [savingCoupon, setSavingCoupon] = useState(false);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [savingPost, setSavingPost] = useState(false);
  const [savingJob, setSavingJob] = useState(false);
  const [savingFaq, setSavingFaq] = useState(false);
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [savingTestimonial, setSavingTestimonial] = useState(false);
  const [savingPartner, setSavingPartner] = useState(false);
  const [savingHeroBanner, setSavingHeroBanner] = useState(false);
  const [savingAd, setSavingAd] = useState(false);

  useEffect(() => {
    if (!loading && !admin) router.push("/login");
  }, [admin, loading, router]);

  const loadData = () => {
    const requests = [
      api.get("/courses?published=true").then((r) => setCourses(r.data)),
      api.get("/mentors").then((r) => setMentors(r.data)).catch(() => {}),
      api.get("/alumni").then((r) => setAlumniList(r.data)).catch(() => {}),
      api.get("/projects").then((r) => setProjects(r.data)).catch(() => {}),
      api.get("/contact").then((r) => setContacts(r.data)).catch(() => {}),
      api.get("/coupons").then((r) => setCoupons(r.data)).catch(() => {}),
      api.get("/contact/enrollments").then((r) => setEnrollments(r.data)).catch(() => {}),
      api.get("/payment").then((r) => setPayments(r.data)).catch(() => {}),
      api.get("/posts").then((r) => setPosts(r.data)).catch(() => {}),
      api.get("/jobs").then((r) => setJobs(r.data)).catch(() => {}),
      api.get("/faqs").then((r) => setFaqs(r.data)).catch(() => {}),
      api.get("/resources").then((r) => setResources(r.data)).catch(() => {}),
      api.get("/live-classes").then((r) => setLiveClasses(r.data)).catch(() => {}),
      api.get("/testimonials").then((r) => setTestimonials(r.data)).catch(() => {}),
      api.get("/partners").then((r) => setPartners(r.data)).catch(() => {}),
      api.get("/hero-banners").then((r) => setHeroBanners(r.data)).catch(() => {}),
      api.get("/ads").then((r) => setAds(r.data)).catch(() => {}),
      api
        .get("/site-stats")
        .then((r) =>
          setSiteStatsForm({
            studentsTrained: r.data.studentsTrained,
            placementRate: r.data.placementRate,
            qualifiedMentors: r.data.qualifiedMentors,
            hiringPartners: r.data.hiringPartners,
          })
        )
        .catch(() => {}),
      api.get("/skills").then((r) => setSkills(r.data)).catch(() => {}),
      api.get("/training-steps").then((r) => setTrainingSteps(r.data)).catch(() => {}),
      api
        .get("/site-settings")
        .then((r) =>
          setSiteSettingsForm({
            facebook: r.data.facebook || "",
            instagram: r.data.instagram || "",
            linkedin: r.data.linkedin || "",
            youtube: r.data.youtube || "",
            discord: r.data.discord || "",
            contactPhone: r.data.contactPhone || "",
            contactAddress: r.data.contactAddress || "",
            contactEmail: r.data.contactEmail || "",
          })
        )
        .catch(() => {}),
    ];
    if (admin?.role === "super-admin") {
      requests.push(api.get("/auth/admins").then((r) => setAdmins(r.data)).catch(() => {}));
    }
    // Only the first load shows skeletons; later reloads (after a save)
    // keep the current lists on screen.
    Promise.allSettled(requests).finally(() => setDataLoading(false));
  };

  useEffect(() => {
    if (admin) loadData();
  }, [admin]);

  // Students keep enrolling, paying and sending messages while the dashboard
  // is open, so the activity lists are re-fetched when one of these tabs is
  // opened and then every minute while it stays open.
  const ACTIVITY_TABS = ["overview", "inquiries", "analytics"];
  const [lastSynced, setLastSynced] = useState(null);
  const loadActivity = () =>
    Promise.allSettled([
      api.get("/contact").then((r) => setContacts(r.data)),
      api.get("/contact/enrollments").then((r) => setEnrollments(r.data)),
      api.get("/payment").then((r) => setPayments(r.data)),
    ]).then(() => setLastSynced(new Date()));

  useEffect(() => {
    if (!admin || !ACTIVITY_TABS.includes(tab)) return;
    loadActivity();
    const t = setInterval(loadActivity, 60000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin, tab]);

  const handleSlugify = (title) =>
    title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  // ---------- Mentors ----------
  const handleSiteStatsSubmit = async (e) => {
    e.preventDefault();
    setSavingSiteStats(true);
    try {
      await api.put("/site-stats", {
        studentsTrained: Number(siteStatsForm.studentsTrained),
        placementRate: Number(siteStatsForm.placementRate),
        qualifiedMentors: Number(siteStatsForm.qualifiedMentors),
        hiringPartners: Number(siteStatsForm.hiringPartners),
      });
      toast.success("Homepage stats updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update stats");
    } finally {
      setSavingSiteStats(false);
    }
  };

  const handleSiteSettingsSubmit = async (e) => {
    e.preventDefault();
    setSavingSiteSettings(true);
    try {
      await api.put("/site-settings", siteSettingsForm);
      toast.success("Site info updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update site info");
    } finally {
      setSavingSiteSettings(false);
    }
  };

  const handleSkillFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSkillUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setSkillForm((f) => ({ ...f, image: data.url, imageId: data.publicId }));
      toast.success("Image uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setSkillUploading(false);
    }
  };

  const handleSkillSubmit = async (e) => {
    e.preventDefault();
    setSavingSkill(true);
    try {
      if (editingSkillId) {
        await api.put(`/skills/${editingSkillId}`, skillForm);
        toast.success("Skill updated");
      } else {
        await api.post("/skills", skillForm);
        toast.success("Skill added");
      }
      setSkillForm(emptySkill);
      setEditingSkillId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save skill");
    } finally {
      setSavingSkill(false);
    }
  };

  const handleEditSkill = (s) => {
    setSkillForm({
      name: s.name || "",
      image: s.image || "",
      imageId: s.imageId || "",
      color: s.color || "#3776AB",
      bg: s.bg || "#EEF4FA",
    });
    setEditingSkillId(s._id);
  };

  const handleCancelSkillEdit = () => {
    setSkillForm(emptySkill);
    setEditingSkillId(null);
  };

  const handleDeleteSkill = async (id) => {
    if (!window.confirm("Delete this skill?")) return;
    await api.delete(`/skills/${id}`);
    toast.success("Skill removed");
    loadData();
  };

  const handleStepFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStepUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setStepForm((f) => ({ ...f, image: data.url, imageId: data.publicId }));
      toast.success("Image uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setStepUploading(false);
    }
  };

  const handleStepSubmit = async (e) => {
    e.preventDefault();
    setSavingStep(true);
    const stepPayload = {
      ...stepForm,
      highlights: stepForm.highlights.split(",").map((h) => h.trim()).filter(Boolean),
    };
    try {
      if (editingStepId) {
        await api.put(`/training-steps/${editingStepId}`, stepPayload);
        toast.success("Step updated");
      } else {
        await api.post("/training-steps", stepPayload);
        toast.success("Step added");
      }
      setStepForm(emptyStep);
      setEditingStepId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save step");
    } finally {
      setSavingStep(false);
    }
  };

  const handleEditStep = (s) => {
    setStepForm({
      icon: s.icon || "route",
      title: s.title || "",
      description: s.description || "",
      highlights: (s.highlights || []).join(", "),
      color: s.color || "#FF6F5E",
      image: s.image || "",
      imageId: s.imageId || "",
    });
    setEditingStepId(s._id);
  };

  const handleCancelStepEdit = () => {
    setStepForm(emptyStep);
    setEditingStepId(null);
  };

  const handleDeleteStep = async (id) => {
    if (!window.confirm("Delete this training step?")) return;
    await api.delete(`/training-steps/${id}`);
    toast.success("Step removed");
    loadData();
  };

  const handleMentorFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMentorUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setMentorForm((f) => ({ ...f, photo: data.url, photoId: data.publicId }));
      toast.success("Photo uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setMentorUploading(false);
    }
  };

  const handleMentorSubmit = async (e) => {
    e.preventDefault();
    setSavingMentor(true);
    try {
      const payload = {
        ...mentorForm,
        achievements: mentorForm.achievements.split(",").map((a) => a.trim()).filter(Boolean),
      };
      if (editingMentorId) {
        await api.put(`/mentors/${editingMentorId}`, payload);
        toast.success("Mentor updated");
      } else {
        await api.post("/mentors", payload);
        toast.success("Mentor added");
      }
      setMentorForm(emptyMentor);
      setEditingMentorId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save mentor");
    } finally {
      setSavingMentor(false);
    }
  };

  const handleEditMentor = (m) => {
    setMentorForm({
      name: m.name || "",
      title: m.title || "",
      education: m.education || "",
      description: m.description || "",
      achievements: (m.achievements || []).join(", "),
      photo: m.photo || "",
      photoId: m.photoId || "",
      facebook: m.facebook || "",
      linkedin: m.linkedin || "",
      twitter: m.twitter || "",
      email: m.email || "",
      password: "",
      website: m.website || "",
      offersFreeSession: m.offersFreeSession || false,
    });
    setEditingMentorId(m._id);
    scrollToForm();
  };

  const handleCancelMentorEdit = () => {
    setMentorForm(emptyMentor);
    setEditingMentorId(null);
  };

  const handleMentorDelete = async (id) => {
    if (!confirm("Delete this mentor?")) return;
    await api.delete(`/mentors/${id}`);
    toast.success("Mentor deleted");
    loadData();
  };

  // ---------- Alumni ----------
  const handleAlumnusFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAlumnusUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setAlumnusForm((f) => ({ ...f, photo: data.url, photoId: data.publicId }));
      toast.success("Photo uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setAlumnusUploading(false);
    }
  };

  const handleAlumnusSubmit = async (e) => {
    e.preventDefault();
    setSavingAlumnus(true);
    try {
      if (editingAlumnusId) {
        await api.put(`/alumni/${editingAlumnusId}`, alumnusForm);
        toast.success("Alumnus updated");
      } else {
        await api.post("/alumni", alumnusForm);
        toast.success("Alumnus added");
      }
      setAlumnusForm(emptyAlumnus);
      setEditingAlumnusId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save alumnus");
    } finally {
      setSavingAlumnus(false);
    }
  };

  const handleEditAlumnus = (a) => {
    setAlumnusForm({
      name: a.name || "",
      role: a.role || "",
      organization: a.organization || "",
      orgInitial: a.orgInitial || "",
      orgColor: a.orgColor || "#0C8A6C",
      photo: a.photo || "",
      photoId: a.photoId || "",
    });
    setEditingAlumnusId(a._id);
    scrollToForm();
  };

  const handleCancelAlumnusEdit = () => {
    setAlumnusForm(emptyAlumnus);
    setEditingAlumnusId(null);
  };

  const handleAlumnusDelete = async (id) => {
    if (!confirm("Delete this alumnus?")) return;
    await api.delete(`/alumni/${id}`);
    toast.success("Alumnus deleted");
    loadData();
  };

  // ---------- Projects ----------
  const handleProjectFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProjectUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProjectForm((f) => ({ ...f, thumbnail: data.url, thumbnailId: data.publicId }));
      toast.success("Image uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setProjectUploading(false);
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setSavingProject(true);
    try {
      const payload = {
        ...projectForm,
        techStack: projectForm.techStack.split(",").map((t) => t.trim()).filter(Boolean),
      };
      if (editingProjectId) {
        await api.put(`/projects/${editingProjectId}`, payload);
        toast.success("Project updated");
      } else {
        await api.post("/projects", payload);
        toast.success("Project added");
      }
      setProjectForm(emptyProject);
      setEditingProjectId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save project");
    } finally {
      setSavingProject(false);
    }
  };

  const handleEditProject = (p) => {
    setProjectForm({
      title: p.title || "",
      description: p.description || "",
      category: p.category || "Web Development",
      techStack: (p.techStack || []).join(", "),
      thumbnail: p.thumbnail || "",
      thumbnailId: p.thumbnailId || "",
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      author: p.author || "",
      featured: !!p.featured,
    });
    setEditingProjectId(p._id);
    scrollToForm();
  };

  const handleCancelProjectEdit = () => {
    setProjectForm(emptyProject);
    setEditingProjectId(null);
  };

  const handleProjectDelete = async (id) => {
    if (!confirm("Delete this project?")) return;
    await api.delete(`/projects/${id}`);
    toast.success("Project deleted");
    loadData();
  };

  // ---------- Testimonials ----------
  const handleTestimonialFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setTestimonialUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setTestimonialForm((f) => ({ ...f, photo: data.url, photoId: data.publicId }));
      toast.success("Photo uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setTestimonialUploading(false);
    }
  };

  const handleTestimonialSubmit = async (e) => {
    e.preventDefault();
    setSavingTestimonial(true);
    try {
      const payload = { ...testimonialForm, rating: Number(testimonialForm.rating) };
      if (editingTestimonialId) {
        await api.put(`/testimonials/${editingTestimonialId}`, payload);
        toast.success("Testimonial updated");
      } else {
        await api.post("/testimonials", payload);
        toast.success("Testimonial added");
      }
      setTestimonialForm(emptyTestimonial);
      setEditingTestimonialId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save testimonial");
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleEditTestimonial = (t) => {
    setTestimonialForm({
      name: t.name || "",
      role: t.role || "",
      company: t.company || "",
      photo: t.photo || "",
      photoId: t.photoId || "",
      message: t.message || "",
      rating: String(t.rating || 5),
    });
    setEditingTestimonialId(t._id);
    scrollToForm();
  };

  const handleCancelTestimonialEdit = () => {
    setTestimonialForm(emptyTestimonial);
    setEditingTestimonialId(null);
  };

  const handleTestimonialDelete = async (id) => {
    if (!confirm("Delete this testimonial?")) return;
    await api.delete(`/testimonials/${id}`);
    toast.success("Testimonial deleted");
    loadData();
  };

  // ---------- Partners ----------
  const handlePartnerFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPartnerUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setPartnerForm((f) => ({ ...f, logo: data.url, logoId: data.publicId }));
      toast.success("Logo uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setPartnerUploading(false);
    }
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    setSavingPartner(true);
    try {
      if (editingPartnerId) {
        await api.put(`/partners/${editingPartnerId}`, partnerForm);
        toast.success("Partner updated");
      } else {
        await api.post("/partners", partnerForm);
        toast.success("Partner added");
      }
      setPartnerForm(emptyPartner);
      setEditingPartnerId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save partner");
    } finally {
      setSavingPartner(false);
    }
  };

  const handleEditPartner = (p) => {
    setPartnerForm({ name: p.name || "", logo: p.logo || "", logoId: p.logoId || "" });
    setEditingPartnerId(p._id);
    scrollToForm();
  };

  const handleCancelPartnerEdit = () => {
    setPartnerForm(emptyPartner);
    setEditingPartnerId(null);
  };

  const handlePartnerDelete = async (id) => {
    if (!confirm("Delete this partner logo?")) return;
    await api.delete(`/partners/${id}`);
    toast.success("Partner deleted");
    loadData();
  };

  // ---------- Hero Banners ----------
  const handleHeroBannerFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setHeroBannerUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setHeroBannerForm((f) => ({ ...f, image: data.url, imageId: data.publicId }));
      toast.success("Image uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setHeroBannerUploading(false);
    }
  };

  const handleHeroBannerSubmit = async (e) => {
    e.preventDefault();
    setSavingHeroBanner(true);
    try {
      if (editingHeroBannerId) {
        await api.put(`/hero-banners/${editingHeroBannerId}`, heroBannerForm);
        toast.success("Banner updated");
      } else {
        await api.post("/hero-banners", heroBannerForm);
        toast.success("Banner added");
      }
      setHeroBannerForm(emptyHeroBanner);
      setEditingHeroBannerId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save banner");
    } finally {
      setSavingHeroBanner(false);
    }
  };

  const handleEditHeroBanner = (b) => {
    setHeroBannerForm({
      image: b.image || "",
      imageId: b.imageId || "",
      heading: b.heading || "",
      description: b.description || "",
      buttonText: b.buttonText || "",
      link: b.link || "",
    });
    setEditingHeroBannerId(b._id);
    scrollToForm();
  };

  const handleCancelHeroBannerEdit = () => {
    setHeroBannerForm(emptyHeroBanner);
    setEditingHeroBannerId(null);
  };

  const handleHeroBannerDelete = async (id) => {
    if (!confirm("Delete this hero banner image?")) return;
    await api.delete(`/hero-banners/${id}`);
    toast.success("Banner deleted");
    loadData();
  };

  // ---------- Ad Banner ----------
  const handleAdFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAdUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setAdForm((f) => ({ ...f, image: data.url, imageId: data.publicId }));
      toast.success("Image uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setAdUploading(false);
    }
  };

  const handleAdSubmit = async (e) => {
    e.preventDefault();
    setSavingAd(true);
    try {
      if (editingAdId) {
        await api.put(`/ads/${editingAdId}`, adForm);
        toast.success("Ad updated");
      } else {
        await api.post("/ads", adForm);
        toast.success("Ad added");
      }
      setAdForm(emptyAd);
      setEditingAdId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save ad");
    } finally {
      setSavingAd(false);
    }
  };

  const handleEditAd = (a) => {
    setAdForm({
      image: a.image || "",
      imageId: a.imageId || "",
      link: a.link || "",
      active: a.active,
    });
    setEditingAdId(a._id);
    scrollToForm();
  };

  const handleCancelAdEdit = () => {
    setAdForm(emptyAd);
    setEditingAdId(null);
  };

  const handleAdDelete = async (id) => {
    if (!confirm("Delete this ad banner?")) return;
    await api.delete(`/ads/${id}`);
    toast.success("Ad deleted");
    loadData();
  };

  // ---------- Blog ----------
  const handlePostFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPostUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setPostForm((f) => ({ ...f, coverImage: data.url, coverImageId: data.publicId }));
      toast.success("Cover image uploaded");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setPostUploading(false);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    setSavingPost(true);
    try {
      const payload = {
        ...postForm,
        slug: postForm.slug || handleSlugify(postForm.title),
        tags: postForm.tags.split(",").map((t) => t.trim()).filter(Boolean),
      };
      if (editingPostId) {
        await api.put(`/posts/${editingPostId}`, payload);
        toast.success("Post updated");
      } else {
        await api.post("/posts", payload);
        toast.success("Post published");
      }
      setPostForm(emptyPost);
      setEditingPostId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to publish post");
    } finally {
      setSavingPost(false);
    }
  };

  const handleEditPost = (p) => {
    setPostForm({
      title: p.title || "",
      slug: p.slug || "",
      excerpt: p.excerpt || "",
      content: p.content || "",
      coverImage: p.coverImage || "",
      coverImageId: p.coverImageId || "",
      author: p.author || "AchieverPath Team",
      tags: (p.tags || []).join(", "),
    });
    setEditingPostId(p._id);
    scrollToForm();
  };

  const handleCancelPostEdit = () => {
    setPostForm(emptyPost);
    setEditingPostId(null);
  };

  const handlePostDelete = async (id) => {
    if (!confirm("Delete this post?")) return;
    await api.delete(`/posts/${id}`);
    toast.success("Post deleted");
    loadData();
  };

  // ---------- Jobs ----------
  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setSavingJob(true);
    try {
      if (editingJobId) {
        await api.put(`/jobs/${editingJobId}`, jobForm);
        toast.success("Job updated");
      } else {
        await api.post("/jobs", jobForm);
        toast.success("Job posted");
      }
      setJobForm(emptyJob);
      setEditingJobId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to post job");
    } finally {
      setSavingJob(false);
    }
  };

  const handleEditJob = (j) => {
    setJobForm({
      title: j.title || "",
      company: j.company || "",
      location: j.location || "Remote",
      type: j.type || "Full-time",
      description: j.description || "",
      applyUrl: j.applyUrl || "",
    });
    setEditingJobId(j._id);
    scrollToForm();
  };

  const handleCancelJobEdit = () => {
    setJobForm(emptyJob);
    setEditingJobId(null);
  };

  const handleJobDelete = async (id) => {
    if (!confirm("Delete this job posting?")) return;
    await api.delete(`/jobs/${id}`);
    toast.success("Job removed");
    loadData();
  };

  // ---------- FAQs ----------
  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    setSavingFaq(true);
    try {
      if (editingFaqId) {
        await api.put(`/faqs/${editingFaqId}`, faqForm);
        toast.success("FAQ updated");
      } else {
        await api.post("/faqs", faqForm);
        toast.success("FAQ added");
      }
      setFaqForm(emptyFaq);
      setEditingFaqId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save FAQ");
    } finally {
      setSavingFaq(false);
    }
  };

  const handleEditFaq = (f) => {
    setFaqForm({
      question: f.question || "",
      answer: f.answer || "",
      category: f.category || "General",
    });
    setEditingFaqId(f._id);
    scrollToForm();
  };

  const handleCancelFaqEdit = () => {
    setFaqForm(emptyFaq);
    setEditingFaqId(null);
  };

  const handleFaqDelete = async (id) => {
    if (!confirm("Delete this FAQ?")) return;
    await api.delete(`/faqs/${id}`);
    toast.success("FAQ removed");
    loadData();
  };

  // ---------- Library ----------
  const handleResourceFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please choose a PDF file");
      return;
    }
    setResourceUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/upload/document", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setResourceForm((f) => ({ ...f, url: data.url, fileId: data.publicId }));
      toast.success("PDF uploaded to Cloudinary");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setResourceUploading(false);
    }
  };

  const handleResourceCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResourceUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setResourceForm((f) => ({ ...f, coverImage: data.url, coverImageId: data.publicId }));
      toast.success("Cover uploaded to Cloudinary");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setResourceUploading(false);
    }
  };

  const handleResourceSubmit = async (e) => {
    e.preventDefault();
    if (!resourceForm.url) {
      toast.error("Upload a PDF or paste a link");
      return;
    }
    setSavingResource(true);
    try {
      if (editingResourceId) {
        await api.put(`/resources/${editingResourceId}`, resourceForm);
        toast.success("Resource updated");
      } else {
        await api.post("/resources", resourceForm);
        toast.success("Resource added");
      }
      setResourceForm(emptyResource);
      setEditingResourceId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save resource");
    } finally {
      setSavingResource(false);
    }
  };

  const handleEditResource = (r) => {
    setResourceForm({
      title: r.title || "",
      author: r.author || "",
      description: r.description || "",
      coverImage: r.coverImage || "",
      coverImageId: r.coverImageId || "",
      category: r.category || "DSA",
      type: r.type || "Book",
      url: r.url || "",
      fileId: r.fileId || "",
    });
    setEditingResourceId(r._id);
  };

  const handleCancelResourceEdit = () => {
    setResourceForm(emptyResource);
    setEditingResourceId(null);
  };

  const handleResourceDelete = async (id) => {
    if (!confirm("Delete this resource?")) return;
    await api.delete(`/resources/${id}`);
    toast.success("Resource removed");
    loadData();
  };

  // ---------- Coupons ----------
  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    setSavingCoupon(true);
    try {
      const payload = {
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        maxUses: Number(couponForm.maxUses) || 0,
        expiresAt: couponForm.expiresAt || undefined,
      };
      if (editingCouponId) {
        await api.put(`/coupons/${editingCouponId}`, payload);
        toast.success("Coupon updated");
      } else {
        await api.post("/coupons", payload);
        toast.success("Coupon created");
      }
      setCouponForm(emptyCoupon);
      setEditingCouponId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save coupon");
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleEditCoupon = (c) => {
    setCouponForm({
      code: c.code || "",
      discountType: c.discountType || "percent",
      discountValue: String(c.discountValue ?? ""),
      maxUses: String(c.maxUses ?? "0"),
      expiresAt: toDateInputValue(c.expiresAt),
    });
    setEditingCouponId(c._id);
    scrollToForm();
  };

  const handleCancelCouponEdit = () => {
    setCouponForm(emptyCoupon);
    setEditingCouponId(null);
  };

  const handleCouponDelete = async (id) => {
    if (!confirm("Delete this coupon?")) return;
    await api.delete(`/coupons/${id}`);
    toast.success("Coupon deleted");
    loadData();
  };

  // ---------- Admin team (super-admin only) ----------
  const handleAdminInvite = async (e) => {
    e.preventDefault();
    setSavingAdmin(true);
    try {
      await api.post("/auth/admins", adminForm);
      toast.success("Team member added");
      setAdminForm(emptyAdminInvite);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add team member");
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleAdminDelete = async (id) => {
    if (!confirm("Remove this team member?")) return;
    try {
      await api.delete(`/auth/admins/${id}`);
      toast.success("Team member removed");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove");
    }
  };

  // ---------- Broadcast ----------
  const handleBroadcastSend = async (e) => {
    e.preventDefault();
    if (!confirm("Send this email to the selected audience? This cannot be undone.")) return;
    setSendingBroadcast(true);
    try {
      const { data } = await api.post("/broadcast", broadcastForm);
      toast.success(data.message);
      setBroadcastForm(emptyBroadcast);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send broadcast");
    } finally {
      setSendingBroadcast(false);
    }
  };

  // ---------- Enrollment approvals ----------
  const handleApproveEnrollment = async (id) => {
    if (!confirm("Approve this enrollment? The student will get access to the course's video lectures.")) return;
    try {
      await api.put(`/contact/enrollments/${id}/approve`);
      toast.success("Enrollment approved — student now has access");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to approve");
    }
  };

  const handleRejectEnrollment = async (id) => {
    if (!confirm("Reject this enrollment?")) return;
    try {
      await api.put(`/contact/enrollments/${id}/reject`);
      toast.success("Enrollment rejected");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reject");
    }
  };

  const exportCsv = async (endpoint, filename) => {
    try {
      const res = await api.get(`/export/${endpoint}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error("Export failed");
    }
  };

  if (loading || !admin)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary-100 border-t-primary-600" aria-label="Loading" />
      </div>
    );

  const activeLabel = navItems.find((n) => n.id === tab)?.label;

  return (
    <div className="flex min-h-screen bg-primary-50/30">
      {/* SIDEBAR */}
    <aside className="hidden w-64 shrink-0 flex-col border-r border-ink/5 bg-white lg:flex">
        <div className="flex items-center px-6 py-5">
          <img src="/assets/logo.svg" alt="AchieverPath Logo" className="h-14 w-auto object-contain" />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active ? "bg-primary-600 text-white shadow-lg shadow-primary-600/25" : "text-ink/60 hover:bg-primary-50 hover:text-ink"
                }`}
              >
                <Icon /> {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-ink/5 p-4">
          <p className="truncate px-2 text-xs text-ink/40">Signed in as</p>
          <p className="truncate px-2 text-sm font-semibold text-ink">{admin?.name || admin?.email}</p>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink/60 hover:bg-red-50 hover:text-red-600"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-w-0 flex-1 overflow-x-hidden">
        <div ref={topRef} className="container-x min-w-0 scroll-mt-24 py-5 sm:py-8">
          <div className="sticky top-0 z-20 -mx-5 mb-5 border-b border-ink/5 bg-primary-50/95 px-5 pb-3 pt-3 backdrop-blur sm:-mx-8 sm:px-8 lg:hidden">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h1 className="min-w-0 truncate font-display text-xl font-bold text-ink">{activeLabel}</h1>
              <button onClick={logout} className="flex shrink-0 items-center gap-2 text-sm font-semibold text-ink/60 hover:text-red-600">
              <FaSignOutAlt /> Logout
              </button>
            </div>
            <label className="sr-only" htmlFor="mobile-dashboard-section">Dashboard section</label>
            <select
              id="mobile-dashboard-section"
              value={tab}
              onChange={(event) => setTab(event.target.value)}
              className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2.5 text-sm font-semibold text-ink shadow-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
            >
              {navItems.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </div>

          <h1 className="mb-6 hidden font-display text-2xl font-bold text-ink lg:block">{activeLabel}</h1>

          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 16, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1400 }}
          >

          {/* ---------- OVERVIEW ---------- */}
          {tab === "overview" && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Hero Banners", value: heroBanners.length, icon: FaImages, tabId: "heroBanners" },
                { label: "Ad Banner", value: ads.filter((a) => a.active).length, icon: FaAd, tabId: "ads" },
                { label: "Courses", value: courses.length, icon: FaBook, tabId: "courses" },
                { label: "Mentors", value: mentors.length, icon: FaChalkboardTeacher, tabId: "mentors" },
                { label: "Alumni", value: alumniList.length, icon: FaUserGraduate, tabId: "alumni" },
                { label: "Projects", value: projects.length, icon: FaProjectDiagram, tabId: "projects" },
                { label: "Testimonials", value: testimonials.length, icon: FaQuoteLeft, tabId: "testimonials" },
                { label: "Partners", value: partners.length, icon: FaHandshake, tabId: "partners" },
                { label: "Inquiries", value: contacts.length, icon: FaEnvelopeOpenText, tabId: "inquiries" },
                { label: "Enrollments", value: enrollments.length, icon: FaEnvelopeOpenText, tabId: "inquiries" },
                { label: "Pending Approvals", value: enrollments.filter((e) => e.status === "pending").length, icon: FaEnvelopeOpenText, tabId: "inquiries" },
                { label: "Active Coupons", value: coupons.filter((c) => c.active).length, icon: FaTags, tabId: "coupons" },
              ].map((s, i) => (
                <motion.button
                  key={s.label}
                  onClick={() => setTab(s.tabId)}
                  initial={{ opacity: 0, y: 20, rotateX: -20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  whileHover={{ y: -4, rotateX: 4, rotateY: -3, scale: 1.02 }}
                  transition={{ delay: (i % 6) * 0.04 }}
                  style={{ transformPerspective: 900 }}
                  className="flex items-center gap-4 rounded-2xl bg-white p-6 text-left shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-xl text-primary-600">
                    <s.icon />
                  </span>
                  <div>
                    {dataLoading ? (
                      <span className="block h-8 w-12 animate-pulse rounded bg-ink/10" />
                    ) : (
                      <p className="font-display text-2xl font-extrabold text-ink">{s.value}</p>
                    )}
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">{s.label}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {tab === "settings" && (
            <form onSubmit={handleSiteStatsSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="font-display font-bold text-ink">Homepage Stats</h2>
              <p className="text-xs text-ink/40">Shown in the stats strip on the homepage. Update these numbers manually as they change.</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-xs font-semibold text-ink/50">Students Trained</label>
                  <input
                    type="number"
                    value={siteStatsForm.studentsTrained}
                    onChange={(e) => setSiteStatsForm({ ...siteStatsForm, studentsTrained: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Placement Rate (%)</label>
                  <input
                    type="number"
                    value={siteStatsForm.placementRate}
                    onChange={(e) => setSiteStatsForm({ ...siteStatsForm, placementRate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Qualified Industry Mentors</label>
                  <input
                    type="number"
                    value={siteStatsForm.qualifiedMentors}
                    onChange={(e) => setSiteStatsForm({ ...siteStatsForm, qualifiedMentors: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Hiring Partners Worldwide</label>
                  <input
                    type="number"
                    value={siteStatsForm.hiringPartners}
                    onChange={(e) => setSiteStatsForm({ ...siteStatsForm, hiringPartners: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button disabled={savingSiteStats} className="btn-primary">
                {savingSiteStats ? "Saving…" : "Save Stats"}
              </button>
            </form>
          )}

          {tab === "settings" && (
            <form onSubmit={handleSiteSettingsSubmit} className="mt-8 space-y-4 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="font-display font-bold text-ink">Footer & Contact Info</h2>
              <p className="text-xs text-ink/40">Social links and contact details shown in the site footer.</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-ink/50">Phone</label>
                  <input
                    value={siteSettingsForm.contactPhone}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, contactPhone: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Address</label>
                  <input
                    value={siteSettingsForm.contactAddress}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, contactAddress: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Email</label>
                  <input
                    type="email"
                    value={siteSettingsForm.contactEmail}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, contactEmail: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="text-xs font-semibold text-ink/50">Facebook URL</label>
                  <input
                    type="url"
                    value={siteSettingsForm.facebook}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, facebook: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Instagram URL</label>
                  <input
                    type="url"
                    value={siteSettingsForm.instagram}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, instagram: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">LinkedIn URL</label>
                  <input
                    type="url"
                    value={siteSettingsForm.linkedin}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, linkedin: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">YouTube URL</label>
                  <input
                    type="url"
                    value={siteSettingsForm.youtube}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, youtube: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Discord invite URL</label>
                  <input
                    type="url"
                    value={siteSettingsForm.discord}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, discord: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button disabled={savingSiteSettings} className="btn-primary">
                {savingSiteSettings ? "Saving…" : "Save Site Info"}
              </button>
            </form>
          )}

          {tab === "settings" && (
            <div className="mt-8 grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleSkillSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingSkillId ? "Edit Skill" : "Add Skill"}</h2>
                  {editingSkillId && (
                    <button type="button" onClick={handleCancelSkillEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <p className="text-xs text-ink/40">Shown in the "Skills You'll Learn" marquee on the homepage.</p>
                <input
                  required
                  placeholder="Skill name (e.g. Python, TensorFlow)"
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {skillUploading ? "Uploading…" : "Upload logo/icon image (optional)"}
                    <input type="file" accept="image/*" onChange={handleSkillFileUpload} className="hidden" />
                  </label>
                  {skillForm.image && (
                    <img src={skillForm.image} alt="preview" className="mx-auto mt-3 h-14 w-14 rounded-lg object-contain" />
                  )}
                  <p className="mt-1 text-center text-xs text-ink/40">No image? A colored dot is shown instead.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-ink/50">Accent color</label>
                    <input
                      type="color"
                      value={skillForm.color}
                      onChange={(e) => setSkillForm({ ...skillForm, color: e.target.value })}
                      className="mt-1 h-10 w-full rounded-lg border border-ink/10"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-ink/50">Chip background</label>
                    <input
                      type="color"
                      value={skillForm.bg}
                      onChange={(e) => setSkillForm({ ...skillForm, bg: e.target.value })}
                      className="mt-1 h-10 w-full rounded-lg border border-ink/10"
                    />
                  </div>
                </div>
                <button disabled={savingSkill || skillUploading} className="btn-primary w-full">
                  {savingSkill ? "Saving…" : editingSkillId ? "Update Skill" : "Add Skill"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Skills ({skills.length})</h2>
                <div className="flex flex-wrap gap-2">
                  {skills.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No skills added yet.</p>)}
                  {skills.map((s) => (
                    <div
                      key={s._id}
                      className="flex items-center gap-2 rounded-full border border-ink/10 py-1.5 pl-3 pr-1.5 text-sm"
                    >
                      {s.image ? (
                        <img src={s.image} alt="" className="h-5 w-5 rounded object-contain" />
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      )}
                      {s.name}
                      <button onClick={() => handleEditSkill(s)} className="rounded-full p-1.5 text-ink/40 hover:bg-gray-100 hover:text-primary-600">
                        <FaEdit size={11} />
                      </button>
                      <button onClick={() => handleDeleteSkill(s._id)} className="rounded-full p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-500">
                        <FaTrash size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="mt-8 grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleStepSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingStepId ? "Edit Step" : "Add Training Step"}</h2>
                  {editingStepId && (
                    <button type="button" onClick={handleCancelStepEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <p className="text-xs text-ink/40">
                  Each step is a full-width band in the homepage "Every Step of the Way" section: "Step N: title", the
                  description, the highlights, and the image on the right.
                </p>
                <select
                  value={stepForm.icon}
                  onChange={(e) => setStepForm({ ...stepForm, icon: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                >
                  {stepIconOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Title (e.g. It begins with the right fit.)"
                  value={stepForm.title}
                  onChange={(e) => setStepForm({ ...stepForm, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Description"
                  value={stepForm.description}
                  onChange={(e) => setStepForm({ ...stepForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div>
                  <input
                    placeholder="Highlights, comma separated (e.g. 1:1 counselling, Goal-based recommendations)"
                    value={stepForm.highlights}
                    onChange={(e) => setStepForm({ ...stepForm, highlights: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-ink/40">Shown in a row separated by dividers. 2–3 short points work best.</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Accent color</label>
                  <input
                    type="color"
                    value={stepForm.color}
                    onChange={(e) => setStepForm({ ...stepForm, color: e.target.value })}
                    className="mt-1 h-10 w-full rounded-lg border border-ink/10"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink/50">Step image (shown on the right side of this step)</label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {stepUploading ? "Uploading…" : "Upload step image (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleStepFileUpload} className="hidden" />
                  </label>
                  {stepForm.image && (
                    <img src={stepForm.image} alt="preview" className="mt-3 h-32 w-full rounded-lg object-cover" />
                  )}
                </div>
                <button disabled={savingStep} className="btn-primary w-full">
                  {savingStep ? "Saving…" : editingStepId ? "Update Step" : "Add Step"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Training Steps ({trainingSteps.length})</h2>
                <div className="space-y-3">
                  {trainingSteps.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No steps added yet.</p>)}
                  {trainingSteps.map((s) => (
                    <div key={s._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                          style={{ backgroundColor: `${s.color}22`, color: s.color }}
                        >
                          {s.icon.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-ink">{s.title}</p>
                          <p className="max-w-md truncate text-xs text-ink/40">{s.description}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button onClick={() => handleEditStep(s)} className="rounded-lg p-2 text-ink/40 hover:bg-gray-100 hover:text-primary-600">
                          <FaEdit size={13} />
                        </button>
                        <button onClick={() => handleDeleteStep(s._id)} className="rounded-lg p-2 text-ink/40 hover:bg-red-50 hover:text-red-500">
                          <FaTrash size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------- HERO BANNERS ---------- */}
          {tab === "heroBanners" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleHeroBannerSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingHeroBannerId ? "Edit Banner" : "Add Hero Banner Image"}</h2>
                  {editingHeroBannerId && (
                    <button type="button" onClick={handleCancelHeroBannerEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {heroBannerUploading ? "Uploading…" : "Upload banner image (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleHeroBannerFileUpload} className="hidden" />
                  </label>
                  {heroBannerForm.image && (
                    <img src={heroBannerForm.image} alt="preview" className="mt-3 h-32 w-full rounded-lg object-cover" />
                  )}
                </div>
                <input
                  placeholder="Heading (optional, shown over the image)"
                  value={heroBannerForm.heading}
                  onChange={(e) => setHeroBannerForm({ ...heroBannerForm, heading: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Description (optional, shown under the heading)"
                  value={heroBannerForm.description}
                  onChange={(e) => setHeroBannerForm({ ...heroBannerForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Button text (optional, e.g. Enroll Now)"
                    value={heroBannerForm.buttonText}
                    onChange={(e) => setHeroBannerForm({ ...heroBannerForm, buttonText: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Link (e.g. /courses)"
                    value={heroBannerForm.link}
                    onChange={(e) => setHeroBannerForm({ ...heroBannerForm, link: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <p className="text-xs text-ink/40">
                  Leave heading/description/button text blank for a pure image slide (still clickable via
                  the link, if set). Fill them in to show a text overlay + CTA button instead. Wide landscape
                  images work best (e.g. 1600×600px) — add 3 banners for the classic rotating look.
                </p>
                <button disabled={savingHeroBanner || heroBannerUploading} className="btn-primary w-full">
                  {savingHeroBanner ? "Saving…" : editingHeroBannerId ? "Update Banner" : "Add Banner"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Banners ({heroBanners.length})</h2>
                <div className="space-y-3">
                  {heroBanners.map((b) => (
                    <div key={b._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <img src={b.image} alt="" className="h-12 w-20 rounded-md object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{b.heading || "(no heading — image only)"}</p>
                          <p className="text-xs text-ink/40">{b.link || "No link"}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditHeroBanner(b)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleHeroBannerDelete(b._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {heroBanners.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No banners yet — add up to 3 for the sliding hero.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- AD BANNER ---------- */}
          {tab === "ads" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleAdSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingAdId ? "Edit Ad" : "Add Ad Banner"}</h2>
                  {editingAdId && (
                    <button type="button" onClick={handleCancelAdEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {adUploading ? "Uploading…" : "Upload ad image (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleAdFileUpload} className="hidden" />
                  </label>
                  {adForm.image && (
                    <img src={adForm.image} alt="preview" className="mt-3 h-14 w-full rounded-lg object-cover" />
                  )}
                </div>
                <input
                  placeholder="Link (optional, e.g. /courses or https://...)"
                  value={adForm.link}
                  onChange={(e) => setAdForm({ ...adForm, link: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={adForm.active}
                    onChange={(e) => setAdForm({ ...adForm, active: e.target.checked })}
                  />
                  Active (shown as the site-wide top banner)
                </label>
                <p className="text-xs text-ink/40">
                  Shows as a thin strip above the navbar on every page until visitors dismiss it (once per
                  browser session). Only one ad can be active at a time — activating a new one here doesn't
                  automatically deactivate the others, so toggle old ones off first. Wide, short images work
                  best (e.g. 1400×120px).
                </p>
                <button disabled={savingAd || adUploading} className="btn-primary w-full">
                  {savingAd ? "Saving…" : editingAdId ? "Update Ad" : "Add Ad"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Ads ({ads.length})</h2>
                <div className="space-y-3">
                  {ads.map((a) => (
                    <div key={a._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <img src={a.image} alt="" className="h-10 w-24 rounded-md object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {a.active ? <span className="text-emerald-600">Active</span> : <span className="text-ink/40">Inactive</span>}
                          </p>
                          <p className="text-xs text-ink/40">{a.link || "No link"}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditAd(a)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleAdDelete(a._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {ads.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No ads yet — add one to show the site-wide top banner.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- COURSES ---------- */}
          {tab === "courses" && <CourseManager mentors={mentors} onSaved={loadData} />}

          {/* ---------- MENTORS ---------- */}
          {tab === "mentors" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleMentorSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingMentorId ? "Edit Mentor" : "Add New Mentor"}</h2>
                  {editingMentorId && (
                    <button type="button" onClick={handleCancelMentorEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Full name"
                  value={mentorForm.name}
                  onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Title (e.g. Ex-Researcher, IISc Bangalore)"
                  value={mentorForm.title}
                  onChange={(e) => setMentorForm({ ...mentorForm, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Education (e.g. Dual M.Tech, IIT Gandhinagar)"
                  value={mentorForm.education}
                  onChange={(e) => setMentorForm({ ...mentorForm, education: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  placeholder="Description / bio (shown on the mentor's detail page)"
                  value={mentorForm.description}
                  onChange={(e) => setMentorForm({ ...mentorForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Achievements, comma-separated"
                  value={mentorForm.achievements}
                  onChange={(e) => setMentorForm({ ...mentorForm, achievements: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <p className="pt-1 text-xs font-semibold text-ink/40">Social links (optional — only shown on the mentor's page if filled in)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="url"
                    placeholder="Facebook profile URL"
                    value={mentorForm.facebook}
                    onChange={(e) => setMentorForm({ ...mentorForm, facebook: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="LinkedIn profile URL"
                    value={mentorForm.linkedin}
                    onChange={(e) => setMentorForm({ ...mentorForm, linkedin: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="Twitter / X profile URL"
                    value={mentorForm.twitter}
                    onChange={(e) => setMentorForm({ ...mentorForm, twitter: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="Website URL"
                    value={mentorForm.website}
                    onChange={(e) => setMentorForm({ ...mentorForm, website: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={mentorForm.email}
                    onChange={(e) => setMentorForm({ ...mentorForm, email: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm sm:col-span-2"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    placeholder={editingMentorId ? "Set / reset dashboard password (optional)" : "Dashboard password (optional)"}
                    value={mentorForm.password}
                    onChange={(e) => setMentorForm({ ...mentorForm, password: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm sm:col-span-2"
                  />
                  <p className="text-xs text-ink/45 sm:col-span-2">
                    Add an email and password to let this mentor sign in at /mentor-login. Leave the password blank to keep the current one.
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-ink/70">
                  <input
                    type="checkbox"
                    checked={mentorForm.offersFreeSession}
                    onChange={(e) => setMentorForm({ ...mentorForm, offersFreeSession: e.target.checked })}
                    className="h-4 w-4 rounded border-ink/20"
                  />
                  This mentor offers free 1:1 sessions
                </label>
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {mentorUploading ? "Uploading…" : "Upload photo (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleMentorFileUpload} className="hidden" />
                  </label>
                  {mentorForm.photo && (
                    <img src={mentorForm.photo} alt="preview" className="mx-auto mt-3 h-20 w-20 rounded-full object-cover" />
                  )}
                </div>
                <button disabled={savingMentor || mentorUploading} className="btn-primary w-full">
                  {savingMentor ? "Saving…" : editingMentorId ? "Update Mentor" : "Add Mentor"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Mentors ({mentors.length})</h2>
                <div className="space-y-3">
                  {mentors.map((m) => (
                    <div key={m._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <img src={m.photo} alt="" className="h-10 w-10 rounded-full object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{m.name}</p>
                          <p className="text-xs text-ink/40">{m.title}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditMentor(m)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleMentorDelete(m._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {mentors.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No mentors yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- ALUMNI ---------- */}
          {tab === "alumni" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleAlumnusSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingAlumnusId ? "Edit Alumnus" : "Add New Alumnus"}</h2>
                  {editingAlumnusId && (
                    <button type="button" onClick={handleCancelAlumnusEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Full name"
                  value={alumnusForm.name}
                  onChange={(e) => setAlumnusForm({ ...alumnusForm, name: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Role (e.g. Associate Software Engineer)"
                  value={alumnusForm.role}
                  onChange={(e) => setAlumnusForm({ ...alumnusForm, role: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Organization (company or university)"
                  value={alumnusForm.organization}
                  onChange={(e) => setAlumnusForm({ ...alumnusForm, organization: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Badge initial (e.g. R)"
                    maxLength={3}
                    value={alumnusForm.orgInitial}
                    onChange={(e) => setAlumnusForm({ ...alumnusForm, orgInitial: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="color"
                    value={alumnusForm.orgColor}
                    onChange={(e) => setAlumnusForm({ ...alumnusForm, orgColor: e.target.value })}
                    className="h-10 w-full rounded-lg border border-ink/10"
                  />
                </div>
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {alumnusUploading ? "Uploading…" : "Upload photo (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleAlumnusFileUpload} className="hidden" />
                  </label>
                  {alumnusForm.photo && (
                    <img src={alumnusForm.photo} alt="preview" className="mx-auto mt-3 h-20 w-20 rounded-full object-cover" />
                  )}
                </div>
                <button disabled={savingAlumnus || alumnusUploading} className="btn-primary w-full">
                  {savingAlumnus ? "Saving…" : editingAlumnusId ? "Update Alumnus" : "Add Alumnus"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Alumni ({alumniList.length})</h2>
                <div className="space-y-3">
                  {alumniList.map((a) => (
                    <div key={a._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <img src={a.photo} alt="" className="h-10 w-10 rounded-full object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{a.name}</p>
                          <p className="text-xs text-ink/40">{a.role} · {a.organization}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditAlumnus(a)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleAlumnusDelete(a._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {alumniList.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No alumni yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- PROJECTS ---------- */}
          {tab === "projects" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleProjectSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingProjectId ? "Edit Project" : "Add New Project"}</h2>
                  {editingProjectId && (
                    <button type="button" onClick={handleCancelProjectEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Project title"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Short description"
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <select
                  value={projectForm.category}
                  onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                >
                  {["Web Development", "Machine Learning", "Generative AI", "Data Science", "Cybersecurity", "Other"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input
                  placeholder="Tech stack, comma-separated (e.g. React, Node.js, MongoDB)"
                  value={projectForm.techStack}
                  onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="GitHub URL"
                    value={projectForm.githubUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Live demo URL"
                    value={projectForm.liveUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  placeholder="Built by (student/alumnus name)"
                  value={projectForm.author}
                  onChange={(e) => setProjectForm({ ...projectForm, author: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {projectUploading ? "Uploading…" : "Upload thumbnail (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleProjectFileUpload} className="hidden" />
                  </label>
                  {projectForm.thumbnail && (
                    <img src={projectForm.thumbnail} alt="preview" className="mt-3 h-32 w-full rounded-lg object-cover" />
                  )}
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
                  />
                  Feature this project
                </label>
                <button disabled={savingProject || projectUploading} className="btn-primary w-full">
                  {savingProject ? "Saving…" : editingProjectId ? "Update Project" : "Add Project"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Projects ({projects.length})</h2>
                <div className="space-y-3">
                  {projects.map((p) => (
                    <div key={p._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <img src={p.thumbnail} alt="" className="h-10 w-10 rounded-md object-cover" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{p.title}</p>
                          <p className="text-xs text-ink/40">{p.category}{p.author ? ` · ${p.author}` : ""}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditProject(p)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleProjectDelete(p._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {projects.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No projects yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- TESTIMONIALS ---------- */}
          {tab === "testimonials" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleTestimonialSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingTestimonialId ? "Edit Testimonial" : "Add New Testimonial"}</h2>
                  {editingTestimonialId && (
                    <button type="button" onClick={handleCancelTestimonialEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Full name"
                  value={testimonialForm.name}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Role (e.g. Remote Research Intern)"
                    value={testimonialForm.role}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Company/University (optional)"
                    value={testimonialForm.company}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, company: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="Testimonial message"
                  value={testimonialForm.message}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, message: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <select
                  value={testimonialForm.rating}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
                </select>
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {testimonialUploading ? "Uploading…" : "Upload photo (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handleTestimonialFileUpload} className="hidden" />
                  </label>
                  {testimonialForm.photo && (
                    <img src={testimonialForm.photo} alt="preview" className="mx-auto mt-3 h-20 w-20 rounded-full object-cover" />
                  )}
                </div>
                <button disabled={savingTestimonial || testimonialUploading} className="btn-primary w-full">
                  {savingTestimonial ? "Saving…" : editingTestimonialId ? "Update Testimonial" : "Add Testimonial"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Testimonials ({testimonials.length})</h2>
                <div className="space-y-3">
                  {testimonials.map((t) => (
                    <div key={t._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        {t.photo && <img src={t.photo} alt="" className="h-10 w-10 rounded-full object-cover" />}
                        <div>
                          <p className="text-sm font-semibold text-ink">{t.name}</p>
                          <p className="text-xs text-ink/40">{t.role}{t.company ? ` · ${t.company}` : ""} · {t.rating}★</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditTestimonial(t)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleTestimonialDelete(t._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {testimonials.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No testimonials yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- PARTNERS ---------- */}
          {tab === "partners" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handlePartnerSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingPartnerId ? "Edit Partner" : "Add Partner Logo"}</h2>
                  {editingPartnerId && (
                    <button type="button" onClick={handleCancelPartnerEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Partner/company name"
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {partnerUploading ? "Uploading…" : "Upload logo (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handlePartnerFileUpload} className="hidden" />
                  </label>
                  {partnerForm.logo && (
                    <img src={partnerForm.logo} alt="preview" className="mx-auto mt-3 h-16 object-contain" />
                  )}
                </div>
                <p className="text-xs text-ink/40">
                  Use a transparent-background PNG or SVG for the cleanest look in the scrolling logo strip.
                </p>
                <button disabled={savingPartner || partnerUploading} className="btn-primary w-full">
                  {savingPartner ? "Saving…" : editingPartnerId ? "Update Partner" : "Add Partner"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Partners ({partners.length})</h2>
                <div className="space-y-3">
                  {partners.map((p) => (
                    <div key={p._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="flex items-center gap-3">
                        <img src={p.logo} alt="" className="h-8 w-16 object-contain" />
                        <p className="text-sm font-semibold text-ink">{p.name}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditPartner(p)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handlePartnerDelete(p._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {partners.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No partner logos yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- LIVE CLASSES ---------- */}
          {tab === "liveClasses" && <LiveClassManager courses={courses} mentors={mentors} onSaved={loadData} />}

          {/* ---------- BLOG ---------- */}
          {tab === "blog" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handlePostSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingPostId ? "Edit Post" : "Write New Post"}</h2>
                  {editingPostId && (
                    <button type="button" onClick={handleCancelPostEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Post title"
                  value={postForm.title}
                  onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Excerpt (short summary)"
                  value={postForm.excerpt}
                  onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={6}
                  placeholder="Full content"
                  value={postForm.content}
                  onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Tags, comma-separated"
                  value={postForm.tags}
                  onChange={(e) => setPostForm({ ...postForm, tags: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink/20 p-4 text-sm text-ink/50 hover:border-primary-400">
                    <FaUpload /> {postUploading ? "Uploading…" : "Upload cover image (Cloudinary)"}
                    <input type="file" accept="image/*" onChange={handlePostFileUpload} className="hidden" />
                  </label>
                  {postForm.coverImage && (
                    <img src={postForm.coverImage} alt="preview" className="mt-3 h-32 w-full rounded-lg object-cover" />
                  )}
                </div>
                <button disabled={savingPost || postUploading} className="btn-primary w-full">
                  {savingPost ? "Saving…" : editingPostId ? "Update Post" : "Publish Post"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Posts ({posts.length})</h2>
                <div className="space-y-3">
                  {posts.map((p) => (
                    <div key={p._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">{p.title}</p>
                        <p className="text-xs text-ink/40">{p.author} · {new Date(p.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditPost(p)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handlePostDelete(p._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {posts.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No posts yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- JOBS ---------- */}
          {tab === "jobs" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleJobSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingJobId ? "Edit Job" : "Post a Job"}</h2>
                  {editingJobId && (
                    <button type="button" onClick={handleCancelJobEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Job title"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Company"
                  value={jobForm.company}
                  onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Location"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <select
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  >
                    {["Full-time", "Part-time", "Internship", "Contract"].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <textarea
                  required
                  rows={4}
                  placeholder="Job description"
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Apply URL"
                  value={jobForm.applyUrl}
                  onChange={(e) => setJobForm({ ...jobForm, applyUrl: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <button disabled={savingJob} className="btn-primary w-full">
                  {savingJob ? "Saving…" : editingJobId ? "Update Job" : "Post Job"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Openings ({jobs.length})</h2>
                <div className="space-y-3">
                  {jobs.map((j) => (
                    <div key={j._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">{j.title}</p>
                        <p className="text-xs text-ink/40">{j.company} · {j.location} · {j.type}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditJob(j)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleJobDelete(j._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {jobs.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No jobs posted yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- FAQS ---------- */}
          {tab === "faqs" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleFaqSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingFaqId ? "Edit FAQ" : "Add FAQ"}</h2>
                  {editingFaqId && (
                    <button type="button" onClick={handleCancelFaqEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Question"
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Answer"
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Category (e.g. Payments, Courses)"
                  value={faqForm.category}
                  onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <button disabled={savingFaq} className="btn-primary w-full">
                  {savingFaq ? "Saving…" : editingFaqId ? "Update FAQ" : "Add FAQ"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">FAQs ({faqs.length})</h2>
                <div className="space-y-3">
                  {faqs.map((f) => (
                    <div key={f._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{f.question}</p>
                        <p className="text-xs text-ink/40">{f.category}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditFaq(f)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleFaqDelete(f._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {faqs.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No FAQs yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- LIBRARY ---------- */}
          {tab === "library" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleResourceSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingResourceId ? "Edit Resource" : "Add Resource"}</h2>
                  {editingResourceId && (
                    <button type="button" onClick={handleCancelResourceEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <p className="text-xs text-ink/40">Shown on the public Library page. Anyone can open or download it.</p>
                <input
                  required
                  placeholder="Title (e.g. Eloquent JavaScript)"
                  value={resourceForm.title}
                  onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Author (e.g. Marijn Haverbeke)"
                  value={resourceForm.author}
                  onChange={(e) => setResourceForm({ ...resourceForm, author: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Short description (optional)"
                  value={resourceForm.description}
                  onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={resourceForm.category}
                    onChange={(e) => setResourceForm({ ...resourceForm, category: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  >
                    {resourceCategories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={resourceForm.type}
                    onChange={(e) => setResourceForm({ ...resourceForm, type: e.target.value })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  >
                    {resourceTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-4 rounded-lg border-2 border-dashed border-ink/10 p-4">
                  {resourceForm.coverImage ? (
                    <img src={resourceForm.coverImage} alt="cover" className="h-20 w-14 shrink-0 rounded object-cover shadow" />
                  ) : (
                    <span className="flex h-20 w-14 shrink-0 items-center justify-center rounded bg-ink/5 text-ink/30">
                      <FaBookOpen />
                    </span>
                  )}
                  <div className="text-left">
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary-600">
                      <FaUpload /> {resourceForm.coverImage ? "Change cover" : "Upload cover (optional)"}
                      <input type="file" accept="image/*" onChange={handleResourceCoverUpload} className="hidden" />
                    </label>
                    <p className="mt-1 text-xs text-ink/40">No cover? The site draws one from the title.</p>
                  </div>
                </div>
                <div className="rounded-lg border-2 border-dashed border-ink/10 p-4 text-center">
                  <label className="flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-primary-600">
                    <FaUpload /> {resourceUploading ? "Uploading…" : "Upload book PDF"}
                    <input type="file" accept="application/pdf" onChange={handleResourceFileUpload} className="hidden" />
                  </label>
                  <p className="my-2 text-xs text-ink/30">— or paste a link —</p>
                  <input
                    placeholder="https://… (Google Drive, YouTube, website)"
                    value={resourceForm.url}
                    onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value, fileId: "" })}
                    className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <button disabled={savingResource || resourceUploading} className="btn-primary w-full">
                  {savingResource ? "Saving…" : editingResourceId ? "Update Resource" : "Add Resource"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Library ({resources.length})</h2>
                <div className="space-y-3">
                  {resources.map((r) => (
                    <div key={r._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{r.title}</p>
                        <p className="text-xs text-ink/40">
                          {r.author ? `${r.author} · ` : ""}
                          {r.category} · {r.type}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-ink/40 hover:text-primary-600" aria-label="Open">
                          <FaExternalLinkAlt />
                        </a>
                        <button onClick={() => handleEditResource(r)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleResourceDelete(r._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {resources.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No resources yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- COUPONS ---------- */}
          {tab === "coupons" && (
            <div className="grid gap-8 lg:grid-cols-5">
              <form onSubmit={handleCouponSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-ink">{editingCouponId ? "Edit Coupon" : "Create Coupon"}</h2>
                  {editingCouponId && (
                    <button type="button" onClick={handleCancelCouponEdit} className="flex items-center gap-1 text-xs font-bold text-ink/40 hover:text-red-500">
                      <FaTimes /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Coupon code (e.g. WELCOME20)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm uppercase"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  >
                    <option value="percent">Percent off</option>
                    <option value="flat">Flat amount off</option>
                  </select>
                  <input
                    required
                    type="number"
                    placeholder={couponForm.discountType === "percent" ? "e.g. 20" : "e.g. 500"}
                    value={couponForm.discountValue}
                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Max uses (0 = unlimited)"
                    value={couponForm.maxUses}
                    onChange={(e) => setCouponForm({ ...couponForm, maxUses: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={couponForm.expiresAt}
                    onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                    className="rounded-lg border border-ink/10 px-3 py-2 text-sm"
                  />
                </div>
                <button disabled={savingCoupon} className="btn-primary w-full">
                  {savingCoupon ? "Saving…" : editingCouponId ? "Update Coupon" : "Create Coupon"}
                </button>
              </form>

              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                <h2 className="mb-4 font-display font-bold text-ink">Active Coupons ({coupons.length})</h2>
                <div className="space-y-3">
                  {coupons.map((c) => (
                    <div key={c._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-primary-700">{c.code}</p>
                        <p className="text-xs text-ink/40">
                          {c.discountType === "percent" ? `${c.discountValue}% off` : `Rs ${c.discountValue} off`}
                          {" · "}Used {c.usedCount}{c.maxUses > 0 ? `/${c.maxUses}` : ""}
                          {c.expiresAt ? ` · Expires ${new Date(c.expiresAt).toLocaleDateString()}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <button onClick={() => handleEditCoupon(c)} className="text-primary-500 hover:text-primary-700">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleCouponDelete(c._id)} className="text-red-500 hover:text-red-700">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                  {coupons.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No coupons yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- ANALYTICS ---------- */}
          {tab === "analytics" && (
            <div className="space-y-8">
              <div className="grid gap-5 sm:grid-cols-3">
                {(() => {
                  const completedPayments = payments.filter((p) => p.status === "completed");
                  const revenue = completedPayments.reduce((sum, p) => sum + p.amount, 0);
                  const conversionRate = contacts.length > 0 ? Math.round((enrollments.length / contacts.length) * 100) : 0;
                  return (
                    <>
                      <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Total Revenue</p>
                        <p className="mt-2 font-display text-2xl font-extrabold text-primary-700">Rs {revenue.toLocaleString()}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Total Enrollments</p>
                        <p className="mt-2 font-display text-2xl font-extrabold text-ink">{enrollments.length}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Inquiry → Enrollment Rate</p>
                        <p className="mt-2 font-display text-2xl font-extrabold text-ink">{conversionRate}%</p>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 font-display font-bold text-ink">Enrollments by Course</h2>
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer>
                    <BarChart
                      data={courses.map((c) => ({
                        name: c.title.length > 14 ? c.title.slice(0, 14) + "…" : c.title,
                        enrollments: enrollments.filter((e) => e.course?._id === c._id || e.course === c._id).length,
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" interval={0} angle={-30} textAnchor="end" height={65} tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="enrollments" fill="#0C8A6C" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ---------- INQUIRIES ---------- */}
          {tab === "inquiries" && (
            <div className="flex flex-col gap-8">
              {/* sync bar — enrollments are listed first (see order-first below) */}
              <div className="order-first -mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink/50">
                <span>
                  {lastSynced ? `Updated ${lastSynced.toLocaleTimeString()} · refreshes every minute` : "Loading latest…"}
                </span>
                <button
                  type="button"
                  onClick={loadActivity}
                  className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 font-bold text-ink/70 hover:border-primary-300 hover:text-primary-700"
                >
                  ↻ Refresh
                </button>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-ink">Recent Inquiries ({contacts.length})</h2>
                  <button
                    onClick={() => exportCsv("inquiries.csv", "inquiries.csv")}
                    className="flex items-center gap-2 rounded-full border-2 border-primary-200 px-4 py-1.5 text-xs font-bold text-primary-700 hover:border-primary-400"
                  >
                    <FaFileCsv /> Export CSV
                  </button>
                </div>
                <div className="space-y-3">
                  {contacts.map((c) => (
                    <div key={c._id} className="rounded-lg border border-ink/5 p-4 text-sm">
                      <p className="font-semibold text-ink">{c.name} · {c.email}</p>
                      {c.phone && <p className="text-xs text-ink/40">{c.phone}</p>}
                      <p className="mt-1 text-ink/60">{c.message}</p>
                    </div>
                  ))}
                  {contacts.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No inquiries yet.</p>)}
                </div>
              </div>

              <div className="order-first rounded-2xl bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-ink">Enrollments ({enrollments.length})</h2>
                  <button
                    onClick={() => exportCsv("enrollments.csv", "enrollments.csv")}
                    className="flex items-center gap-2 rounded-full border-2 border-primary-200 px-4 py-1.5 text-xs font-bold text-primary-700 hover:border-primary-400"
                  >
                    <FaFileCsv /> Export CSV
                  </button>
                </div>
                <div className="space-y-3">
                  {enrollments.map((e) => (
                    <div key={e._id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ink/5 p-3 text-sm">
                      <div>
                        <p className="font-semibold text-ink">{e.name} · {e.email}</p>
                        <p className="text-xs text-ink/40">
                          {e.course?.title}
                          {e.couponCode ? ` · Coupon: ${e.couponCode}` : ""}
                          {e.createdAt ? ` · ${new Date(e.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                          e.status === "confirmed" ? "bg-emerald-100 text-emerald-700" :
                          e.status === "cancelled" ? "bg-red-100 text-red-700" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {e.status}
                        </span>
                        {e.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleApproveEnrollment(e._id)}
                              className="rounded-full bg-primary-600 px-3 py-1 text-xs font-bold text-white hover:bg-primary-700"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectEnrollment(e._id)}
                              className="rounded-full border border-ink/10 px-3 py-1 text-xs font-bold text-ink/50 hover:border-red-300 hover:text-red-600"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  {enrollments.length === 0 && (dataLoading ? <ListSkeleton /> : <p className="text-sm text-ink/40">No enrollments yet.</p>)}
                </div>
              </div>
            </div>
          )}

          {/* ---------- BROADCAST ---------- */}
          {tab === "broadcast" && (
            <div className="mx-auto max-w-2xl">
              <form onSubmit={handleBroadcastSend} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="font-display font-bold text-ink">Send Bulk Email</h2>
                <p className="text-xs text-ink/50">
                  Sends via BCC in batches of 50. SMS broadcast isn't available — it needs a paid SMS gateway
                  (e.g. Sparrow SMS, Twilio) with its own account, which isn't configured here.
                </p>
                <select
                  value={broadcastForm.audience}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, audience: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                >
                  <option value="both">Students + Newsletter Subscribers</option>
                  <option value="students">Enrolled Students Only</option>
                  <option value="subscribers">Newsletter Subscribers Only</option>
                  <option value="mentors">Mentors / Teachers Only</option>
                </select>
                <input
                  required
                  placeholder="Email subject"
                  value={broadcastForm.subject}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, subject: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={8}
                  placeholder="Write your message…"
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                />
                <button disabled={sendingBroadcast} className="btn-primary w-full">
                  {sendingBroadcast ? "Sending…" : "Send Broadcast"}
                </button>
              </form>
            </div>
          )}

          {/* ---------- ADMINS / TEAM ---------- */}
          {tab === "admins" && (
            <div>
              {admin?.role !== "super-admin" ? (
                <div className="rounded-2xl bg-white p-6 text-sm text-ink/50 shadow-sm">
                  Only a super-admin can manage the team. Contact your super-admin for access.
                </div>
              ) : (
                <div className="grid gap-8 lg:grid-cols-5">
                  <form onSubmit={handleAdminInvite} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                    <h2 className="font-display font-bold text-ink">Add Team Member</h2>
                    <input
                      required
                      placeholder="Full name"
                      value={adminForm.name}
                      onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                      className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email"
                      value={adminForm.email}
                      onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                      className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      type="password"
                      placeholder="Temporary password"
                      value={adminForm.password}
                      onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                      className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                    />
                    <select
                      value={adminForm.role}
                      onChange={(e) => setAdminForm({ ...adminForm, role: e.target.value })}
                      className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
                    >
                      <option value="editor">Editor</option>
                      <option value="super-admin">Super Admin</option>
                    </select>
                    <button disabled={savingAdmin} className="btn-primary w-full">
                      {savingAdmin ? "Adding…" : "Add Team Member"}
                    </button>
                  </form>

                  <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3">
                    <h2 className="mb-4 font-display font-bold text-ink">Team ({admins.length})</h2>
                    <div className="space-y-3">
                      {admins.map((a) => (
                        <div key={a._id} className="flex items-center justify-between rounded-lg border border-ink/5 p-3">
                          <div>
                            <p className="text-sm font-semibold text-ink">{a.name}</p>
                            <p className="text-xs text-ink/40">{a.email} · {a.role}</p>
                          </div>
                          {a._id !== admin._id && (
                            <button onClick={() => handleAdminDelete(a._id)} className="text-red-500 hover:text-red-700">
                              <FaTrash />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;