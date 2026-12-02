"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaSignOutAlt, FaChalkboardTeacher } from "react-icons/fa";
import toast from "react-hot-toast";
import api from "@/api/client";
import LiveClassManager from "@/components/LiveClassManager";

const MentorDashboard = () => {
  const router = useRouter();
  const [mentor, setMentor] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("sw_mentor_token")) {
      router.replace("/mentor-login");
      return;
    }

    const loadDashboard = async () => {
      try {
        const { data: currentMentor } = await api.get("/mentor-auth/me");
        setMentor(currentMentor);
        const { data: courseList } = await api.get("/courses");
        setCourses(courseList);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("sw_mentor_token");
          router.replace("/mentor-login");
        } else {
          toast.error(error.response?.data?.message || "Couldn't load the dashboard");
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  const logout = () => {
    localStorage.removeItem("sw_mentor_token");
    router.replace("/mentor-login");
  };

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center text-sm font-semibold text-ink/50">Loading dashboard…</main>;
  }

  if (!mentor) return null;

  return (
    <main className="min-h-screen bg-primary-50/60">
      <header className="border-b border-ink/5 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <FaChalkboardTeacher />
            </span>
            <div>
              <p className="font-display font-bold text-ink">Mentor Dashboard</p>
              <p className="text-xs text-ink/50">{mentor.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm font-semibold text-ink/60 hover:bg-ink/5"
          >
            <FaSignOutAlt /> Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-black text-ink">Your live classes</h1>
          <p className="mt-1 text-sm text-ink/55">Schedule and manage the classes assigned to you.</p>
        </div>
        <LiveClassManager courses={courses} mentorMode />
      </div>
    </main>
  );
};

export default MentorDashboard;
