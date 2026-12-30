import localFont from "next/font/local";
import { ClientErrorCapture } from "@/components/monitoring/ClientErrorCapture";
import "./globals.css";
import "./clarity.css";
import "./foundation.css";

const poppins = localFont({
  src: [
    { path: "../../public/fonts/poppins-regular-latin.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/poppins-medium-latin.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/poppins-semibold-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-poppins", display: "swap",
});
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-ZA" className={poppins.variable}>
      <body className="antialiased">
        {children}
        <ClientErrorCapture />
      </body>
    </html>
  );
}
