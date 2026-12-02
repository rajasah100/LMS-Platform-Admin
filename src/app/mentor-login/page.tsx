"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "@/api/client";

const MentorLogin = () => {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/mentor-auth/login", form);
      localStorage.setItem("sw_mentor_token", data.token);
      toast.success(`Welcome, ${data.name}`);
      router.push("/mentor-dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-50 px-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg"
      >
        <img src="/assets/logo.svg" alt="AchieverPath Logo" className="mx-auto mb-6 h-16 w-auto object-contain" />
        <h1 className="font-display text-xl font-bold text-ink">Mentor Login</h1>
        <p className="mt-1 text-sm text-ink/50">Sign in to manage your live classes.</p>
        <div className="mt-6 space-y-4">
          <input
            required
            type="email"
            autoComplete="username"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            className="w-full rounded-lg border border-ink/10 px-4 py-2.5 text-sm outline-none focus:border-primary-500"
          />
          <input
            required
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            className="w-full rounded-lg border border-ink/10 px-4 py-2.5 text-sm outline-none focus:border-primary-500"
          />
        </div>
        <button disabled={loading} className="btn-primary mt-6 w-full">
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </motion.form>
    </div>
  );
};

export default MentorLogin;
