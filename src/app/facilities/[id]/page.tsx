
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Users,
  Building2,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

type UserData = {
  name: string;
  email: string;
  role: string;
};

type Facility = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  capacity: number;
  operatingHours: string;
  image: string;
  status: "Available" | "Maintenance";
};

type Booking = {
  id: string;
  studentName: string;
  studentEmail: string;
  facilityId: string;
  facilityName: string;
  date: string;
  time: string;
  status: string;
  createdAt: string;
};

const initialFacilities: Facility[] = [
  {
    id: "basketball",
    name: "Basketball Court",
    category: "Basketball",
    description: "Outdoor basketball court for BINUS students.",
    location: "BINUS Sports Center",
    capacity: 10,
    operatingHours: "08:00 - 17:00",
    image: "/basketball.jpg",
    status: "Available",
  },
  {
    id: "badminton",
    name: "Badminton Court",
    category: "Badminton",
    description: "Indoor badminton court for recreational activities.",
    location: "BINUS Sports Center",
    capacity: 4,
    operatingHours: "08:00 - 17:00",
    image: "/badminton.jpg",
    status: "Available",
  },
  {
    id: "futsal",
    name: "Futsal Court",
    category: "Futsal",
    description: "Futsal court suitable for team matches.",
    location: "BINUS Sports Center",
    capacity: 10,
    operatingHours: "08:00 - 17:00",
    image: "/futsal.jpg",
    status: "Available",
  },
  {
    id: "volleyball",
    name: "Volleyball Court",
    category: "Volleyball",
    description: "Volleyball court for student sports activities.",
    location: "BINUS Sports Center",
    capacity: 12,
    operatingHours: "08:00 - 17:00",
    image: "/volleyball.jpg",
    status: "Available",
  },
];

const timeSlots = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
];

