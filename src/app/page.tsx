import { Anybody, Instrument_Sans } from "next/font/google";
import AdminSharePopup from "@/components/AdminSharePopup";
import ModernPortfolio from "@/components/ModernPortfolio";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export default function Home() {
  return (
    <div className={`${display.variable} ${body.variable}`}>
      <AdminSharePopup />
      <ModernPortfolio />
    </div>
  );
}
