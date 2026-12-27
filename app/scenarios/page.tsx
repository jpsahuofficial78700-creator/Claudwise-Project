"use client";
import { useEffect, useState } from "react";
export default function Scenarios() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState("");
  const load = () => fetch("/api/scenarios").then(async (r) => { const d = await r.json(); r.ok ? setRows(d) : setError(d.errors.join(". ")); }).catch(() => setError("Could not load scenarios."));
  useEffect(() => { load(); }, []);
  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    const r = await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
    r.ok ? load() : setError("Could not delete. Try again.");
  }
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4">
      <h1 className="text-xl font-semibold">Saved scenarios</h1>
      <a href="/estimate" className="text-blue-700 underline">New estimate</a>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!rows && !error && <p>Loading…</p>}
      {rows?.length === 0 && <p>No saved scenarios yet. Create your first estimate.</p>}
      {rows?.map((s) => <div key={s.id} className="flex justify-between gap-3 rounded border border-slate-200 bg-white p-3">
        <a href={`/scenario/${s.id}`} className="text-blue-700">{s.name} ({s.users} users, {s.service})</a>
        <button onClick={() => remove(s.id, s.name)} className="text-red-700">Delete</button>
      </div>)}
    </main>
  );
}
