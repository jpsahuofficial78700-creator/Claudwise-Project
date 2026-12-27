"use client";
import { useEffect, useState } from "react";
export function useScenarios() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/scenarios").then(async (r) => { const d = await r.json(); r.ok ? setRows(d) : setError(d.errors.join(". ")); }).catch(() => setError("Could not load scenarios."));
  }, []);
  return { rows, error };
}
