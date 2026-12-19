
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock,
  MapPin,
  XCircle,
  ClipboardList,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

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

export default function MyBookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("binusUser");

    if (!storedUser) {
      router.push("/login");
      return;
    }

    const currentUser: User = JSON.parse(storedUser);

    if (currentUser.role !== "student") {
      router.push("/admin/dashboard");
      return;
    }

    setUser(currentUser);

    const storedBookings = localStorage.getItem("binusBookings");

    if (storedBookings) {
      const allBookings: Booking[] = JSON.parse(storedBookings);

      const myBookings = allBookings.filter(
        (booking) => booking.studentEmail === currentUser.email
      );

      setBookings(myBookings);
    }

    setLoading(false);
  }, [router]);

  const handleCancelBooking = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const storedBookings = localStorage.getItem("binusBookings");

    if (!storedBookings) return;

    const allBookings: Booking[] = JSON.parse(storedBookings);

    const updatedBookings = allBookings.map((booking) =>
      booking.id === id
        ? { ...booking, status: "Cancelled" as const }
        : booking
    );

    localStorage.setItem(
      "binusBookings",
      JSON.stringify(updatedBookings)
    );

    setBookings(
      updatedBookings.filter(
        (booking) => booking.studentEmail === user?.email
      )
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

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar variant="student" active="bookings" />

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <ClipboardList size={25} />
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                My Bookings
              </h2>
              <p className="mt-1 text-gray-500">
                Manage and track your sports facility reservations.
              </p>
            </div>
          </div>
        </div>

        {/* Booking Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Total Bookings</p>
            <h3 className="mt-2 text-3xl font-bold text-gray-900">
              {bookings.length}
            </h3>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Pending</p>
            <h3 className="mt-2 text-3xl font-bold text-yellow-600">
              {bookings.filter((b) => b.status === "Pending").length}
            </h3>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Approved</p>
            <h3 className="mt-2 text-3xl font-bold text-green-600">
              {bookings.filter((b) => b.status === "Approved").length}
            </h3>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Completed</p>
            <h3 className="mt-2 text-3xl font-bold text-blue-600">
              {bookings.filter((b) => b.status === "Completed").length}
            </h3>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                activeFilter === filter
                  ? "bg-blue-700 text-white"
                  : "border bg-white text-gray-600 hover:border-blue-500 hover:text-blue-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Booking List */}
        <div className="space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <ClipboardList size={30} />
              </div>

              <h3 className="text-xl font-semibold text-gray-900">
                No bookings found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {activeFilter === "All"
                  ? "You haven't made any reservations yet."
                  : `You don't have any ${activeFilter.toLowerCase()} bookings.`}
              </p>

              <button
                onClick={() => router.push("/facilities")}
                className="mt-6 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Explore Facilities
              </button>
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-bold text-gray-900">
                        {booking.facilityName}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 text-sm text-gray-500 sm:flex-row sm:gap-6">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {formatDate(booking.date)}
                      </p>

                      <p className="flex items-center gap-2">
                        <Clock size={16} />
                        {booking.time}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={16} />
                        BINUS University
                      </p>
                    </div>

                    <p className="mt-3 text-xs text-gray-400">
                      Booking ID: {booking.id}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {(booking.status === "Pending" ||
                      booking.status === "Approved") && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <XCircle size={16} />
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
