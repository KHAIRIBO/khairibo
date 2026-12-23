"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppWindow, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@/lib/projects";
import ProjectForm from "./ProjectForm";

const API = "/api/saas/projects";

/** The public page renews itself after a visit, once it is over a second old. This makes that visit. */
const refreshPortfolio = () => setTimeout(() => fetch("/", { cache: "no-store" }).catch(() => {}), 1200);

export default function ProjectsPage() {
  const router = useRouter();
  const isAdding = useSearchParams().get("action") === "new";

  const [projects, setProjects] = useState<Project[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState("");

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      if (res.ok) setProjects(data);
      else setLoadError(data.error);
    } catch {
      setLoadError("Your projects couldn't be loaded. Check your internet connection.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the request
    loadProjects();
  }, [loadProjects]);

  const closeForm = () => {
    setEditing(null);
    if (isAdding) router.replace("/admin/projects");
  };

  const handleSaved = (saved: Project) => {
    setProjects((prev) =>
      editing ? (prev ?? []).map((item) => (item.id === saved.id ? saved : item)) : [saved, ...(prev ?? [])]
    );
    refreshPortfolio();
    toast.success(`${editing ? "Saved" : "Added"} "${saved.title}". Your portfolio updates in a few seconds.`);
    closeForm();
  };

  const handleDelete = async (project: Project) => {
    if (!confirm(`Delete "${project.title}" from your portfolio? This cannot be undone.`)) return;
    setDeletingId(project.id);
    try {
      const res = await fetch(`${API}?id=${encodeURIComponent(project.id)}`, { method: "DELETE" });
      if (res.ok) {
        setProjects((prev) => (prev ?? []).filter((item) => item.id !== project.id));
        refreshPortfolio();
        toast.success(`Deleted "${project.title}". Your portfolio updates in a few seconds.`);
      } else {
        toast.error((await res.json()).error);
      }
    } catch {
      toast.error("The project wasn't deleted. Check your internet connection.");
    } finally {
      setDeletingId("");
    }
  };

  if (isAdding || editing) {
    return <ProjectForm key={editing?.id ?? "new"} project={editing} onSaved={handleSaved} onCancel={closeForm} />;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Projects</h1>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            These show on your portfolio, newest first. evday and MARCHA have their own big sections and are changed in the code.
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/projects?action=new")}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#b8ff4d] hover:bg-[#a5f03a] text-[#101312] rounded-xl text-xs font-black transition-colors cursor-pointer shrink-0"
        >
          <Plus size={15} />
          <span>Add project</span>
        </button>
      </div>

      {loadError ? (
        <div role="alert" className="p-8 rounded-2xl bg-white dark:bg-[#11171D] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800/80 text-center">
          <p className="text-sm font-medium">{loadError}</p>
          <button
            onClick={() => {
              setLoadError("");
              loadProjects();
            }}
            className="mt-4 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : !projects ? (
        <div className="space-y-3" aria-label="Loading projects">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800/40 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-[#11171D] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800/80 text-center">
          <AppWindow className="w-8 h-8 mx-auto mb-3 text-slate-400" />
          <p className="text-sm font-medium">No projects yet. Add one and it shows on your portfolio.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-white dark:bg-[#11171D] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800/80"
            >
              <div className="w-full sm:w-36 aspect-[16/10] shrink-0 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                {project.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                  <img src={project.image} alt="" className="w-full h-full object-cover object-top" />
                ) : (
                  <AppWindow size={22} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-base font-extrabold tracking-tight break-words">{project.title}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{project.description}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 break-words">{project.technologies.join(", ")}</p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => setEditing(project)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label={`Edit ${project.title}`}
                >
                  <Pencil size={14} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(project)}
                  disabled={deletingId === project.id}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
                  aria-label={`Delete ${project.title}`}
                >
                  <Trash2 size={14} />
                  <span>{deletingId === project.id ? "Deleting..." : "Delete"}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
