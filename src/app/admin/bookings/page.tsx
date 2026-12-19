
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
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

export default function ManageBookingsPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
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
    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this booking?`
    );

    if (!confirmed) return;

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

  const filteredBookings = bookings.filter((booking) => {
    const matchesFilter =
      activeFilter === "All" || booking.status === activeFilter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      booking.studentName.toLowerCase().includes(searchText) ||
      booking.studentEmail.toLowerCase().includes(searchText) ||
      booking.facilityName.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Cancelled":
        return "bg-gray-100 text-gray-600";
      case "Completed":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <Navbar
        variant="admin"
        active="bookings"
        userName={admin.name}
        userEmail={admin.email}
      />

      <main className="min-w-0 flex-1 p-6 md:p-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm text-gray-500">Administration</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Manage Bookings
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            View, review, and manage student facility reservations.
          </p>
        </div>

        {/* Booking Table */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              All Reservations
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Manage all student booking requests.
            </p>
          </div>

          {/* Search */}
          <div className="mb-5">
            <div className="flex max-w-md items-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Search size={18} className="shrink-0 text-gray-400" />

              <input
                type="text"
                placeholder="Search student or facility..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Filter */}
          <div className="mb-6 flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  activeFilter === filter
                    ? "bg-blue-700 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-4 font-semibold">Student</th>
                  <th className="px-4 py-4 font-semibold">Facility</th>
                  <th className="px-4 py-4 font-semibold">Date</th>
                  <th className="px-4 py-4 font-semibold">Time</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-14 text-center text-gray-500"
                    >
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">
                          {booking.studentName}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {booking.studentEmail}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-700">
                        {booking.facilityName}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} className="text-gray-400" />
                          {formatDate(booking.date)}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        <span className="flex items-center gap-2">
                          <Clock size={15} className="text-gray-400" />
                          {booking.time}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            booking.status
                          )}`}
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
                              className="flex items-center gap-1 rounded-md bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
                            >
                              <CheckCircle size={14} />
                              Approve
                            </button>

                            <button
                              onClick={() =>
                                updateBookingStatus(booking.id, "Rejected")
                              }
                              className="flex items-center gap-1 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                            >
                              <XCircle size={14} />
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

          <div className="mt-5 text-sm text-gray-500">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </div>
        </section>
      </main>
    </div>
  );
}
