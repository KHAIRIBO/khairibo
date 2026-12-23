"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ImagePlus } from "lucide-react";
import type { Project } from "@/lib/projects";

const inputStyle =
  "w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#7fb52c] dark:focus:border-[#b8ff4d]";

/** Phone photos and screenshots are often too big to send, so the browser makes them smaller first. */
async function shrinkPicture(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / picture.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  // The site shows the top of the picture in a 16:10 frame, so the rest of a long screenshot is not needed.
  canvas.height = Math.round(Math.min(picture.height * scale, canvas.width * 0.625));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, Math.round(picture.height * scale));
  picture.close();

  const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  const webp = await toBlob("image/webp");
  const blob = webp?.type === "image/webp" ? webp : await toBlob("image/jpeg");
  if (!blob) throw new Error("The browser could not convert the picture");
  return blob;
}

interface ProjectFormProps {
  project: Project | null;
  onSaved: (project: Project) => void;
  onCancel: () => void;
}

export default function ProjectForm({ project, onSaved, onCancel }: ProjectFormProps) {
  const [picture, setPicture] = useState<Blob | null>(null);
  const [preview, setPreview] = useState(project?.image ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!preview.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handlePicture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    try {
      const small = await shrinkPicture(file);
      setPicture(small);
      setPreview(URL.createObjectURL(small));
    } catch {
      setError("This picture can't be opened. Use a JPG, PNG or WebP picture.");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (picture) form.set("picture", picture, "picture");
    else if (project?.image && !preview) form.set("removePicture", "true");

    setIsSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/saas/projects${project ? `?id=${encodeURIComponent(project.id)}` : ""}`, {
        method: project ? "PATCH" : "POST",
        body: form,
      });
      const data = await res.json();
      if (res.ok) return onSaved(data);
      setError(data.error);
    } catch {
      setError("The project wasn't saved. Check your internet connection and try again.");
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <button onClick={onCancel} className="flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-inherit cursor-pointer">
        <ArrowLeft size={15} />
        <span>All projects</span>
      </button>
      <h1 className="text-3xl font-black tracking-tight mt-3 mb-6">{project ? `Edit ${project.title}` : "Add a project"}</h1>

      <form
        onSubmit={handleSubmit}
        className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8 p-5 sm:p-7 rounded-2xl bg-white dark:bg-[#11171D] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800/80"
      >
        <div>
          <span id="picture-label" className="block text-sm font-bold mb-1.5">Picture</span>
          <label className="block cursor-pointer rounded-xl focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#7fb52c]">
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePicture} className="sr-only" aria-labelledby="picture-label" aria-describedby="picture-hint" />
            <span className="flex flex-col items-center justify-center gap-2 aspect-[16/10] rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#7fb52c] dark:hover:border-[#b8ff4d] text-sm font-bold text-slate-500 dark:text-slate-300">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
                <img src={preview} alt="" className="w-full h-full object-cover object-top" />
              ) : (
                <>
                  <ImagePlus size={24} />
                  <span>Choose a picture</span>
                </>
              )}
            </span>
          </label>
          <p id="picture-hint" className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {preview ? "Click the picture to change it." : "A screenshot works best. Without one, the name is shown instead."}
          </p>
          {preview && (
            <button
              type="button"
              onClick={() => {
                setPicture(null);
                setPreview("");
              }}
              className="mt-2 text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
            >
              Remove picture
            </button>
          )}
        </div>

        <div className="space-y-5">
          <label className="block">
            <span className="block text-sm font-bold mb-1.5">Name</span>
            <input name="title" required maxLength={60} defaultValue={project?.title} className={inputStyle} />
          </label>
          <label className="block">
            <span className="block text-sm font-bold mb-1.5">Description</span>
            <textarea name="description" required maxLength={300} rows={3} defaultValue={project?.description} placeholder="What it does, in one or two sentences" className={inputStyle} />
          </label>
          <label className="block">
            <span className="block text-sm font-bold mb-1.5">Technologies <span className="font-medium text-slate-500 dark:text-slate-400">(optional)</span></span>
            <input name="technologies" defaultValue={project?.technologies.join(", ")} placeholder="React, Node.js, MongoDB" className={inputStyle} />
          </label>
          <div className="grid sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="block text-sm font-bold mb-1.5">Website link <span className="font-medium text-slate-500 dark:text-slate-400">(optional)</span></span>
              <input name="siteUrl" inputMode="url" autoCapitalize="none" defaultValue={project?.siteUrl} placeholder="https://" className={inputStyle} />
            </label>
            <label className="block">
              <span className="block text-sm font-bold mb-1.5">Code link <span className="font-medium text-slate-500 dark:text-slate-400">(optional)</span></span>
              <input name="codeUrl" inputMode="url" autoCapitalize="none" defaultValue={project?.codeUrl} placeholder="https://github.com/" className={inputStyle} />
            </label>
          </div>

          {error && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-1">
            <button type="submit" disabled={isSaving} className="px-5 py-3 bg-[#b8ff4d] hover:bg-[#a5f03a] text-[#101312] rounded-xl text-sm font-black transition-colors cursor-pointer disabled:opacity-60">
              {isSaving ? "Saving..." : project ? "Save changes" : "Add project"}
            </button>
            <button type="button" onClick={onCancel} className="px-5 py-3 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