function getToday(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isTimePast(
  date: string,
  time: string,
  currentDate = new Date()
) {
  if (date !== getToday(currentDate)) {
    return false;
  }

  const startTime = time.split(" - ")[0];
  const [hour, minute] = startTime.split(":").map(Number);

  const slotStartMinutes = hour * 60 + minute;
  const currentMinutes =
    currentDate.getHours() * 60 + currentDate.getMinutes();

  return currentMinutes >= slotStartMinutes;
}

function FacilityDetailContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [user, setUser] = useState<UserData | null>(null);

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [facilitiesLoaded, setFacilitiesLoaded] = useState(false);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [message, setMessage] = useState("");

  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const facility = facilities.find((item) => item.id === params.id);

  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();

  const firstDayOffset =
    (new Date(calendarYear, calendarMonthIndex, 1).getDay() + 6) % 7;

  const daysInMonth = new Date(
    calendarYear,
    calendarMonthIndex + 1,
    0
  ).getDate();

  const calendarCells: (number | null)[] = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const currentMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  const canGoPrevious =
    calendarMonth.getTime() > currentMonth.getTime();

  const getDateKey = (day: number) => {
    const month = String(calendarMonthIndex + 1).padStart(2, "0");
    const date = String(day).padStart(2, "0");

    return `${calendarYear}-${month}-${date}`;
  };

  // Load User, Facilities, and Bookings
  useEffect(() => {
    const savedUser = localStorage.getItem("binusUser");

    if (!savedUser) {
      router.replace("/login");
      return;
    }

    const parsedUser: UserData = JSON.parse(savedUser);

    if (parsedUser.role !== "student") {
      router.replace("/admin/dashboard");
      return;
    }

    setUser(parsedUser);

    const loadFacilities = () => {
      const savedFacilities = localStorage.getItem("binusFacilities");

      if (savedFacilities) {
        try {
          setFacilities(JSON.parse(savedFacilities));
        } catch {
          setFacilities(initialFacilities);
        }
      } else {
        setFacilities(initialFacilities);

        localStorage.setItem(
          "binusFacilities",
          JSON.stringify(initialFacilities)
        );
      }

      setFacilitiesLoaded(true);
    };

    const loadBookings = () => {
      const savedBookings = localStorage.getItem("binusBookings");

      if (savedBookings) {
        try {
          setBookings(JSON.parse(savedBookings));
        } catch {
          setBookings([]);
        }
      } else {
        setBookings([]);
      }
    };

    loadFacilities();
    loadBookings();

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "binusFacilities") {
        loadFacilities();
      }

      if (event.key === "binusBookings") {
        loadBookings();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [router]);

  // Check Booked Time
  const isTimeBooked = (time: string) => {
    return bookings.some(
      (booking) =>
        booking.facilityId === params.id &&
        booking.date === selectedDate &&
        booking.time === time &&
        !["Cancelled", "Rejected"].includes(booking.status)
    );
  };

  // Check Whether Date Has Any Booking
  const isDateBooked = (day: number) => {
    const dateKey = getDateKey(day);

    return bookings.some(
      (booking) =>
        booking.facilityId === params.id &&
        booking.date === dateKey &&
        !["Cancelled", "Rejected"].includes(booking.status)
    );
  };

  // Handle Booking
  const handleBooking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (!user || !facility || !selectedDate || !selectedTime) {
      return;
    }

    if (isTimePast(selectedDate, selectedTime, new Date())) {
      setCurrentTime(new Date());
      setMessage(
        "This time slot has already started or passed. Please select another time."
      );
      setSelectedTime("");
      return;
    }

    // Check Latest Facility Data
    const savedFacilities = localStorage.getItem("binusFacilities");

    let currentFacilities = facilities;

    if (savedFacilities) {
      try {
        currentFacilities = JSON.parse(savedFacilities);
      } catch {
        setMessage("Unable to verify facility availability.");
        return;
      }
    }

    const currentFacility = currentFacilities.find(
      (item: Facility) => item.id === params.id
    );

    if (!currentFacility) {
      setMessage("This facility is no longer available.");
      setFacilities(currentFacilities);
      return;
    }

    if (currentFacility.status !== "Available") {
      setMessage("This facility is currently under maintenance.");
      setFacilities(currentFacilities);
      return;
    }

    // Check Latest Booking Data
    const savedBookings = localStorage.getItem("binusBookings");

    let currentBookings = bookings;

    if (savedBookings) {
      try {
        currentBookings = JSON.parse(savedBookings);
      } catch {
        setMessage("Unable to verify booking availability.");
        return;
      }
    }

    const alreadyBooked = currentBookings.some(
      (booking: Booking) =>
        booking.facilityId === params.id &&
        booking.date === selectedDate &&
        booking.time === selectedTime &&
        !["Cancelled", "Rejected"].includes(booking.status)
    );

    if (alreadyBooked) {
      setBookings(currentBookings);
      setMessage("This time slot has already been booked.");
      return;
    }

    // Create New Booking
    const newBooking: Booking = {
      id: `BK-${Date.now()}`,
      studentName: user.name,
      studentEmail: user.email,
      facilityId: currentFacility.id,
      facilityName: currentFacility.name,
      date: selectedDate,
      time: selectedTime,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const updatedBookings = [...currentBookings, newBooking];

    localStorage.setItem(
      "binusBookings",
      JSON.stringify(updatedBookings)
    );

    setBookings(updatedBookings);
    setSelectedTime("");
    setMessage(
      "Booking submitted successfully! Waiting for admin approval."
    );
  };

  const selectedTimePassed =
    selectedDate && selectedTime
      ? isTimePast(selectedDate, selectedTime, currentTime)
      : false;

  // Loading
  if (!user || !facilitiesLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Loading facility...</p>
      </div>
    );
  }

  // Facility Not Found
  if (!facility) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
            <Building2 size={28} className="text-gray-400" />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-gray-900">
            Facility Not Found
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            This facility may have been removed by the administrator.
          </p>

          <Link
            href="/facilities"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <ArrowLeft size={16} />
            Back to Facilities
          </Link>
        </div>
      </main>
    );
  }

  const isAvailable = facility.status === "Available";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar variant="student" active="facilities" />

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
        {/* Breadcrumb */}
        <div className="mb-7">
          <Link
            href="/facilities"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Facilities
          </Link>
        </div>

        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600">
            BINUS SPORT / FACILITIES
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            {facility.name}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View facility information and reserve your preferred time slot.
          </p>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_1.05fr]">
          {/* Facility Information */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="relative">
              <img
                src={facility.image}
                alt={facility.name}
                className="h-64 w-full object-cover md:h-80"
              />

              <div className="absolute left-5 top-5">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
                    isAvailable
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {facility.status}
                </span>
              </div>
            </div>

            <div className="p-5 md:p-7">
              <div>
                <p className="text-sm font-semibold text-blue-600">
                  {facility.category}
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  {facility.name}
                </h2>

                <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={17} className="shrink-0 text-gray-400" />
                  {facility.location}
                </p>

                <p className="mt-5 text-sm leading-7 text-gray-600">
                  {facility.description}
                </p>
              </div>

              <div className="mt-7 border-t border-gray-100 pt-6">
                <h3 className="font-semibold text-gray-900">
                  Facility Information
                </h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Users size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Capacity
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {facility.capacity} People
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Clock size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Operating Hours
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {facility.operatingHours}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4 sm:col-span-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Booking Duration
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        1 Hour per Session
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {!isAvailable && (
                <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <p className="text-sm font-semibold text-orange-800">
                    Facility Under Maintenance
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-orange-700">
                    This facility is temporarily unavailable for booking.
                    Please choose another facility.
                  </p>

                  <Link
                    href="/facilities"
                    className="mt-4 inline-flex items-center rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                  >
                    Browse Other Facilities
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Booking Form */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-7 border-b border-gray-100 pb-5">
              <p className="text-sm font-semibold text-blue-600">
                RESERVATION
              </p>

              <h2 className="mt-1 text-xl font-bold text-gray-900 md:text-2xl">
                Book This Facility
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Select your preferred date and available time slot.
              </p>
            </div>

            {!isAvailable ? (
              <div className="rounded-xl bg-gray-50 p-6 text-center">
                <p className="text-sm text-gray-500">
                  Booking is currently unavailable for this facility.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-7">
                {/* Calendar */}
                <div>
                  <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <CalendarDays size={18} className="text-blue-600" />
                    Select Booking Date
                  </label>

                  <div className="rounded-xl border border-gray-200 p-4">
                    {/* Calendar Header */}
                    <div className="mb-5 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900">
                        {calendarMonth.toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </h3>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!canGoPrevious}
                          onClick={() =>
                            setCalendarMonth(
                              new Date(
                                calendarYear,
                                calendarMonthIndex - 1,
                                1
                              )
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ChevronLeft size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setCalendarMonth(
                              new Date(
                                calendarYear,
                                calendarMonthIndex + 1,
                                1
                              )
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </div>

                    {/* Week Days */}
                    <div className="mb-2 grid grid-cols-7 text-center">
                      {[
                        "Mon",
                        "Tue",
                        "Wed",
                        "Thu",
                        "Fri",
                        "Sat",
                        "Sun",
                      ].map((day) => (
                        <div
                          key={day}
                          className="py-2 text-xs font-semibold text-gray-400"
                        >
                          {day}
                        </div>
                      ))}
                    </div>

                    {/* Calendar Dates */}
                    <div className="grid grid-cols-7 gap-1">
                      {calendarCells.map((day, index) => {
                        if (day === null) {
                          return <div key={`empty-${index}`} />;
                        }

                        const dateKey = getDateKey(day);
                        const isPast = dateKey < getToday(currentTime);
                        const isSelected = selectedDate === dateKey;
                        const hasBookings = isDateBooked(day);

                        return (
                          <button
                            key={dateKey}
                            type="button"
                            disabled={isPast}
                            onClick={() => {
                              setSelectedDate(dateKey);
                              setSelectedTime("");
                              setMessage("");
                            }}
                            className={`relative flex h-10 items-center justify-center rounded-lg text-sm font-medium transition md:h-11 ${
                              isPast
                                ? "cursor-not-allowed text-gray-300"
                                : isSelected
                                ? "bg-blue-700 text-white shadow-sm"
                                : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            }`}
                          >
                            {day}

                            {hasBookings && !isPast && (
                              <span
                                className={`absolute bottom-1 h-1 w-1 rounded-full ${
                                  isSelected
                                    ? "bg-white"
                                    : "bg-orange-500"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Calendar Legend */}
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-blue-700" />
                        Selected Date
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                        Has Bookings
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-gray-300" />
                        Past Date
                      </div>
                    </div>
                  </div>

                  {/* Selected Date */}
                  <div className="mt-3 rounded-lg bg-blue-50 p-3.5 text-sm text-blue-700">
                    {selectedDate ? (
                      <span>
                        Selected date:{" "}
                        <strong>
                          {new Date(
                            selectedDate + "T00:00:00"
                          ).toLocaleDateString("en-US", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </strong>
                      </span>
                    ) : (
                      "Please select your preferred booking date."
                    )}
                  </div>
                </div>

                {/* Time Selection */}
                <div>
                  <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Clock size={18} className="text-blue-600" />
                    Select Available Time
                  </label>

                  {!selectedDate ? (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-center">
                      <CalendarDays
                        size={22}
                        className="mx-auto text-gray-400"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Please select a booking date first.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {timeSlots.map((time) => {
                        const booked = isTimeBooked(time);
                        const timePassed = isTimePast(
                          selectedDate,
                          time,
                          currentTime
                        );

                        const unavailable = booked || timePassed;

                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={unavailable}
                            onClick={() => {
                              setSelectedTime(time);
                              setMessage("");
                            }}
                            className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                              unavailable
                                ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                                : selectedTime === time
                                ? "border-blue-700 bg-blue-50 text-blue-700 ring-1 ring-blue-700"
                                : "border-gray-200 bg-white text-gray-700 hover:border-blue-500 hover:bg-blue-50"
                            }`}
                          >
                            {time}

                            {unavailable && (
                              <span className="mt-1 block text-xs font-normal">
                                {booked ? "Booked" : "Time Passed"}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Booking Message */}
                {message && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-relaxed text-blue-700">
                    {message}
                  </div>
                )}

                {/* Booking Summary */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                  <h3 className="text-sm font-bold text-gray-900">
                    Booking Summary
                  </h3>

                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">Facility</span>
                      <span className="text-right font-semibold text-gray-900">
                        {facility.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">Date</span>
                      <span className="text-right font-medium text-gray-900">
                        {selectedDate || "-"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">Time</span>
                      <span className="text-right font-medium text-gray-900">
                        {selectedTime || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={
                    !selectedDate ||
                    !selectedTime ||
                    selectedTimePassed
                  }
                  className="w-full rounded-xl bg-blue-700 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  Confirm Booking
                </button>

                <p className="text-center text-xs leading-relaxed text-gray-400">
                  Your booking will be submitted for administrator approval.
                </p>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function FacilityDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <p className="text-sm text-gray-500">
            Loading facility...
          </p>
        </div>
      }
    >
      <FacilityDetailContent />
    </Suspense>
  );
}
