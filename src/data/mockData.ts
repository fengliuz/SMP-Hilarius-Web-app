export type GradeLevel = "Kelas 7" | "Kelas 8" | "Kelas 9";

export interface PracticeFile {
  id: string;
  title: string;
  fileName: string;
  fileType: "PDF" | "PY" | "SB3" | "HTML" | "XLSX" | "ZIP" | "TXT";
  fileSize: string;
  url: string;
  description: string;
}

export interface ChapterCallout {
  type: "info" | "tip" | "warning";
  title: string;
  content: string;
}

export interface Chapter {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  summary: string;
  content: string;
  callout?: ChapterCallout;
  codeTitle?: string;
  codeLanguage?: string;
  codeSnippet?: string;
  codeCaption?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  grade: GradeLevel;
  category: string;
  summary: string;
  duration: string;
  estimatedMinutes: number;
  fileUrl?: string;
  isPopular: boolean;
  softwareUsed: string[];
  learningObjectives: string[];
  chapters: Chapter[];
  practiceFiles: PracticeFile[];
  quizQuestions: QuizQuestion[];
}

export interface Schedule {
  id: string;
  day: "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu";
  timeSlot: string;
  targetClass: string;
  topic: string;
  teacher: string;
  sessionType: "Reguler" | "Praktikum Mandiri" | "Ekstrakurikuler";
}

export interface LabRule {
  id: string;
  number: number;
  title: string;
  description: string;
  category: "Keselamatan" | "Kebersihan" | "Perangkat" | "Etika";
}

export interface LabSoftware {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: string;
}

export interface LabInfo {
  schoolName: string;
  foundationName: string;
  labName: string;
  location: string;
  address: string;
  statusLabel: string;
  isOpen: boolean;
  networkNote: string;
  operatingHours: string;
  pcCount: number;
  teacherPcCount: number;
  pcSpecs: {
    label: string;
    value: string;
  }[];
  maintainers: string[];
}

export interface PhilosophyPillar {
  id: string;
  title: string;
  latinTag: string;
  description: string;
}

export interface SchoolPhilosophy {
  motto: string;
  mottoMeaning: string;
  foundationName: string;
  headline: string;
  summary: string;
  pillars: PhilosophyPillar[];
}

export const labInfo: LabInfo = {
  schoolName: "SMP Santo Hilarius Parittiga",
  foundationName: "Yayasan Tunas Karya Keuskupan Pangkalpinang",
  labName: "Lab Informatika",
  location: "Gedung Utama Lantai 2, Ruang Lab Komputer",
  address:
    "Jl. Raya Parittiga, Kec. Parittiga, Kab. Bangka Barat, Kep. Bangka Belitung",
  statusLabel: "Lab Terbuka untuk Praktikum",
  isOpen: true,
  networkNote:
    "Tersedia di Jaringan Lokal (Intranet LAN Lab) — Akses Tanpa Login",
  operatingHours: "Senin – Kamis: 07.00 – 14.30 WIB | Jumat: 08.00 – 11.15 WIB",
  pcCount: 32,
  teacherPcCount: 1,
  pcSpecs: [
    { label: "Unit Komputer Siswa", value: "32 PC Praktikum + 1 PC Guru" },
    { label: "Prosesor & Memori", value: "Intel Core i5 · RAM 8 GB DDR4" },
    { label: "Penyimpanan & Layar", value: 'SSD 256 GB · Monitor 22" Full HD' },
    { label: "Konektivitas Lokal", value: "LAN Gigabit & Server Intranet Lab" },
  ],
  maintainers: [
    "Tim Pengelola Lab Informatika SMP St. Hilarius Parittiga",
    "Guru Mata Pelajaran Informatika",
  ],
};

export const schoolPhilosophy: SchoolPhilosophy = {
  motto: "Amare et Servire",
  mottoMeaning: "Mengasihi dan Melayani",
  foundationName: "Yayasan Tunas Karya Keuskupan Pangkalpinang",
  headline: "Membentuk Pelajar Cerdas Digital yang Berkarakter & Peduli",
  summary:
    "Di bawah naungan Yayasan Tunas Karya Keuskupan Pangkalpinang, SMP Santo Hilarius Parittiga menghidupi semangat Amare et Servire. Pembelajaran di Lab Informatika tidak hanya melatih keterampilan logika dan pemrograman, tetapi juga menanamkan tanggung jawab, kejujuran, serta kepedulian dalam menggunakan teknologi untuk melayani sesama.",
  pillars: [
    {
      id: "pil-amare",
      title: "Mengasihi & Berintegritas",
      latinTag: "Amare",
      description:
        "Menjaga etika digital, menghargai karya teman, merawat fasilitas bersama, serta jujur saat belajar dan berkarya.",
    },
    {
      id: "pil-servire",
      title: "Melayani & Bermanfaat",
      latinTag: "Servire",
      description:
        "Menggunakan pengetahuan teknologi dan informatika untuk membantu sesama, berbagi ilmu, dan memberi dampak positif di sekolah.",
    },
    {
      id: "pil-karya",
      title: "Tunas Karya yang Kreatif",
      latinTag: "Inovasi",
      description:
        "Berani mencoba, berpikir kritis, dan tekun menyelesaikan masalah melalui algoritma, pengolahan data, serta karya digital.",
    },
  ],
};

export const labSoftwareList: LabSoftware[] = [
  {
    id: "sw-scratch",
    name: "Scratch Desktop",
    category: "Pemrograman Visual",
    description:
      "Membuat animasi, cerita interaktif, dan gim logika berbasis blok kode untuk Kelas 7.",
    badge: "Kelas 7",
  },
  {
    id: "sw-python",
    name: "Python 3 & IDLE",
    category: "Pemrograman Teks",
    description:
      "Mempelajari dasar algoritma, variabel, percabangan, dan perulangan dengan sintaks rapi.",
    badge: "Kelas 8",
  },
  {
    id: "sw-vscode",
    name: "Visual Studio Code",
    category: "Editor Kode",
    description:
      "Editor kode modern untuk menulis skrip Python, HTML5, dan CSS3 secara offline di lab.",
    badge: "Kelas 8–9",
  },
  {
    id: "sw-office",
    name: "LibreOffice / MS Office",
    category: "Produktivitas & Data",
    description:
      "Mengolah dokumen, presentasi, serta rumus dan grafik spreadsheet untuk analisis data.",
    badge: "Semua Kelas",
  },
  {
    id: "sw-browser",
    name: "Peramban Web Lokal",
    category: "Pengujian Web",
    description:
      "Menjalankan portal e-learning intranet dan menguji proyek halaman web siswa.",
    badge: "Semua Kelas",
  },
];

