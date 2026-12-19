
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Users,
  Clock,
  Building2,
  CheckCircle2,
  Wrench,
  Search,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";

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

type User = {
  name: string;
  email: string;
  role: "student" | "admin";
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

export default function AdminFacilitiesPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState<User | null>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [search, setSearch] = useState("");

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

    const storedFacilities = localStorage.getItem("binusFacilities");

    if (storedFacilities) {
      setFacilities(JSON.parse(storedFacilities));
    } else {
      setFacilities(initialFacilities);
      localStorage.setItem(
        "binusFacilities",
        JSON.stringify(initialFacilities)
      );
    }
  }, [router]);

  const saveFacilities = (updatedFacilities: Facility[]) => {
    setFacilities(updatedFacilities);
    localStorage.setItem(
      "binusFacilities",
      JSON.stringify(updatedFacilities)
    );
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this facility?"
    );

    if (!confirmed) return;

    saveFacilities(
      facilities.filter((facility) => facility.id !== id)
    );
  };

  const toggleStatus = (id: string) => {
    const updatedFacilities: Facility[] = facilities.map((facility) =>
      facility.id === id
        ? {
            ...facility,
            status:
              facility.status === "Available"
                ? "Maintenance"
                : "Available",
          }
        : facility
    );

    saveFacilities(updatedFacilities);
  };

  const filteredFacilities = facilities.filter(
    (facility) =>
      facility.name.toLowerCase().includes(search.toLowerCase()) ||
      facility.category.toLowerCase().includes(search.toLowerCase())
  );

  const availableCount = facilities.filter(
    (facility) => facility.status === "Available"
  ).length;

  const maintenanceCount = facilities.filter(
    (facility) => facility.status === "Maintenance"
  ).length;

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Loading facilities...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <Navbar
        variant="admin"
        active="facilities"
        userName={admin.name}
        userEmail={admin.email}
      />

      <main className="min-w-0 flex-1 p-6 md:p-10">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Administration</p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Manage Facilities
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Add, edit, and manage sports facilities.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin/facilities/add")}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <Plus size={18} />
            Add Facility
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Facilities"
            value={facilities.length}
            icon={<Building2 size={21} />}
            iconStyle="bg-blue-50 text-blue-700"
          />

          <StatCard
            title="Available"
            value={availableCount}
            icon={<CheckCircle2 size={21} />}
            iconStyle="bg-green-50 text-green-700"
          />

          <StatCard
            title="Maintenance"
            value={maintenanceCount}
            icon={<Wrench size={21} />}
            iconStyle="bg-yellow-50 text-yellow-700"
          />
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="flex max-w-md items-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="text"
              placeholder="Search facilities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Facility Cards */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredFacilities.map((facility) => (
            <div
              key={facility.id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative h-48 bg-gray-100">
                {facility.image ? (
                  <img
                    src={facility.image}
                    alt={facility.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">
                    No Image
                  </div>
                )}

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                    facility.status === "Available"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {facility.status}
                </span>
              </div>

              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  {facility.category}
                </p>

                <h3 className="mt-2 text-xl font-bold text-gray-900">
                  {facility.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm text-gray-500">
                  {facility.description}
                </p>

                <div className="mt-4 space-y-3 text-sm text-gray-500">
                  <p className="flex items-center gap-2">
                    <MapPin size={16} className="shrink-0 text-gray-400" />
                    {facility.location}
                  </p>

                  <p className="flex items-center gap-2">
                    <Users size={16} className="shrink-0 text-gray-400" />
                    Capacity: {facility.capacity} people
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={16} className="shrink-0 text-gray-400" />
                    {facility.operatingHours}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
                  <button
                    onClick={() =>
                      router.push(`/admin/facilities/edit/${facility.id}`)
                    }
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-blue-700 transition hover:border-blue-200 hover:bg-blue-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(facility.id)}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>

                  <button
                    onClick={() => toggleStatus(facility.id)}
                    className={`col-span-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      facility.status === "Available"
                        ? "bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                        : "bg-green-50 text-green-700 hover:bg-green-100"
                    }`}
                  >
                    {facility.status === "Available"
                      ? "Set Maintenance"
                      : "Set Available"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredFacilities.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white py-12 text-center text-gray-500">
            No facilities found.
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconStyle,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconStyle: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className={`rounded-lg p-3 ${iconStyle}`}>
          {icon}
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-gray-900">
        {value}
      </h3>
    </div>
  );
}
