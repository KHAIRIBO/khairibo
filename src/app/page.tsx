import type { Viewport } from "next";
import { Anybody, Instrument_Sans } from "next/font/google";
import AdminSharePopup from "@/components/AdminSharePopup";
import ModernPortfolio from "@/components/ModernPortfolio";
import { getPublishedProjects } from "@/lib/projects";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const viewport: Viewport = { themeColor: "#0d1014" };

// Visitors get the ready-made page at once and it refreshes in the background, so projects
// added in the admin show up on the next visit. If the database is down, the last good page stays.
export const revalidate = 1;

export default async function Home() {
  return (
    <div className={`${display.variable} ${body.variable}`}>
      <AdminSharePopup />
      <ModernPortfolio projects={await getPublishedProjects()} />
    </div>
  );
}
