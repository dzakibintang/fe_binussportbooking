
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const facilities = [
  {
    name: "Basketball",
    image: "/basketball.jpg",
    location: "Basketball Court",
  },
  {
    name: "Badminton",
    image: "/badminton.jpg",
    location: "Badminton Court",
  },
  {
    name: "Futsal",
    image: "/futsal.jpg",
    location: "Futsal Court",
  },
  {
    name: "Volleyball",
    image: "/volleyball.jpg",
    location: "Volleyball Court",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* Navbar */}
      <Navbar variant="public" active="home" />

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-8 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-5xl font-bold leading-tight">
            Book Your
            <br />
            Sports Facility
            <br />
            <span className="text-blue-600">
              at BINUS University
            </span>
          </h2>

          <p className="mt-5 max-w-md text-gray-500">
            Easily reserve your favorite sports facilities.
            Choose your facility, date, and available time slot.
          </p>

          <Link
            href="/facilities"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Get Started <ArrowRight size={18} />
          </Link>
        </div>

        <div className="h-80 overflow-hidden rounded-2xl bg-gray-100">
          <img
            src="https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1000"
            alt="Basketball court"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Facilities */}
      <section className="mx-auto max-w-7xl px-8 pb-20">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold">
            Available Facilities
          </h2>

          <p className="mt-2 text-gray-500">
            Find and book your favorite sports facilities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {facilities.map((facility) => (
            <div
              key={facility.name}
              className="overflow-hidden rounded-xl border bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              <img
                src={facility.image}
                alt={facility.name}
                className="h-44 w-full bg-gray-100 object-cover"
              />

              <div className="p-4">
                <h3 className="text-lg font-semibold">
                  {facility.name}
                </h3>

                <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={15} />
                  {facility.location}
                </p>

                <Link
                  href="/facilities"
                  className="mt-4 flex items-center justify-between text-sm font-semibold text-blue-600"
                >
                  View Details <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </main>
  );
}
