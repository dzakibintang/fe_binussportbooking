
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  GraduationCap,
  ShieldCheck,
  X,
  UserRound,
} from "lucide-react";

type User = {
  name: string;
  email: string;
  role: "student" | "admin";
};

export default function LoginPage() {
  const router = useRouter();

  const [showAccounts, setShowAccounts] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // Check existing session
  useEffect(() => {
    const savedUser = localStorage.getItem("binusUser");

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser) as User;

        if (user.role === "student") {
          router.replace("/dashboard");
          return;
        }

        if (user.role === "admin") {
          router.replace("/admin/dashboard");
          return;
        }

        localStorage.removeItem("binusUser");
      } catch {
        localStorage.removeItem("binusUser");
      }
    }

    setIsCheckingSession(false);
  }, [router]);

  // Mock authentication
  const handleLogin = (role: "student" | "admin") => {
    const user: User =
      role === "student"
        ? {
            name: "Demo Student",
            email: "student@binus.ac.id",
            role: "student",
          }
        : {
            name: "Demo Admin",
            email: "admin@binus.ac.id",
            role: "admin",
          };

    localStorage.setItem("binusUser", JSON.stringify(user));

    if (role === "student") {
      router.replace("/dashboard");
    } else {
      router.replace("/admin/dashboard");
    }
  };

  // Loading session
  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm text-gray-500">
            Checking session...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-5 py-10">

      <div className="w-full max-w-md">

        {/* Back to Home */}
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Login Card */}
        <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-xl shadow-blue-100/50 sm:p-9">

          {/* Header */}
          <div className="mb-8 text-center">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <CalendarDays size={28} />
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-blue-700">
              BINUS SPORT
            </h1>

            <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
              Sports Facility Booking System
            </p>

            <h2 className="mt-8 text-2xl font-bold text-gray-900">
              Welcome Back!
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Sign in with your BINUS account to book your favorite sports facilities.
            </p>

          </div>

          {/* SSO Button */}
          <button
            type="button"
            onClick={() => setShowAccounts(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 hover:shadow-blue-300 active:scale-[0.99]"
          >
            Continue with BINUS SSO
            <ArrowRight size={18} />
          </button>

          {/* Security Info */}
          <div className="mt-6 flex items-start gap-2 rounded-xl bg-blue-50 p-3">
            <ShieldCheck size={17} className="mt-0.5 shrink-0 text-blue-600" />
            <p className="text-xs leading-relaxed text-blue-700">
              Secure access for BINUS students and administrators.
            </p>
          </div>

          {/* Mock SSO Notice */}
          <p className="mt-5 text-center text-xs text-gray-400">
            Demonstration environment. Not connected to official BINUS SSO.
          </p>

        </div>

        {/* Footer */}
        <p className="mt-7 text-center text-xs text-gray-400">
          © 2026 BINUS SPORT. Sports Facility Booking System.
        </p>

      </div>

      {/* Select Account Modal */}
      {showAccounts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5 py-6 backdrop-blur-sm">

          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowAccounts(false)}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close account selection"
            >
              <X size={19} />
            </button>

            {/* Modal Header */}
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound size={24} />
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                Select Account
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Choose an account to continue to BINUS SPORT.
              </p>
            </div>

            {/* Student Account */}
            <button
              type="button"
              onClick={() => handleLogin("student")}
              className="mb-3 flex w-full items-center gap-4 rounded-xl border border-gray-200 p-4 text-left transition hover:border-blue-400 hover:bg-blue-50"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <GraduationCap size={23} />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-gray-900">
                  Student
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Demo Student Account
                </p>
              </div>

              <ArrowRight size={18} className="text-gray-400" />
            </button>

            {/* Admin Account */}
            <button
              type="button"
              onClick={() => handleLogin("admin")}
              className="flex w-full items-center gap-4 rounded-xl border border-gray-200 p-4 text-left transition hover:border-blue-400 hover:bg-blue-50"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <ShieldCheck size={22} />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-gray-900">
                  Administrator
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Demo Admin Account
                </p>
              </div>

              <ArrowRight size={18} className="text-gray-400" />
            </button>

            <p className="mt-5 text-center text-xs text-gray-400">
              Mock BINUS SSO Authentication
            </p>

          </div>
        </div>
      )}

    </main>
  );
}
