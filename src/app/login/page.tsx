"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

const AdminLogin = () => {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-50 px-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 30, rotateX: -25 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg"
      >
        <img src="/assets/logo.svg" alt="AchieverPath Logo" className="mx-auto mb-6 h-16 w-auto object-contain" />
        <h1 className="font-display text-xl font-bold text-ink">Admin Login</h1>
        <p className="mt-1 text-sm text-ink/50">Sign in to manage AchieverPath content.</p>
        <div className="mt-6 space-y-4">
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-ink/10 px-4 py-2.5 text-sm outline-none focus:border-primary-500"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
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

export default AdminLogin;
