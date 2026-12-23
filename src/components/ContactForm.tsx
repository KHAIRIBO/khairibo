"use client";

import { useState } from "react";
import { cv } from "@/data/cv";
import { supabase } from "@/lib/supabase";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React clears currentTarget once the handler awaits, so keep the form.
    const form = event.currentTarget;
    const formData = new FormData(form);

    if (!supabase) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    const { error } = await supabase.from("messages").insert([{
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      content: String(formData.get("message") || ""),
    }]);
    setStatus(error ? "error" : "sent");
    if (!error) form.reset();
  };

  return (
    <form className="kbo-form" onSubmit={handleSubmit}>
      <label>Your name<input name="name" required autoComplete="name" /></label>
      <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Your idea<textarea name="message" required rows={5} /></label>
      <button type="submit" className="kbo-button kbo-button-contact" disabled={status === "sending"}>
        {status === "sending" ? "Sending message" : "Send message"}
      </button>
      <p role="status">
        {status === "sent" && "Message sent. I'll reply by email."}
        {status === "error" && (
          <>The message didn&apos;t send. Email me at <a href={`mailto:${cv.email}`}>{cv.email}</a> instead.</>
        )}
      </p>
    </form>
  );
}
