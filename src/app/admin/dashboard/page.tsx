
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  ClipboardList,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";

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

type User = {
  name: string;
  email: string;
  role: "student" | "admin";
};

export default function AdminDashboardPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [admin, setAdmin] = useState<User | null>(null);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    const storedUser = localStorage.getItem("binusUser");

    if (!storedUser) {
      router.push("/login");
      return;
    }

    const currentUser: User = JSON.parse(storedUser);

    if (currentUser.role !== "admin") {
      router.push("/dashboard");
      return;
    }

    setAdmin(currentUser);

    const storedBookings = localStorage.getItem("binusBookings");

    if (storedBookings) {
      setBookings(JSON.parse(storedBookings));
    }
  }, [router]);

  const updateBookingStatus = (
    id: string,
    status: "Approved" | "Rejected"
  ) => {
    const updatedBookings = bookings.map((booking) =>
      booking.id === id ? { ...booking, status } : booking
    );

    setBookings(updatedBookings);

    localStorage.setItem(
      "binusBookings",
      JSON.stringify(updatedBookings)
    );
  };

  const filters = [
    "All",
    "Pending",
    "Approved",
    "Rejected",
    "Cancelled",
    "Completed",
  ];

  const filteredBookings =
    activeFilter === "All"
      ? bookings
      : bookings.filter((booking) => booking.status === activeFilter);

  const formatDate = (date: string) => {
    return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 md:flex">
      <Navbar
        variant="admin"
        active="dashboard"
        userName={admin.name}
        userEmail={admin.email}
      />

      <main className="min-w-0 flex-1 p-6 md:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Administration</p>
            <h2 className="mt-1 text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Welcome back, {admin.name}. Here's your booking overview.
            </p>
          </div>

          <div className="rounded-lg bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
            <CalendarDays className="mr-2 inline" size={16} />
            BINUS Sports Booking
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Bookings"
            value={bookings.length}
            icon={<ClipboardList size={22} />}
            color="bg-blue-100 text-blue-700"
          />

          <StatCard
            title="Pending Approval"
            value={bookings.filter((b) => b.status === "Pending").length}
            icon={<Clock size={22} />}
            color="bg-yellow-100 text-yellow-700"
          />

          <StatCard
            title="Approved"
            value={bookings.filter((b) => b.status === "Approved").length}
            icon={<CheckCircle size={22} />}
            color="bg-green-100 text-green-700"
          />

          <StatCard
            title="Rejected"
            value={bookings.filter((b) => b.status === "Rejected").length}
            icon={<XCircle size={22} />}
            color="bg-red-100 text-red-700"
          />
        </div>

        {/* Booking Management */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Booking Management
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Review and manage student reservations.
              </p>
            </div>

            <button
              onClick={() => router.push("/admin/bookings")}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              View All Bookings
            </button>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-4 py-2 text-xs font-semibold ${
                  activeFilter === filter
                    ? "bg-blue-700 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="border-b bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-4 py-4">Student</th>
                  <th className="px-4 py-4">Facility</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Time</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-gray-500"
                    >
                      No bookings available.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">
                          {booking.studentName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {booking.studentEmail}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-700">
                        {booking.facilityName}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {formatDate(booking.date)}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {booking.time}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            booking.status === "Approved"
                              ? "bg-green-100 text-green-700"
                              : booking.status === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : booking.status === "Rejected"
                              ? "bg-red-100 text-red-700"
                              : booking.status === "Completed"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        {booking.status === "Pending" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                updateBookingStatus(booking.id, "Approved")
                              }
                              className="rounded-md bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                            >
                              Approve
                            </button>

                            <button
                              onClick={() =>
                                updateBookingStatus(booking.id, "Rejected")
                              }
                              className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            No action
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      </div>
      <h3 className="mt-5 text-3xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}