export const courses: Course[] = [
  {
    id: "course-1",
    slug: "pengenalan-sistem-komputer-dan-manajemen-file",
    title: "Pengenalan Sistem Komputer & Manajemen File",
    grade: "Kelas 7",
    category: "Sistem Komputer",
    summary:
      "Mengenal perangkat keras, sistem operasi, serta cara menata folder dan berkas praktikum dengan rapi dan aman.",
    duration: "35 menit baca & praktik",
    estimatedMinutes: 35,
    fileUrl: "/uploads/LKS_Kelas7_Sistem_Komputer.txt",
    isPopular: false,
    softwareUsed: [
      "Windows / Linux Desktop",
      "File Explorer",
      "Terminal Dasar",
    ],
    learningObjectives: [
      "Membedakan komponen perangkat keras input, proses, output, dan penyimpanan.",
      "Memahami peran sistem operasi dalam menjembatani pengguna dan perangkat keras.",
      "Mampu menyusun struktur folder praktikum yang teratur di PC lab.",
    ],
    chapters: [
      {
        id: "ch-1-1",
        order: 1,
        title: "Mengenal Komponen Komputer di Lab",
        durationMinutes: 10,
        summary:
          "Mengidentifikasi fungsi perangkat input, proses, output, dan penyimpanan pada PC praktikum.",
        content: `Setiap unit komputer di Lab Informatika SMP St. Hilarius Parittiga terdiri atas empat kelompok perangkat keras utama: perangkat masukan (input), perangkat pemroses (process), perangkat keluaran (output), dan perangkat penyimpanan (storage).

Keyboard dan mouse berfungsi sebagai perangkat input yang meneruskan perintah kita. Di dalam casing komputer, CPU (Central Processing Unit) bersama RAM bertugas mengolah instruksi dengan cepat, sementara SSD menyimpan sistem operasi dan file praktikum secara permanen.

Monitor menampilkan hasil pengolahan secara visual agar kita dapat membaca materi, menulis kode, atau memeriksa hasil desain sebelum disimpan.`,
        callout: {
          type: "tip",
          title: "Kebiasaan Baik Sebelum Mulai Praktikum",
          content:
            "Periksa apakah keyboard, mouse, dan kabel monitor sudah terpasang dengan baik sebelum menekan tombol daya pada CPU.",
        },
      },
      {
        id: "ch-1-2",
        order: 2,
        title: "Struktur Folder dan Penamaan Berkas yang Rapi",
        durationMinutes: 12,
        summary:
          "Menghindari file tertukar di komputer bersama dengan aturan penamaan folder per kelas.",
        content: `Karena satu PC di lab digunakan bergantian oleh beberapa kelas, menyimpan file secara acak di Desktop dapat membuat berkas mudah tertimpa atau hilang.

Biasakan menyimpan seluruh hasil kerja di direktori kerja siswa dengan format penamaan yang jelas, tanpa spasi berlebihan dan mencantumkan kelas serta nama lengkap.

Kita juga dapat membuat kerangka folder proyek secara otomatis menggunakan perintah terminal sederhana seperti contoh di bawah ini.`,
        codeTitle: "Membuat Struktur Folder Praktikum via Terminal",
        codeLanguage: "bash",
        codeCaption:
          "Jalankan di Terminal / Command Prompt untuk menyiapkan folder tugas semester.",
        codeSnippet: `mkdir -p Tugas_Informatika/Kelas7/Pertemuan_01
cd Tugas_Informatika/Kelas7/Pertemuan_01
echo "Catatan Praktikum Sistem Komputer" > catatan.txt
ls -la`,
      },
      {
        id: "ch-1-3",
        order: 3,
        title: "Prosedur Menghidupkan dan Mematikan PC",
        durationMinutes: 13,
        summary:
          "Langkah aman menyalakan komputer dan melakukan Shut Down agar sistem operasi tidak rusak.",
        content: `Mematikan komputer dengan langsung mencabut kabel listrik atau menekan tombol power terus-menerus dapat merusak sistem file di SSD dan menghilangkan tugas yang belum tersimpan.

Setelah selesai belajar, tutup seluruh aplikasi seperti VS Code, Scratch, atau peramban. Pastikan tidak ada file penting yang tertinggal di folder Unduhan (Downloads) tanpa dipindahkan.

Klik menu Start lalu pilih Shut Down, dan tunggu hingga lampu indikator pada CPU serta monitor benar-benar padam sebelum meninggalkan meja.`,
        callout: {
          type: "warning",
          title: "Perhatian Penting",
          content:
            "Jangan pernah mematikan PC langsung dari saklar stopkontak sebelum proses Shut Down di layar selesai sepenuhnya.",
        },
      },
    ],
    practiceFiles: [
      {
        id: "pf-1-1",
        title: "Lembar Kerja Pengenalan Perangkat Keras",
        fileName: "LKS_Kelas7_Sistem_Komputer.txt",
        fileType: "TXT",
        fileSize: "2 KB",
        url: "/uploads/LKS_Kelas7_Sistem_Komputer.txt",
        description:
          "Panduan identifikasi bagian PC lab dan latihan menata folder praktikum.",
      },
    ],
    quizQuestions: [
      {
        id: "q-1-1",
        question:
          "Perangkat keras yang berfungsi sebagai tempat menyimpan data dan file praktikum secara permanen meskipun komputer dimatikan adalah...",
        options: [
          "RAM (Random Access Memory)",
          "SSD (Solid State Drive)",
          "Monitor LED",
          "Keyboard",
        ],
        correctIndex: 1,
        explanation:
          "SSD adalah media penyimpanan permanen (non-volatile), sedangkan RAM hanya menyimpan data sementara selama komputer menyala.",
      },
      {
        id: "q-1-2",
        question:
          "Mengapa siswa tidak disarankan menyimpan file tugas secara acak di layar Desktop PC lab?",
        options: [
          "Karena Desktop tidak bisa membuka file PDF",
          "Karena PC lab dipakai bergantian sehingga file rawan tertimpa atau terhapus",
          "Karena file di Desktop membuat prosesor berhenti bekerja",
          "Karena folder tidak bisa dibuat di Windows maupun Linux",
        ],
        correctIndex: 1,
        explanation:
          "Komputer lab digunakan bersama oleh banyak kelas. Menyimpan file dalam folder bernama jelas mencegah berkas tertukar atau terhapus tidak sengaja.",
      },
      {
        id: "q-1-3",
        question:
          "Langkah yang paling aman setelah selesai mengerjakan tugas di Lab Informatika adalah...",
        options: [
          "Langsung mencabut kabel listrik dari stopkontak",
          "Menutup monitor saja tanpa menutup aplikasi",
          "Menyimpan file, menutup aplikasi, lalu memilih Shut Down hingga PC padam",
          "Menekan tombol Reset pada CPU",
        ],
        correctIndex: 2,
        explanation:
          "Proses Shut Down melalui sistem operasi memastikan seluruh data ditulis dengan aman ke SSD sebelum aliran listrik diputus.",
      },
    ],
  },
  {
    id: "course-2",
    slug: "logika-algoritma-dan-scratch",
    title: "Logika Algoritma & Pemrograman Visual Scratch",
    grade: "Kelas 7",
    category: "Berpikir Komputasional",
    summary:
      "Belajar menyusun langkah logis (algoritma), perulangan, dan percabangan lewat proyek animasi interaktif di Scratch.",
    duration: "45 menit baca & praktik",
    estimatedMinutes: 45,
    fileUrl: "/uploads/Panduan_Algoritma_Scratch_7.txt",
    isPopular: true,
    softwareUsed: ["Scratch Desktop"],
    learningObjectives: [
      "Menyusun langkah penyelesaian masalah secara runtut menggunakan algoritma dan pseudocode.",
      "Menggunakan blok perulangan (repeat/forever) dan kondisi (if-then) di Scratch.",
      "Membuat simulasi gerak karakter (sprite) berdasarkan input tombol panah.",
    ],
    chapters: [
      {
        id: "ch-2-1",
        order: 1,
        title: "Apa Itu Algoritma dalam Kehidupan Sehari-hari?",
        durationMinutes: 12,
        summary:
          "Memahami konsep urutan langkah yang jelas, logis, dan tidak membingungkan.",
        content: `Algoritma adalah urutan langkah-langkah logis yang disusun secara sistematis untuk menyelesaikan suatu masalah. Sebelum menulis program di komputer, seorang programmer terlebih dahulu merancang alur berpikirnya.

Contoh paling sederhana adalah langkah membuat mie instan atau rute berjalan dari gerbang sekolah ke Lab Informatika. Jika urutannya terbalik, hasilnya tentu tidak sesuai harapan.

Dalam pemrograman, algoritma dapat dituliskan dalam bentuk diagram alir (flowchart) maupun catatan langkah menyerupai bahasa manusia yang disebut pseudocode.`,
        codeTitle: "Pseudocode Menghitung Keliling Persegi",
        codeLanguage: "text",
        codeCaption: "Rancangan langkah sebelum diterjemahkan ke blok Scratch.",
        codeSnippet: `MULAI
  BACA nilai sisi
  HITUNG keliling = 4 * sisi
  TAMPILKAN "Keliling persegi adalah ", keliling
SELESAI`,
      },
      {
        id: "ch-2-2",
        order: 2,
        title: "Mengenal Blok Gerak, Event, dan Perulangan Scratch",
        durationMinutes: 18,
        summary:
          "Menggerakkan sprite secara otomatis dan merespons tombol keyboard.",
        content: `Di Scratch, program disusun dengan menempelkan blok warna-warni seperti potongan puzzle. Blok Event berwarna kuning (misalnya 'when green flag clicked') menjadi pemicu awal program berjalan.

Untuk membuat karakter berjalan terus tanpa perlu menumpuk blok 'move 10 steps' berkali-kali, kita menggunakan blok Control berupa perulangan 'repeat' atau 'forever'.

Agar sprite tidak keluar dari layar saat menyentuh tepi panggung, tambahkan blok 'if on edge, bounce' di dalam perulangan.`,
        codeTitle: "Representasi Blok Scratch: Patroli Sprite",
        codeLanguage: "text",
        codeCaption:
          "Susunan blok yang dapat dicoba langsung pada Scratch Desktop.",
        codeSnippet: `when [green flag] clicked
go to x: (-150) y: (0)
forever
  move (10) steps
  if on edge, bounce
  wait (0.05) seconds
end`,
      },
      {
        id: "ch-2-3",
        order: 3,
        title: "Percabangan (If-Then) untuk Mini Game Tangkap Bintang",
        durationMinutes: 15,
        summary: "Menambahkan logika skor saat sprite menyentuh objek target.",
        content: `Percabangan memungkinkan program mengambil keputusan berdasarkan syarat tertentu. Di Scratch, kita sering memasangkan blok 'if <...> then' dengan sensor 'touching <...>?'.

Misalnya, ketika karakter kucing menyentuh bintang kuning, variabel 'Skor' bertambah 1 dan bintang berpindah ke posisi acak baru.

Cobalah bereksperimen mengubah kecepatan jatuh bintang atau menambahkan suara efek agar permainan terasa lebih hidup.`,
        callout: {
          type: "info",
          title: "Ingat Inisialisasi Variabel",
          content:
            "Selalu pasang blok 'set Skor to 0' tepat di bawah 'when green flag clicked' agar nilai kembali ke nol saat permainan dimulai ulang.",
        },
      },
    ],
    practiceFiles: [
      {
        id: "pf-2-1",
        title: "Panduan Proyek Scratch: Tangkap Bintang",
        fileName: "Panduan_Algoritma_Scratch_7.txt",
        fileType: "TXT",
        fileSize: "2 KB",
        url: "/uploads/Panduan_Algoritma_Scratch_7.txt",
        description:
          "Langkah pembuatan mini game Tangkap Bintang dan latihan pseudocode.",
      },
    ],
    quizQuestions: [
      {
        id: "q-2-1",
        question: "Apa yang dimaksud dengan algoritma dalam ilmu informatika?",
        options: [
          "Jenis kabel jaringan yang digunakan di lab komputer",
          "Urutan langkah-langkah logis dan sistematis untuk menyelesaikan masalah",
          "Nama sistem operasi khusus untuk pelajar SMP",
          "Perangkat keras untuk menampilkan animasi 3D",
        ],
        correctIndex: 1,
        explanation:
          "Algoritma adalah rangkaian langkah terstruktur dan logis untuk mencapai suatu tujuan atau menyelesaikan persoalan.",
      },
      {
        id: "q-2-2",
        question:
          "Blok Control di Scratch yang digunakan agar suatu perintah dijalankan berulang-ulang tanpa henti selama program aktif adalah...",
        options: [
          "if ... then",
          "say Hello for 2 seconds",
          "forever",
          "go to x: 0 y: 0",
        ],
        correctIndex: 2,
        explanation:
          "Blok 'forever' menciptakan perulangan terus-menerus sampai tombol stop merah ditekan atau skrip dihentikan.",
      },
      {
        id: "q-2-3",
        question:
          "Mengapa kita perlu memasang blok 'set Skor to 0' di awal permainan saat bendera hijau diklik?",
        options: [
          "Agar skor dimulai dari nol setiap kali permainan diulang",
          "Agar sprite menghilang dari panggung",
          "Agar warna panggung berubah menjadi kuning",
          "Agar keyboard tidak bisa ditekan",
        ],
        correctIndex: 0,
        explanation:
          "Tanpa mengatur ulang variabel ke 0 di awal, nilai skor dari sesi permainan sebelumnya akan terus terbawa dan bertambah.",
      },
      {
        id: "q-2-4",
        question:
          "Jika kita ingin karakter memantul kembali ketika mencapai pinggir layar panggung Scratch, blok yang tepat adalah...",
        options: [
          "next costume",
          "if on edge, bounce",
          "clear graphic effects",
          "hide",
        ],
        correctIndex: 1,
        explanation:
          "Blok 'if on edge, bounce' otomatis membalik arah gerak sprite saat menyentuh tepi area panggung.",
      },
    ],
  },
  {
    id: "course-3",
    slug: "pengolah-angka-dan-analisis-data",
    title: "Pengolahan Data & Rumus Spreadsheet",
    grade: "Kelas 8",
    category: "Analisis Data",
    summary:
      "Menguasai rumus dasar hingga fungsi logika IF dan COUNTIF pada LibreOffice Calc / Excel untuk mengolah data sekolah.",
    duration: "40 menit baca & praktik",
    estimatedMinutes: 40,
    fileUrl: "/uploads/Latihan_Rumus_Spreadsheet_8.txt",
    isPopular: true,
    softwareUsed: ["LibreOffice Calc", "Microsoft Excel"],
    learningObjectives: [
      "Menggunakan fungsi agregasi SUM, AVERAGE, MIN, dan MAX secara akurat.",
      "Menerapkan fungsi logika IF untuk menentukan keterangan lulus atau tuntas.",
      "Menyajikan ringkasan data tabel ke dalam grafik batang yang mudah dibaca.",
    ],
    chapters: [
      {
        id: "ch-3-1",
        order: 1,
        title: "Mengenal Sel, Rentang (Range), dan Rumus Dasar",
        durationMinutes: 12,
        summary:
          "Memahami koordinat kolom-baris serta penulisan formula yang selalu diawali tanda sama dengan (=).",
        content: `Aplikasi pengolah angka bekerja di atas lembar kerja berbentuk kisi-kisi kolom (A, B, C...) dan baris (1, 2, 3...). Pertemuan kolom dan baris disebut sel, misalnya B4.

Setiap rumus atau fungsi di spreadsheet wajib diawali dengan tanda sama dengan (=). Jika tidak diawali tanda =, aplikasi akan membacanya sebagai teks biasa.

Untuk menghitung nilai dari sekumpulan sel sekaligus, kita menuliskan rentang (range) dengan tanda titik dua, seperti B2:B10.`,
        codeTitle: "Rumus Agregasi Nilai Praktikum",
        codeLanguage: "excel",
        codeCaption: "Contoh formula pada sel ringkasan tabel nilai siswa.",
        codeSnippet: `=SUM(C2:C11)
=AVERAGE(C2:C11)
=MAX(C2:C11)
=MIN(C2:C11)`,
      },
      {
        id: "ch-3-2",
        order: 2,
        title: "Fungsi Logika IF dan COUNTIF",
        durationMinutes: 15,
        summary:
          "Membuat keputusan otomatis dan menghitung jumlah data yang memenuhi syarat tertentu.",
        content: `Fungsi IF membantu kita memberi label otomatis berdasarkan kondisi nilai. Misalnya, jika nilai praktik minimal 75 maka tampilkan 'Tuntas', selain itu tampilkan 'Perlu Latihan'.

Sementara itu, fungsi COUNTIF sangat berguna untuk menghitung berapa banyak siswa yang sudah tuntas atau berapa barang inventaris lab yang kondisinya baik.

Perhatikan tanda pemisah argumen pada komputer lab: sebagian pengaturan bahasa Indonesia memakai titik koma (;), sedangkan pengaturan Inggris memakai koma (,).`,
        codeTitle: "Penerapan Fungsi IF dan COUNTIF",
        codeLanguage: "excel",
        codeCaption:
          "Sesuaikan pemisah argumen (titik koma atau koma) dengan setelan regional PC lab.",
        codeSnippet: `=IF(C2>=75; "Tuntas"; "Perlu Latihan")
=COUNTIF(D2:D33; "Tuntas")`,
        callout: {
          type: "tip",
          title: "Mengapa Muncul Error #NAME? atau Err:508?",
          content:
            "Periksa kembali ejaan nama fungsi dan tanda pemisah argumen (; atau ,). Pastikan juga teks kriteria diapit tanda kutip ganda.",
        },
      },
      {
        id: "ch-3-3",
        order: 3,
        title: "Membuat Grafik yang Jelas dan Informatif",
        durationMinutes: 13,
        summary:
          "Mengubah angka tabel menjadi grafik batang atau lingkaran untuk laporan praktikum.",
        content: `Grafik membantu pembaca memahami perbandingan data jauh lebih cepat dibandingkan membaca deretan angka di tabel.

Blok terlebih dahulu kolom label (misalnya nama kategori) dan kolom angkanya, lalu pilih menu Insert > Chart.

Berikan judul grafik yang jelas dan aktifkan label sumbu agar tidak membingungkan guru maupun teman yang membaca laporanmu.`,
      },
    ],
    practiceFiles: [
      {
        id: "pf-3-1",
        title: "Latihan Kasus & Rumus Spreadsheet Kelas 8",
        fileName: "Latihan_Rumus_Spreadsheet_8.txt",
        fileType: "TXT",
        fileSize: "2 KB",
        url: "/uploads/Latihan_Rumus_Spreadsheet_8.txt",
        description:
          "Dataset contoh nilai siswa dalam format teks/CSV dan daftar soal latihan rumus.",
      },
    ],
    quizQuestions: [
      {
        id: "q-3-1",
        question:
          "Karakter apa yang wajib diketik pertama kali saat menuliskan rumus di spreadsheet?",
        options: [
          "Tanda pagar (#)",
          "Tanda sama dengan (=)",
          "Tanda bintang (*)",
          "Tanda tanya (?)",
        ],
        correctIndex: 1,
        explanation:
          "Tanda sama dengan (=) memberi tahu aplikasi spreadsheet bahwa isi sel adalah formula yang harus dihitung, bukan teks biasa.",
      },
      {
        id: "q-3-2",
        question:
          "Fungsi yang digunakan untuk menghitung nilai rata-rata dari rentang sel B2 hingga B15 adalah...",
        options: [
          "=SUM(B2:B15)",
          "=COUNT(B2:B15)",
          "=AVERAGE(B2:B15)",
          "=MAX(B2:B15)",
        ],
        correctIndex: 2,
        explanation:
          "AVERAGE menghitung rata-rata aritmetika dari rentang angka yang dipilih, sedangkan SUM menjumlahkan seluruh nilainya.",
      },
      {
        id: "q-3-3",
        question:
          'Perhatikan rumus =IF(D2>=75; "Tuntas"; "Mengulang"). Jika nilai pada sel D2 adalah 74, maka hasil yang muncul adalah...',
        options: ["Tuntas", "Mengulang", "74", "TRUE"],
        correctIndex: 1,
        explanation:
          'Karena 74 >= 75 bernilai salah (FALSE), fungsi IF akan menampilkan argumen ketiga yaitu "Mengulang".',
      },
    ],
  },
  {
    id: "course-4",
    slug: "pemrograman-dasar-python",
    title: "Pemrograman Dasar Python: Variabel & Logika",
    grade: "Kelas 8",
    category: "Pemrograman Teks",
    summary:
      "Bertransisi dari blok visual ke kode teks Python: belajar variabel, input pengguna, percabangan if-elif-else, dan perulangan for.",
    duration: "50 menit baca & praktik",
    estimatedMinutes: 50,
    fileUrl: "/uploads/latihan_python_dasar_8.py",
    isPopular: true,
    softwareUsed: ["Python 3", "Visual Studio Code", "IDLE Python"],
    learningObjectives: [
      "Menulis dan menjalankan skrip Python (.py) menggunakan VS Code atau terminal.",
      "Menggunakan variabel bertipe string, integer, dan float bersama fungsi input() dan print().",
      "Menerapkan percabangan if-elif-else dan perulangan for dengan indentasi yang benar.",
    ],
    chapters: [
      {
        id: "ch-4-1",
        order: 1,
        title: "Menulis Program Pertama dan Variabel di Python",
        durationMinutes: 15,
        summary:
          "Mengenal sintaks bersih Python, tipe data dasar, dan f-string untuk mencetak teks.",
        content: `Python adalah bahasa pemrograman teks yang populer karena sintaksnya mudah dibaca, mirip bahasa Inggris sehari-hari. Di SMP St. Hilarius Parittiga, kita menjalankan file berekstensi .py lewat VS Code atau IDLE.

Variabel berfungsi seperti kotak berlabel untuk menyimpan data, misalnya nama siswa, umur, atau nilai. Di Python, kita tidak perlu menuliskan tipe data secara manual saat membuat variabel.

Jika menerima angka dari perintah input(), hasilnya berupa teks (string), sehingga perlu diubah menjadi bilangan bulat dengan int() atau desimal dengan float() sebelum dihitung.`,
        codeTitle: "Program Sapaan & Hitung Luas Persegi Panjang",
        codeLanguage: "python",
        codeCaption:
          "Simpan sebagai latihan1.py lalu jalankan dengan python latihan1.py",
        codeSnippet: `nama = input("Masukkan nama kamu: ")
panjang = int(input("Masukkan panjang (cm): "))
lebar = int(input("Masukkan lebar (cm): "))

luas = panjang * lebar
print(f"Halo {nama}, luas persegi panjang adalah {luas} cm2.")`,
      },
      {
        id: "ch-4-2",
        order: 2,
        title: "Percabangan Keputusan dengan if, elif, dan else",
        durationMinutes: 17,
        summary:
          "Mengatur alur program berdasarkan kondisi serta menjaga kerapian indentasi (4 spasi).",
        content: `Berbeda dengan bahasa pemrograman lain yang memakai kurung kurawal {}, Python menggunakan jarak menjorok ke dalam (indentasi, biasanya 4 spasi) untuk menandai blok kode di dalam if.

Jika indentasi tidak sejajar, Python akan langsung menampilkan pesan kesalahan IndentationError sebelum program berjalan.

Gunakan elif jika ada lebih dari dua kemungkinan kondisi yang perlu diperiksa secara berurutan.`,
        codeTitle: "Klasifikasi Predikat Nilai Praktikum",
        codeLanguage: "python",
        codeCaption: "Contoh percabangan bertingkat dengan if-elif-else.",
        codeSnippet: `nilai = int(input("Masukkan nilai praktikum (0-100): "))

if nilai >= 90:
    print("Predikat: Sangat Baik")
elif nilai >= 75:
    print("Predikat: Baik (Tuntas)")
else:
    print("Predikat: Perlu Latihan Tambahan")`,
        callout: {
          type: "warning",
          title: "Jangan Lupa Tanda Titik Dua (:)",
          content:
            "Setiap baris if, elif, else, dan for di Python wajib diakhiri tanda titik dua (:) sebelum baris berindentasi di bawahnya.",
        },
      },
      {
        id: "ch-4-3",
        order: 3,
        title: "Perulangan Otomatis dengan for dan range()",
        durationMinutes: 18,
        summary:
          "Mengulang tugas berulang kali dengan ringkas menggunakan loop for.",
        content: `Bayangkan jika kita harus mencetak daftar nomor meja 1 sampai 32 di lab. Menulis perintah print() sebanyak 32 baris tentu tidak efisien.

Dengan perulangan for dan fungsi range(1, 33), Python otomatis mengulang blok kode dari angka 1 hingga 32 (angka batas akhir di range tidak ikut dicetak).

Perulangan ini sangat berguna saat membuat tabel perkalian, menghitung total daftar nilai, atau mengulang animasi teks.`,
        codeTitle: "Membuat Tabel Perkalian Sederhana",
        codeLanguage: "python",
        codeCaption:
          "Menampilkan perkalian angka pilihan siswa dari 1 sampai 10.",
        codeSnippet: `angka = int(input("Ingin lihat perkalian angka berapa? "))

for i in range(1, 11):
    hasil = angka * i
    print(f"{angka} x {i} = {hasil}")`,
      },
    ],
    practiceFiles: [
      {
        id: "pf-4-1",
        title: "Starter Script Latihan Python Kelas 8",
        fileName: "latihan_python_dasar_8.py",
        fileType: "PY",
        fileSize: "2 KB",
        url: "/uploads/latihan_python_dasar_8.py",
        description:
          "File .py berisi 3 latihan komentar terpandu untuk variabel, if-else, dan loop.",
      },
    ],
    quizQuestions: [
      {
        id: "q-4-1",
        question:
          "Mengapa kita perlu membungkus input() dengan int() saat meminta pengguna memasukkan angka?",
        options: [
          "Karena input() secara bawaan mengembalikan data bertipe teks (string)",
          "Karena Python tidak mengenal angka bulat tanpa int()",
          "Agar teks input berubah warna di monitor",
          "Agar program tidak bisa ditutup oleh pengguna",
        ],
        correctIndex: 0,
        explanation:
          "Fungsi input() selalu menghasilkan tipe string. Agar bisa dihitung secara matematika, nilai tersebut perlu dikonversi menggunakan int() atau float().",
      },
      {
        id: "q-4-2",
        question:
          "Apa fungsi indentasi (spasi menjorok ke dalam) pada blok if atau for di Python?",
        options: [
          "Hanya sebagai hiasan agar kode terlihat panjang",
          "Menentukan baris kode mana saja yang termasuk di dalam blok kondisi atau perulangan",
          "Mempercepat kecepatan kerja monitor",
          "Mengubah file .py menjadi file .pdf",
        ],
        correctIndex: 1,
        explanation:
          "Python memakai indentasi untuk mengelompokkan blok kode. Kesalahan spasi akan menyebabkan IndentationError.",
      },
      {
        id: "q-4-3",
        question:
          "Berapa kali perulangan `for i in range(1, 6):` akan dijalankan?",
        options: [
          "4 kali (1 sampai 4)",
          "5 kali (1 sampai 5)",
          "6 kali (1 sampai 6)",
          "Tidak berjalan sama sekali",
        ],
        correctIndex: 1,
        explanation:
          "range(1, 6) menghasilkan urutan bilangan mulai dari 1 hingga sebelum 6, yaitu 1, 2, 3, 4, dan 5 (total 5 kali).",
      },
      {
        id: "q-4-4",
        question:
          "Pada struktur if-elif-else, kapan blok kode di dalam `else:` akan dieksekusi?",
        options: [
          "Selalu dijalankan di awal program",
          "Hanya jika semua kondisi if dan elif sebelumnya bernilai salah (False)",
          "Hanya jika kondisi if pertama bernilai benar (True)",
          "Setiap kali perulangan for selesai satu putaran",
        ],
        correctIndex: 1,
        explanation:
          "Blok else bertindak sebagai pilihan terakhir apabila tidak ada satu pun syarat if maupun elif di atasnya yang terpenuhi.",
      },
    ],
  },
  {
    id: "course-5",
    slug: "membangun-halaman-web-html-css",
    title: "Membangun Halaman Web dengan HTML5 & CSS3",
    grade: "Kelas 9",
    category: "Pengembangan Web",
    summary:
      "Merancang halaman profil sekolah dan portofolio siswa secara offline menggunakan struktur HTML semantik dan gaya CSS modern.",
    duration: "55 menit baca & praktik",
    estimatedMinutes: 55,
    fileUrl: "/uploads/template_web_kelas9.html",
    isPopular: true,
    softwareUsed: ["Visual Studio Code", "Peramban Web Lokal"],
    learningObjectives: [
      "Menyusun struktur dasar dokumen HTML5 yang valid dan mudah dibaca.",
      "Membuat kartu konten rapi menggunakan properti CSS seperti padding, border-radius, dan Flexbox.",
      "Menguji tampilan web secara langsung di peramban komputer lab.",
    ],
    chapters: [
      {
        id: "ch-5-1",
        order: 1,
        title: "Kerangka Dasar Dokumen HTML5",
        durationMinutes: 15,
        summary:
          "Mengenal tag DOCTYPE, head, body, heading, paragraf, serta tag semantik seperti header dan main.",
        content: `HTML (HyperText Markup Language) merupakan tulang punggung setiap halaman web, termasuk portal e-learning yang sedang kamu baca ini. Tag HTML memberi tahu peramban mana bagian judul, paragraf, daftar, maupun tautan.

Gunakan tag semantik seperti <header>, <main>, <section>, dan <footer> agar struktur halaman mudah dipahami baik oleh manusia maupun alat bantu aksesibilitas.

Simpan file utama proyek web dengan nama index.html agar peramban mengenalinya sebagai halaman pembuka folder proyek.`,
        codeTitle: "Kerangka Awal index.html",
        codeLanguage: "html",
        codeCaption:
          "Ketik di VS Code lalu buka file index.html menggunakan peramban web.",
        codeSnippet: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Profil Karya Siswa - SMP St. Hilarius</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header>
    <h1>Portofolio Informatika Kelas 9</h1>
    <p>SMP Santo Hilarius Parittiga</p>
  </header>
  <main>
    <section class="kartu">
      <h2>Proyek Pertama Saya</h2>
      <p>Halaman web statis sederhana untuk karya siswa Lab Informatika.</p>
    </section>
  </main>
</body>
</html>`,
      },
      {
        id: "ch-5-2",
        order: 2,
        title: "Mempercantik Tampilan dengan CSS3 & Warna Sekolah",
        durationMinutes: 20,
        summary:
          "Menghubungkan stylesheet eksternal untuk mengatur warna latar, font, jarak, dan tombol.",
        content: `Jika HTML adalah kerangka bangunan, maka CSS (Cascading Style Sheets) adalah cat, tata ruang, dan dekorasinya. Dengan CSS kita dapat mengatur palet warna agar halaman nyaman dibaca.

Pada praktikum ini, kita mencoba memadukan latar krem hangat (#FCFBF0), aksen biru sekolah (#1D4ED8), serta sentuhan kuning (#FACC15) seperti tampilan portal lab.

Perhatikan konsep Box Model: content, padding (jarak dalam), border (garis tepi), dan margin (jarak luar antar elemen).`,
        codeTitle: "File style.css dengan Box Model & Warna Sekolah",
        codeLanguage: "css",
        codeCaption: "Simpan sejajar dengan index.html sebagai style.css.",
        codeSnippet: `body {
  font-family: system-ui, sans-serif;
  background-color: #FCFBF0;
  color: #1E293B;
  margin: 0;
  padding: 24px;
}

.kartu {
  background-color: #FFFDF7;
  border: 2px solid #1D4ED8;
  border-radius: 12px;
  padding: 20px;
  max-width: 600px;
}

.tombol {
  display: inline-block;
  background-color: #1D4ED8;
  color: #FFFFFF;
  padding: 10px 18px;
  border-radius: 8px;
  text-decoration: none;
}`,
      },
      {
        id: "ch-5-3",
        order: 3,
        title: "Tata Letak Kartu Sejajar dengan CSS Flexbox",
        durationMinutes: 20,
        summary:
          "Menyusun beberapa kartu materi atau galeri proyek agar rapi di layar desktop maupun tablet.",
        content: `Sering kali kita ingin menempatkan 2 atau 3 kartu bersebelahan secara horizontal, lalu otomatis turun ke baris berikutnya jika dibuka di layar HP atau tablet.

Properti \`display: flex;\` bersama \`flex-wrap: wrap;\` dan \`gap: 16px;\` menyelesaikan masalah tersebut dengan hanya beberapa baris CSS.

Gunakan Developer Tools (klik kanan > Inspect) pada peramban untuk menguji tampilan halamanmu pada ukuran layar yang berbeda-beda.`,
        callout: {
          type: "tip",
          title: "Pintasan VS Code untuk HTML",
          content:
            "Di file .html kosong pada VS Code, ketik tanda seru (!) lalu tekan Enter untuk membuat kerangka HTML5 secara instan.",
        },
      },
    ],
    practiceFiles: [
      {
        id: "pf-5-1",
        title: "Template Proyek Web Profil Siswa",
        fileName: "template_web_kelas9.html",
        fileType: "HTML",
        fileSize: "2 KB",
        url: "/uploads/template_web_kelas9.html",
        description:
          "File HTML5 starter untuk latihan membuat halaman profil karya siswa.",
      },
    ],
    quizQuestions: [
      {
        id: "q-5-1",
        question:
          "Tag HTML manakah yang digunakan untuk menghubungkan file CSS eksternal ke dokumen HTML?",
        options: [
          '<style src="style.css">',
          '<link rel="stylesheet" href="style.css" />',
          '<css href="style.css">',
          '<script src="style.css"></script>',
        ],
        correctIndex: 1,
        explanation:
          'Tag <link rel="stylesheet" href="..." /> di dalam bagian <head> dipakai untuk memuat berkas CSS eksternal.',
      },
      {
        id: "q-5-2",
        question:
          "Dalam CSS Box Model, properti yang mengatur jarak antara isi teks dan garis tepi (border) kartu adalah...",
        options: ["margin", "padding", "border-radius", "display"],
        correctIndex: 1,
        explanation:
          "Padding adalah ruang di dalam batas elemen (antara konten dan border), sedangkan margin adalah jarak di luar border.",
      },
      {
        id: "q-5-3",
        question:
          "Apa fungsi properti `flex-wrap: wrap;` pada kontainer Flexbox?",
        options: [
          "Menyembunyikan elemen yang tidak muat di layar",
          "Mengizinkan item turun ke baris baru secara rapi saat ruang horizontal tidak mencukupi",
          "Mengubah semua warna latar belakang menjadi kuning",
          "Menghapus jarak antar kartu",
        ],
        correctIndex: 1,
        explanation:
          "Dengan flex-wrap: wrap, kartu yang tidak lagi muat di satu baris akan otomatis berpindah ke baris berikutnya agar tetap responsif.",
      },
    ],
  },
  {
    id: "course-6",
    slug: "jaringan-komputer-dan-keamanan-digital",
    title: "Jaringan Lokal (LAN) & Keamanan Digital",
    grade: "Kelas 9",
    category: "Jaringan & Keamanan",
    summary:
      "Memahami cara kerja jaringan lokal Lab Informatika, alamat IP lokal, pengujian koneksi, serta menjaga keamanan data pribadi.",
    duration: "40 menit baca & praktik",
    estimatedMinutes: 40,
    fileUrl: "/uploads/LKS_Jaringan_LAN_Kelas9.txt",
    isPopular: false,
    softwareUsed: ["Terminal / Command Prompt", "Peramban Web Lokal"],
    learningObjectives: [
      "Menjelaskan perbedaan jaringan lokal (LAN/Intranet) dan jaringan internet global.",
      "Membaca alamat IP lokal dan menguji konektivitas ke server lab dengan perintah ping.",
      "Menerapkan kebiasaan keamanan digital: kata sandi kuat, waspada phishing, dan etika digital.",
    ],
    chapters: [
      {
        id: "ch-6-1",
        order: 1,
        title: "Bagaimana Portal Lab Berjalan di Jaringan Sekolah?",
        durationMinutes: 13,
        summary:
          "Mengenal topologi jaringan kabel di lab, peran switch, dan server sekolah.",
        content: `Portal e-learning Lab Informatika SMP St. Hilarius Parittiga ini dapat kamu buka dengan sangat cepat di ruang laboratorium karena terhubung melalui jaringan lokal atau LAN (Local Area Network).

Semua komputer siswa terhubung melalui kabel UTP ke perangkat Switch jaringan di dalam lab, lalu tersambung ke komputer Server Sekolah yang menyimpan halaman web serta berkas praktikum.

Karena lalu lintas data hanya berputar di dalam area sekolah, akses materi dan pengunduhan modul berlangsung cepat serta aman.`,
      },
      {
        id: "ch-6-2",
        order: 2,
        title: "Mengenal Alamat IP Lokal dan Pengujian Koneksi",
        durationMinutes: 14,
        summary:
          "Memeriksa identitas alamat IP komputer sendiri dan mengecek respons server lab.",
        content: `Agar paket data tidak salah alamat saat dikirim di jaringan, setiap PC di lab memiliki nomor identitas unik bernama Alamat IP (IPv4), misalnya 192.168.10.25.

Alamat seperti 192.168.x.x termasuk IP privat yang khusus dipakai pada jaringan lokal. Kita dapat memeriksanya lewat Command Prompt atau Terminal.

Perintah \`ping\` mengirimkan sinyal uji kecil ke alamat tujuan untuk memastikan kabel jaringan tersambung dengan baik dan tidak ada paket yang terputus.`,
        codeTitle: "Perintah Diagnostik Jaringan Dasar",
        codeLanguage: "bash",
        codeCaption: "Uji konfigurasi IP dan konektivitas ke server lab.",
        codeSnippet: `# Cek alamat IP komputer (Linux / Windows)
ip addr
ipconfig

# Uji koneksi ke gateway / server lab
ping -c 4 192.168.10.1`,
      },
      {
        id: "ch-6-3",
        order: 3,
        title: "Keamanan Digital & Etika Menggunakan Fasilitas Jaringan",
        durationMinutes: 13,
        summary:
          "Melindungi akun pribadi, mengenali tautan penipuan (phishing), dan menjaga etika di dunia maya.",
        content: `Saat menggunakan perangkat di ruang publik atau sekolah, jangan pernah menyimpan kata sandi akun pribadi (email atau media sosial) di peramban milik umum.

Waspadai pesan atau tautan yang menjanjikan hadiah instan atau meminta OTP dan password. Teknik penipuan semacam ini disebut phishing.

Di dalam jaringan sekolah, dilarang keras memindai perangkat lain tanpa izin, mengubah IP statis secara sepihak, atau mengunduh program yang membahayakan kestabilan komputer sekolah.`,
        callout: {
          type: "info",
          title: "Ciri Kata Sandi yang Kuat",
          content:
            "Gunakan minimal 12 karakter dengan kombinasi huruf besar, huruf kecil, angka, dan simbol, serta jangan gunakan tanggal lahir.",
        },
      },
    ],
    practiceFiles: [
      {
        id: "pf-6-1",
        title: "Lembar Pengamatan Jaringan Lab Kelas 9",
        fileName: "LKS_Jaringan_LAN_Kelas9.txt",
        fileType: "TXT",
        fileSize: "2 KB",
        url: "/uploads/LKS_Jaringan_LAN_Kelas9.txt",
        description:
          "Panduan mencatat alamat IP meja praktikum dan hasil uji ping ke server lab.",
      },
    ],
    quizQuestions: [
      {
        id: "q-6-1",
        question:
          "Mengapa portal e-learning Lab Informatika tetap dapat diakses di ruang lab meskipun tanpa internet luar?",
        options: [
          "Karena menggunakan baterai cadangan monitor",
          "Karena web berjalan di server sekolah melalui jaringan lokal (LAN)",
          "Karena file HTML otomatis tersimpan di keyboard",
          "Karena peramban web menciptakan sinyal satelit sendiri",
        ],
        correctIndex: 1,
        explanation:
          "Jaringan LAN menghubungkan PC siswa langsung ke server sekolah di gedung yang sama tanpa perlu melewati internet publik.",
      },
      {
        id: "q-6-2",
        question:
          "Perintah terminal apakah yang umum dipakai untuk menguji apakah komputer terhubung ke server tujuan?",
        options: ["mkdir", "ping", "print", "format"],
        correctIndex: 1,
        explanation:
          "Perintah ping mengirim paket ICMP Echo Request untuk memeriksa keterjangkauan alamat IP tujuan dan waktu responsnya.",
      },
      {
        id: "q-6-3",
        question:
          "Upaya penipuan digital yang menyamar sebagai pihak resmi untuk mencuri password atau kode OTP melalui tautan palsu disebut...",
        options: ["Debugging", "Phishing", "Compiling", "Rendering"],
        correctIndex: 1,
        explanation:
          "Phishing adalah metode rekayasa sosial untuk memancing korban menyerahkan data rahasia pada halaman atau formulir palsu.",
      },
      {
        id: "q-6-4",
        question:
          "Manakah praktik terbaik saat harus membuka akun pribadi di komputer bersama seperti di lab?",
        options: [
          "Mencentang 'Ingat Saya' dan 'Simpan Sandi' di peramban",
          "Membiarkan akun tetap terbuka setelah pelajaran selesai",
          "Tidak menyimpan sandi di peramban dan selalu keluar (Sign Out) sebelum meninggalkan PC",
          "Menuliskan sandi di berkas teks pada Desktop",
        ],
        correctIndex: 2,
        explanation:
          "Di perangkat bersama, selalu tolak penyimpanan sandi otomatis dan pastikan sudah keluar dari akun agar pengguna berikutnya tidak dapat mengakses data pribadimu.",
      },
    ],
  },
];

// export const weeklySchedules: Schedule[] = [
//   {
//     id: "sch-1",
//     day: "Senin",
//     timeSlot: "07.30 – 09.30 WIB",
//     targetClass: "Kelas 7A & 7B",
//     topic: "Sistem Komputer & Algoritma Scratch",
//     teacher: "Guru Informatika Kelas 7",
//     sessionType: "Reguler",
//   },
// ];

export const labRules: LabRule[] = [
  {
    id: "rule-1",
    number: 1,
    title: "Rapikan Meja & Shut Down Sebelum Keluar",
    description:
      "Lakukan prosedur Shut Down dengan benar, rapikan kursi kembali ke bawah meja, dan laporkan segera jika ada perangkat yang bermasalah.",
    category: "Perangkat",
  },
  {
    id: "rule-2",
    number: 2,
    title: "Dilarang Membawa Makanan & Minuman",
    description:
      "Makanan, minuman, maupun botol terbuka tidak diperbolehkan masuk ke area meja komputer untuk mencegah korsleting dan kerusakan keyboard.",
    category: "Keselamatan",
  },
  {
    id: "rule-3",
    number: 3,
    title: "Jaga Keutuhan Perangkat & Kabel",
    description:
      "Gunakan komputer dengan hati-hati. Dilarang mencabut kabel LAN, memindahkan mouse/keyboard antar meja, atau mengubah setelan BIOS tanpa izin guru.",
    category: "Perangkat",
  },
  {
    id: "rule-4",
    number: 4,
    title: "Simpan Tugas di Folder Masing-Masing",
    description:
      "Simpan seluruh hasil praktikum di folder kelas dan namamu sendiri. Jangan menghapus atau mengubah file milik siswa lain.",
    category: "Etika",
  },
  {
    id: "rule-5",
    number: 5,
    title: "Fokus Belajar & Jaga Ketenangan",
    description:
      "Gunakan PC lab hanya untuk kegiatan pembelajaran, membuka materi portal intranet, serta mengerjakan latihan pemrograman sesuai arahan.",
    category: "Etika",
  },
];
