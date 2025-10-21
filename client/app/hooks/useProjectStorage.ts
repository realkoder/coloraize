import { useState, useEffect } from "react";
import type {SavedProject} from "~/components/projects-sidebar";

const STORAGE_KEY = "coloring-projects";

export function useProjectStorage() {
  const [projects, setProjects] = useState<SavedProject[]>([]);

  // Load projects from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setProjects(JSON.parse(stored));
      } catch (error) {
        console.error("Failed to parse projects:", error);
      }
    }
  }, []);

  // Save projects to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const saveProject = (name: string, canvasDataUrl: string) => {
    const newProject: SavedProject = {
      id: Date.now().toString(),
      name,
      thumbnail: canvasDataUrl,
      timestamp: Date.now(),
    };

    setProjects((prev) => [newProject, ...prev]);
    return newProject.id;
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const getProject = (id: string) => {
    return projects.find((p) => p.id === id);
  };

  return {
    projects,
    saveProject,
    deleteProject,
    getProject,
  };
}
