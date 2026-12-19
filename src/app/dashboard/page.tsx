
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  User,
  CheckCircle2,
  Hourglass,
  ClipboardList,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

type UserData = {
  name: string;
  email: string;
  role: string;
};

type Booking = {
  id: string;
  studentName: string;
  studentEmail: string;
  facilityId: string;
  facilityName: string;
  date: string;
  time: string;
  status: "Pending" | "Approved" | "Rejected" | "Cancelled" | "Completed";
  createdAt: string;
};

const facilities = [
  {
    id: "basketball",
    name: "Basketball Court",
    description: "Practice your shots and enjoy the game.",
    image: "/basketball.jpg",
    color: "bg-orange-50 text-orange-600",
  },
  {
    id: "badminton",
    name: "Badminton Court",
    description: "Play, compete, and improve your skills.",
    image: "/badminton.jpg",
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: "futsal",
    name: "Futsal Court",
    description: "Bring your team and enjoy the match.",
    image: "/futsal.jpg",
    color: "bg-green-50 text-green-600",
  },
  {
    id: "volleyball",
    name: "Volleyball Court",
    description: "Build teamwork through every serve.",
    image: "/volleyball.jpg",
    color: "bg-purple-50 text-purple-600",
  },
];

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserData | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const loadDashboard = () => {
      const storedUser = localStorage.getItem("binusUser");

      if (!storedUser) {
        router.replace("/login");
        return;
      }

      try {
        const parsedUser: UserData = JSON.parse(storedUser);

        if (parsedUser.role !== "student") {
          router.replace("/admin/dashboard");
          return;
        }

        setUser(parsedUser);

        const storedBookings = localStorage.getItem("binusBookings");
        const allBookings: Booking[] = storedBookings
          ? JSON.parse(storedBookings)
          : [];

        setBookings(
          allBookings.filter(
            (booking) => booking.studentEmail === parsedUser.email
          )
        );
      } catch {
        localStorage.removeItem("binusUser");
        router.replace("/login");
      }
    };

    loadDashboard();

    window.addEventListener("storage", loadDashboard);

    return () => {
      window.removeEventListener("storage", loadDashboard);
    };
  }, [router]);

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const approvedBookings = bookings.filter(
    (booking) => booking.status === "Approved"
  ).length;

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [bookings]);

  const getStatusStyle = (status: Booking["status"]) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Approved":
        return "bg-green-50 text-green-700 border-green-200";
      case "Rejected":
        return "bg-red-50 text-red-700 border-red-200";
      case "Cancelled":
        return "bg-gray-100 text-gray-600 border-gray-200";
      case "Completed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  const firstName = user.name.split(" ")[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar variant="student" active="dashboard" />

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-10">
        {/* Welcome Section */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-7 text-white shadow-lg shadow-blue-900/10 sm:p-10">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />

          <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-50">
                <Sparkles size={14} />
                BINUS SPORT FACILITY
              </div>

              <p className="mb-2 text-sm font-medium text-blue-100">
                Student Dashboard
              </p>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back, {firstName}!
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100 sm:text-base">
                Ready to get active? Find your favorite sports facility and
                schedule your next game with ease.
              </p>

              <Link
                href="/facilities"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-md transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Book a Facility
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="hidden h-40 w-40 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm md:flex">
              <CalendarDays size={76} strokeWidth={1.2} />
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Booking Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A quick summary of your facility reservations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <ClipboardList size={22} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  All time
                </span>
              </div>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {totalBookings}
              </p>
              <p className="mt-1 text-sm text-slate-500">Total Bookings</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Hourglass size={22} />
                </div>
                <span className="text-xs font-medium text-amber-600">
                  In review
                </span>
              </div>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {pendingBookings}
              </p>
              <p className="mt-1 text-sm text-slate-500">Pending Bookings</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <CheckCircle2 size={22} />
                </div>
                <span className="text-xs font-medium text-green-600">
                  Confirmed
                </span>
              </div>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {approvedBookings}
              </p>
              <p className="mt-1 text-sm text-slate-500">Approved Bookings</p>
            </div>
          </div>
        </section>

        {/* Facilities */}
        <section className="mb-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Explore Facilities
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose a facility and start planning your next game.
              </p>
            </div>

            <Link
              href="/facilities"
              className="hidden items-center gap-1 text-sm font-semibold text-blue-600 transition hover:text-blue-800 sm:flex"
            >
              View all
              <ChevronRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {facilities.map((facility) => (
              <div
                key={facility.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={facility.image}
                    alt={facility.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <span className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm">
                    Available Facility
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-bold text-slate-900">
                    {facility.name}
                  </h3>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                    {facility.description}
                  </p>

                  <Link
                    href="/facilities"
                    className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                  >
                    Book Now
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/facilities"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-blue-600 sm:hidden"
          >
            View All Facilities
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* Recent Bookings and Account */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Bookings */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="font-bold text-slate-900">Recent Bookings</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest facility reservations.
                </p>
              </div>

              <Link
                href="/my-bookings"
                className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                View all
                <ArrowRight size={15} />
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <CalendarDays size={26} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">
                  No bookings yet
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-slate-500">
                  You haven&apos;t made any reservations. Explore our
                  facilities and book your first session.
                </p>
                <Link
                  href="/facilities"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Explore Facilities
                  <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col gap-3 px-6 py-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">
                        {booking.facilityName}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(booking.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {booking.time}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Account Information */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="font-bold text-slate-900">
                Account Information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your student account details.
              </p>
            </div>

            <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="text-xs font-medium text-blue-600">
                  BINUS Student
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-5">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <User size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Full Name</p>
                  <p className="mt-1 break-words text-sm font-medium text-slate-700">
                    {user.name}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <MapPin size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Email Address</p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-700">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-blue-50 p-4">
              <p className="text-xs leading-5 text-blue-700">
                Keep your account information up to date to make your booking
                experience easier.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
