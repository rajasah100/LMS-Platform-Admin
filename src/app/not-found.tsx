"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FaHome } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <motion.h1
        initial={{ opacity: 0, y: -30, rotateX: 45 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 800 }}
        className="font-display text-7xl font-extrabold text-primary-600"
      >
        404
      </motion.h1>
      <p className="mt-4 text-lg font-bold text-ink">Looks like this page doesn't exist in the admin panel.</p>
      <p className="mt-2 text-sm text-ink/50">The page you're looking for doesn't exist or has moved.</p>
      <Link href="/dashboard" className="btn-primary mt-8">
        <FaHome /> Back to Dashboard
      </Link>
    </div>
  );
}
