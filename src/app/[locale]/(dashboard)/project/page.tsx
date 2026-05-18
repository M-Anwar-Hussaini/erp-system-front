// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState } from "react";
import Header from "./components/header";
import Card from "./components/card";
import List from "./components/List";
import { getProjects } from "./services/projectService";

const Project_page = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await getProjects("", { mock: true });
        const list = Array.isArray(res) ? res : (res?.data ?? res?.items ?? []);
        setProjects(list);
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const isSupervise = (raw) => {
    if (!raw) return false;
    return Boolean(
      raw.isSupervise ||
      raw.supervise ||
      raw.type === "supervise" ||
      raw.category === "supervise" ||
      raw.role === "supervise",
    );
  };

  const isFinished = (status) => {
    if (!status) return false;
    const s = String(status).toLowerCase();
    return [
      "finished",
      "completed",
      "done",
      "تمام شده",
      "تمام",
      "complete",
    ].some((k) => s.includes(k));
  };

  const supervises = projects.filter((p) => isSupervise(p));
  const projectsOnly = projects.filter((p) => !isSupervise(p));
  const completedProjects = projectsOnly.filter((p) => isFinished(p.status));
  const incompleteProjects = projectsOnly.filter((p) => !isFinished(p.status));

  const stats = {
    totalProjects: projectsOnly.length,
    supervises: supervises.length,
    completedProjects: completedProjects.length,
    incompleteProjects: incompleteProjects.length,
  };

  const handleCreated = (newProject) => {
    // Prepend to list for instant UI feedback
    setProjects((prev) => [newProject, ...(prev || [])]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Header onCreated={handleCreated} />
      <Card stats={stats} />
      <List projects={projects} />
    </div>
  );
};

export default Project_page;
