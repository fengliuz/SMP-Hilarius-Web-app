import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Lab Informatika | SMP St. Hilarius Parittiga",
  
  description:
    "Portal informasi laboratorium dan platform pembelajaran mandiri Informatika SMP Santo Hilarius Parittiga.",
  openGraph: {
    siteName: "Lab Informatika SMP St. Hilarius Parittiga",
    type: "website",
  },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
  verification: {
    google: "duKV89_fjClJruALzh5i_yS3IwFOQTuywRqfiq3zpfs",
  },
};
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Lab Informatika SMP St. Hilarius Parittiga",
  alternateName: [
    "Lab Informatika | SMP St. Hilarius Parittiga",
    "Lab Informatika SMP Santo Hilarius Parittiga",
  ],
  url: "https://hilarius.vercel.app",
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FCFBF0] text-[#1E293B] selection:bg-[#FACC15]/40 selection:text-[#1E293B]">
        <script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
/>
        {children}

      </body>
    </html>
  );
}
