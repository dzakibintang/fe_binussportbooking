
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MapPin,
  CalendarDays,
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

const initialFacilities: Facility[] = [
  {
    id: "basketball",
    name: "Basketball Court",
    category: "Basketball",
    description: "A court for basketball activities and games.",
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
    description: "A facility for badminton practice and matches.",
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
    description: "A court for futsal games and activities.",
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
    description: "A facility for volleyball practice and matches.",
    location: "BINUS Sports Center",
    capacity: 12,
    operatingHours: "08:00 - 17:00",
    image: "/volleyball.jpg",
    status: "Available",
  },
];

export default function FacilitiesPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserData | null>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem("binusUser");

    if (!savedUser) {
      router.replace("/login");
      return;
    }

    try {
      const parsedUser: UserData = JSON.parse(savedUser);

      if (parsedUser.role !== "student") {
        router.replace("/admin/dashboard");
        return;
      }

      setUser(parsedUser);

      const savedFacilities = localStorage.getItem("binusFacilities");

      if (savedFacilities) {
        try {
          setFacilities(JSON.parse(savedFacilities));
        } catch {
          setFacilities(initialFacilities);
          localStorage.setItem(
            "binusFacilities",
            JSON.stringify(initialFacilities)
          );
        }
      } else {
        setFacilities(initialFacilities);
        localStorage.setItem(
          "binusFacilities",
          JSON.stringify(initialFacilities)
        );
      }
    } catch {
      localStorage.removeItem("binusUser");
      router.replace("/login");
      return;
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "binusFacilities") {
        try {
          setFacilities(
            event.newValue
              ? JSON.parse(event.newValue)
              : initialFacilities
          );
        } catch {
          setFacilities(initialFacilities);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Loading facilities...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar variant="student" active="facilities" />

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Explore Facilities
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Find and book your preferred sports facility at BINUS Sports Center.
          </p>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Available Facilities
          </h2>

          <span className="text-sm text-gray-500">
            {facilities.length} facilities
          </span>
        </div>

        {facilities.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
            <p className="font-medium text-gray-700">
              No facilities available
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Please check again later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {facilities.map((facility) => (
              <div
                key={facility.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-48 bg-gray-100">
                  <img
                    src={facility.image}
                    alt={facility.name}
                    className="h-full w-full object-cover"
                  />

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${
                      facility.status === "Available"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {facility.status}
                  </span>
                </div>

                <div className="p-5">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-600">
                    {facility.category}
                  </p>

                  <h3 className="text-lg font-semibold text-gray-900">
                    {facility.name}
                  </h3>

                  <p className="mt-2 min-h-[40px] text-sm leading-5 text-gray-500">
                    {facility.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="shrink-0" />
                      <span>{facility.location}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <CalendarDays size={16} className="shrink-0" />
                      <span>Capacity: {facility.capacity} people</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-4 text-center">◷</span>
                      <span>{facility.operatingHours}</span>
                    </div>
                  </div>

                  {facility.status === "Available" ? (
                    <Link
                      href={`/facilities/${facility.id}`}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="mt-5 w-full cursor-not-allowed rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-400"
                    >
                      Currently Unavailable
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 p-5 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <CalendarDays size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              Ready to book a facility?
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Select a facility to view its details and available booking options.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
