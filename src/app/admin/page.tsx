import type { Metadata } from "next";
import AdminFrame from "@/components/admin/AdminFrame";
import AdminNotesPanel from "@/components/admin/AdminNotesPanel";
import { getNotes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Admin Papan Ide | Lab Informatika SMP St. Hilarius Parittiga",
  robots: { index: false, follow: false },
};

export default function AdminNotesPage() {
  return (
    <AdminFrame
      active="papan"
      path="/admin"
      title="Moderasi Papan Ide"
      description="Hapus catatan yang kurang pantas agar papan tetap nyaman dan positif untuk semua siswa."
    >
      <NotesModeration />
    </AdminFrame>
  );
}

async function NotesModeration() {
  const notes = await getNotes();
  return <AdminNotesPanel notes={notes} />;
}
