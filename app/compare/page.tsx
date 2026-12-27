"use client";
import { useState } from "react";
import { useScenarios } from "../../components/useScenarios";
import { planned } from "../../lib/summary";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const yes = (b: boolean) => (b ? "Yes" : "No");
const FIELDS: [string, (s: any) => string | number][] = [
  ["Users", (s) => s.users], ["Peak requests/s", (s) => Math.max(...s.traffic)], ["Storage (GB)", (s) => s.storageGb], ["Transfer (GB)", (s) => s.transferGb],
  ["OS control", (s) => yes(s.osControl)], ["On campus", (s) => yes(s.onCampus)],
  ["Service model", (s) => s.service], ["Deployment", (s) => s.recommendation.deployment.model],
  ["Recommended plan cost", (s) => inr(planned(s).total)], ["Potential saving", (s) => inr(planned(s).saving)],
  ["Peak instances", (s) => s.scaling.fixed], ["Saved by scaling", (s) => inr(s.scaling.savings)], ["SLA breach hours", (s) => s.scaling.breachHours.length],
];

export default function Compare() {
  const { rows, error } = useScenarios();
  const [ids, setIds] = useState(["", ""]);
  const picked = ids.map((id) => rows?.find((r) => r.id === id));
  const [a, b] = picked;
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <h1 className="text-xl font-semibold">Compare scenarios</h1>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!rows && !error && <p>Loading…</p>}
      {rows && rows.length < 2 && <p>Save at least two scenarios to compare them.</p>}
      <div className="grid grid-cols-2 gap-3">
        {ids.map((id, i) => <label key={i}>Scenario {i ? "B" : "A"}<select value={id} onChange={(e) => setIds(ids.map((x, j) => (j === i ? e.target.value : x)))}><option value="">Choose</option>{rows?.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>)}
      </div>
      {a && b && <div className="overflow-x-auto"><table className="w-full border border-slate-200 bg-white text-sm">
        <thead><tr className="text-left"><th className="p-2"></th><th className="p-2">{a.name}</th><th className="p-2">{b.name}</th></tr></thead>
        <tbody>{FIELDS.map(([label, get]) => <tr key={label} className={`border-t border-slate-200 ${get(a) !== get(b) ? "bg-blue-50" : ""}`}><th className="p-2 text-left font-normal text-slate-500">{label}</th><td className="p-2">{get(a)}</td><td className="p-2">{get(b)}</td></tr>)}</tbody>
      </table><p className="mt-2 text-sm text-slate-500">Blue rows are different.</p></div>}
    </main>
  );
}
