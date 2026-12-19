
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Upload, X } from "lucide-react";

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

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxSize = 1200;
        let width = image.width;
        let height = image.height;

        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Unable to process image."));
          return;
        }

        context.drawImage(image, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };

      image.onerror = () => reject(new Error("Invalid image."));
      image.src = reader.result as string;
    };

    reader.onerror = () => reject(new Error("Failed to read image."));
    reader.readAsDataURL(file);
  });
}

// Komponen utama halaman edit
function EditFacilityContent() {
  const router = useRouter();
  const params = useParams();
  const facilityId = params.id as string;

  const [admin, setAdmin] = useState<User | null>(null);
  const [formData, setFormData] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingImage, setProcessingImage] = useState(false);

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
      const facilities: Facility[] = JSON.parse(storedFacilities);

      const selectedFacility = facilities.find(
        (facility) => facility.id === facilityId
      );

      if (selectedFacility) {
        setFormData(selectedFacility);
      } else {
        alert("Facility not found.");
        router.push("/admin/facilities");
      }
    } else {
      alert("Facility not found.");
      router.push("/admin/facilities");
    }

    setLoading(false);
  }, [router, facilityId]);

  // Upload dan kompresi gambar
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    try {
      setProcessingImage(true);

      const compressedImage = await compressImage(file);

      setFormData((previous) =>
        previous
          ? {
              ...previous,
              image: compressedImage,
            }
          : previous
      );
    } catch {
      alert("Failed to process image. Please try another image.");
    } finally {
      setProcessingImage(false);
      e.target.value = "";
    }
  };

  // Simpan perubahan fasilitas
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (processingImage) {
      alert("Please wait until image processing is complete.");
      return;
    }

    if (!formData) return;

    if (!formData.name.trim() || !formData.category.trim()) {
      alert("Please complete the facility name and category.");
      return;
    }

    const storedFacilities = localStorage.getItem("binusFacilities");

    const facilities: Facility[] = storedFacilities
      ? JSON.parse(storedFacilities)
      : [];

    const updatedFacilities = facilities.map((facility) =>
      facility.id === facilityId ? formData : facility
    );

    try {
      localStorage.setItem(
        "binusFacilities",
        JSON.stringify(updatedFacilities)
      );

      alert("Facility updated successfully!");
      router.push("/admin/facilities");
    } catch {
      alert(
        "Unable to save changes. LocalStorage may be full. Please use a smaller image."
      );
    }
  };

  if (!admin || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Loading facility...</p>
      </div>
    );
  }

  if (!formData) {
    return null;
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
        <div className="mb-8">
          <button
            type="button"
            onClick={() => router.push("/admin/facilities")}
            className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Facilities
          </button>

          <p className="text-sm text-gray-500">Administration</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Edit Facility
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Update the information of this sports facility.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex justify-center">
          <div className="w-full max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-7 border-b border-gray-100 pb-5">
              <h3 className="text-lg font-bold text-gray-900">
                Facility Information
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Modify the facility details below.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Facility Name
                </label>

                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Example: Basketball Court"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category
                </label>

                <select
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select Category</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Badminton">Badminton</option>
                  <option value="Futsal">Futsal</option>
                  <option value="Volleyball">Volleyball</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  rows={4}
                  placeholder="Describe this facility..."
                  className="w-full resize-none rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Location
                  </label>

                  <input
                    required
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        location: e.target.value,
                      })
                    }
                    placeholder="BINUS Sports Center"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Capacity (People)
                  </label>

                  <input
                    required
                    type="number"
                    min={1}
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        capacity: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Operating Hours
                </label>

                <input
                  required
                  value={formData.operatingHours}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      operatingHours: e.target.value,
                    })
                  }
                  placeholder="08:00 - 17:00"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Facility Image
                </label>

                {formData.image && (
                  <div className="relative mb-4 overflow-hidden rounded-xl border border-gray-200">
                    <img
                      src={formData.image}
                      alt={formData.name}
                      className="h-56 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, image: "" })
                      }
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-600 shadow transition hover:bg-red-50"
                      aria-label="Remove image"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50">
                  <Upload size={28} className="mb-3 text-blue-600" />

                  <span className="text-sm font-semibold text-gray-700">
                    {formData.image
                      ? "Click to replace image"
                      : "Click to upload image"}
                  </span>

                  <span className="mt-1 text-xs text-gray-400">
                    JPG, PNG, or WebP. Maximum 5 MB.
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                {processingImage && (
                  <p className="mt-3 text-sm text-blue-600">
                    Processing image...
                  </p>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  The image will be resized and stored in this browser's LocalStorage.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Facility Status
                </label>

                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as Facility["status"],
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-6">
              <button
                type="button"
                onClick={() => router.push("/admin/facilities")}
                className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={processingImage}
                className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

// Suspense wrapper untuk useParams()
export default function EditFacilityPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <p className="text-sm text-gray-500">Loading facility...</p>
        </div>
      }
    >
      <EditFacilityContent />
    </Suspense>
  );
}
