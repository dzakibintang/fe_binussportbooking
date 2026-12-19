
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, LayoutDashboard, ClipboardList, Building2 } from "lucide-react";

type NavbarProps = {
  variant: "public" | "student" | "admin";
  active?: string;
  userName?: string;
  userEmail?: string;
};

export default function Navbar({
  variant,
  active = "",
  userName = "Administrator",
  userEmail = "",
}: NavbarProps) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("binusUser");
    router.push("/login");
  };

  // Landing Page Navbar
  if (variant === "public") {
    return (
      <nav className="flex items-center justify-between border-b bg-white px-8 py-5">
        <Link href="/">
          <h1 className="text-2xl font-bold text-blue-600">
            BINUS SPORT
          </h1>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link
            href="/"
            className={active === "home" ? "font-semibold text-blue-600" : "text-gray-600 hover:text-blue-600"}
          >
            Home
          </Link>

          <Link
            href="/facilities"
            className={active === "facilities" ? "font-semibold text-blue-600" : "text-gray-600 hover:text-blue-600"}
          >
            Facilities
          </Link>

          <Link
            href="/login"
            className="rounded-lg border border-blue-600 px-5 py-2 text-blue-600 hover:bg-blue-50"
          >
            Login
          </Link>
        </div>
      </nav>
    );
  }

  // Student Navbar
  if (variant === "student") {
    return (
      <nav className="flex items-center justify-between border-b bg-white px-8 py-5">
        <Link href="/dashboard">
          <h1 className="text-2xl font-bold text-blue-600">
            BINUS SPORT
          </h1>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link
            href="/dashboard"
            className={active === "dashboard" ? "font-semibold text-blue-600" : "text-gray-600 hover:text-blue-600"}
          >
            Dashboard
          </Link>

          <Link
            href="/facilities"
            className={active === "facilities" ? "font-semibold text-blue-600" : "text-gray-600 hover:text-blue-600"}
          >
            Facilities
          </Link>

          <Link
            href="/my-bookings"
            className={active === "bookings" ? "font-semibold text-blue-600" : "text-gray-600 hover:text-blue-600"}
          >
            My Bookings
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-gray-600 hover:bg-gray-100"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </nav>
    );
  }

  // Admin Sidebar
  return (
    <aside className="w-full bg-blue-950 text-white md:min-h-screen md:w-64 md:shrink-0">
      <div className="border-b border-blue-900 px-6 py-6">
        <h1 className="text-xl font-bold">
          BINUS <span className="text-blue-400">SPORT</span>
        </h1>
        <p className="mt-1 text-xs text-blue-300">Admin Panel</p>
      </div>

      <div className="space-y-2 p-4">
        <Link
          href="/admin/dashboard"
          className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm ${
            active === "dashboard"
              ? "bg-blue-800 font-medium"
              : "text-blue-100 hover:bg-blue-900"
          }`}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link
          href="/admin/bookings"
          className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm ${
            active === "bookings"
              ? "bg-blue-800 font-medium"
              : "text-blue-100 hover:bg-blue-900"
          }`}
        >
          <ClipboardList size={18} />
          Manage Bookings
        </Link>

        <Link
          href="/admin/facilities"
          className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm ${
            active === "facilities"
              ? "bg-blue-800 font-medium"
              : "text-blue-100 hover:bg-blue-900"
          }`}
        >
          <Building2 size={18} />
          Facilities
        </Link>
      </div>

      <div className="border-t border-blue-900 p-4 md:mt-8">
        <div className="mb-4 px-3">
          <p className="text-sm font-semibold">{userName}</p>
          <p className="text-xs text-blue-300">{userEmail}</p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-300 hover:bg-blue-900"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
