import type { Metadata } from "next";
import Footer from "@/components/Footer";
import MateriCatalog from "@/components/MateriCatalog";
import Navbar from "@/components/Navbar";
import { getPublishedCourses } from "@/lib/courses";
export const metadata: Metadata = {
  title: "Katalog Materi | Lab Informatika SMP St. Hilarius Parittiga",
  description:
    "Daftar materi pembelajaran mandiri Informatika Kelas 7, 8, dan 9 Lab Informatika SMP Santo Hilarius Parittiga.",
};

export default async function MateriCatalogPage() {
  const courses = await getPublishedCourses();
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      <Navbar />

      <header className="flex">
      <main className="flex flex-1 flex-col flex-wrap">
        <MateriCatalog courses={courses} />
      </main>
      </header>
      <Footer />
    </div>
  );
}
