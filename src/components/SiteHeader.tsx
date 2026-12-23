"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import AdminLoginModal from "@/components/AdminLoginModal";

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#cv", label: "CV" },
  { href: "#contact", label: "Contact" },
];

export default function SiteHeader() {
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const clickCount = useRef(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Five quick clicks on the dot beside the logo open the admin login.
  const handleSecretTriggerClick = () => {
    clickCount.current += 1;
    if (clickTimer.current) clearTimeout(clickTimer.current);

    if (clickCount.current >= 5) {
      clickCount.current = 0;
      setIsAdminModalOpen(true);
      return;
    }
    clickTimer.current = setTimeout(() => {
      clickCount.current = 0;
    }, 3000);
  };

  return (
    <>
      <AdminLoginModal isOpen={isAdminModalOpen} onClose={() => setIsAdminModalOpen(false)} />
      <header className="kbo-header">
        <div className="kbo-wrap">
          <div className="kbo-logo">
            <a href="#home" aria-label="KBO, back to top">
              <Image src="/kbo-logo.jpg" alt="" width={88} height={88} priority />
            </a>
            <button type="button" onClick={handleSecretTriggerClick} aria-label="Admin Trigger" tabIndex={-1}>.</button>
          </div>
          <nav aria-label="Primary navigation">
            {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          </nav>
        </div>
      </header>
    </>
  );
}
