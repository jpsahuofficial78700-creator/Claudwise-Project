"use client";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { estimate } from "../lib/engine";
import { TEMPLATES } from "../lib/templates";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const panel = "rounded-lg border border-slate-200 bg-white p-4";

export default function Estimator({ id }: { id?: string }) {
  const [name, setName] = useState("");
  const [nums, setNums] = useState({ users: "500", storageGb: "100", transferGb: "200" });
  const [traffic, setTraffic] = useState(TEMPLATES["College ERP"].map(String));
  const [flags, setFlags] = useState({ osControl: false, onCampus: false, sharedWithPeers: false });
  const [result, setResult] = useState<ReturnType<typeof estimate> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const stale = () => { setResult(null); setNote(""); };
  const [note, setNote] = useState("");
  const [payload, setPayload] = useState("");

  useEffect(() => {
    if (!id) return;
    fetch(`/api/scenarios/${id}`).then(async (res) => {
      const d = await res.json();
      if (!res.ok) return setError(d.errors.join(". "));
      setName(d.name); setTraffic(d.traffic.map(String));
      setNums({ users: String(d.users), storageGb: String(d.storageGb), transferGb: String(d.transferGb) });
      setFlags({ osControl: d.osControl, onCampus: d.onCampus, sharedWithPeers: d.sharedWithPeers });
      const body = JSON.stringify(d);
      setPayload(body);
      const r = await fetch("/api/estimate", { method: "POST", body });
      if (r.ok) setResult(await r.json());
    }).catch(() => setError("Could not load the scenario."));
  }, [id]);

  async function save() {
    setNote("Saving…");
    try {
      const res = await fetch(id ? `/api/scenarios/${id}` : "/api/scenarios", { method: id ? "PUT" : "POST", body: payload });
      const d = await res.json();
      if (!res.ok) return setNote(d.errors.join(". "));
      setNote(`Saved. Share link: ${location.origin}/scenario/${d.id}`);
    } catch { setNote("Could not save. Try again."); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const num = (v: string) => (v.trim() === "" ? null : Number(v));
    try {
      const body = JSON.stringify({ name, users: num(nums.users), storageGb: num(nums.storageGb), transferGb: num(nums.transferGb), traffic: traffic.map(num), ...flags });
      setPayload(body);
      const res = await fetch("/api/estimate", { method: "POST", body });
      const data = await res.json();
      if (res.ok) setResult(data); else { setResult(null); setError(data.errors.join(". ")); }
    } catch { setError("Could not reach the server. Try again."); }
    setBusy(false);
  }

  const s = result?.scaling;
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4">
      <h1 className="text-xl font-semibold">CloudWise estimator</h1>
      <form onSubmit={submit} onChange={stale} className={`${panel} space-y-4`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Workload name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
          {([["users", "Users"], ["storageGb", "Storage (GB)"], ["transferGb", "Data transfer out (GB/month)"]] as const).map(([k, l]) => (
            <label key={k}>{l}<input type="number" required min={k === "users" ? 1 : 0} step={k === "users" ? 1 : "any"} value={nums[k]} onChange={(e) => setNums({ ...nums, [k]: e.target.value })} /></label>
          ))}
          <label>Traffic template<select defaultValue="" onChange={(e) => setTraffic(TEMPLATES[e.target.value].map(String))}><option value="" disabled>Choose a template</option>{Object.keys(TEMPLATES).map((k) => <option key={k}>{k}</option>)}</select></label>
        </div>
        <fieldset><legend className="mb-1">Requests per second, by hour</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {traffic.map((v, h) => <label key={h} className="text-xs text-slate-500">{h}:00<input type="number" required min={0} step="any" value={v} onChange={(e) => setTraffic(traffic.map((x, i) => (i === h ? e.target.value : x)))} /></label>)}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-4">
          {([["osControl", "Need OS-level control"], ["onCampus", "Data must stay on campus"], ["sharedWithPeers", "Shared with peer organisations"]] as const).map(([k, l]) => (
            <label key={k}><input type="checkbox" checked={flags[k]} onChange={(e) => setFlags({ ...flags, [k]: e.target.checked })} />{l}</label>
          ))}
        </div>
        <button disabled={busy} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{busy ? "Calculating…" : "Calculate estimate"}</button>
        {error && <p role="alert" className="text-red-700">{error}</p>}
      </form>
      {result && s && <>
        <button onClick={save} className="rounded border border-blue-600 px-4 py-2 text-blue-700">{id ? "Save changes" : "Save scenario"}</button>
        {note && <p role="status" className="break-all">{note}</p>}
        <section className={`${panel} grid gap-4 sm:grid-cols-2`}>
          {[result.recommendation.service, result.recommendation.deployment].map((r, i) => <div key={i}><h2 className="font-semibold">{i ? `${r.model} cloud` : r.model}</h2><p className="text-slate-600">{r.why}</p></div>)}
        </section>
        <section className={`${panel} space-y-3`}>
          <h2 className="font-semibold">Monthly cost</h2>
          <div className="grid gap-2 sm:grid-cols-5">{result.costs.map((c) => <div key={c.option} className={`rounded-md border p-3 ${c.option === result.cheapest ? "border-blue-600 bg-blue-50" : "border-slate-200"}`}><div className="text-xs text-slate-500">{c.option}</div><div className="font-semibold">{inr(c.total)}</div>{c.option === result.cheapest && <div className="text-xs text-blue-700">Cheapest</div>}</div>)}</div>
          <div className="overflow-x-auto"><table className="w-full text-right text-sm whitespace-nowrap">
            <thead><tr>{["Option", "Compute", "Storage", "Transfer", "Total"].map((h) => <th key={h} className="p-2 first:text-left">{h}</th>)}</tr></thead>
            <tbody>{result.costs.map((c) => <tr key={c.option} className={`border-t border-slate-200 ${c.option === result.cheapest ? "bg-blue-50" : ""}`}>
              <td className="p-2 text-left">{c.option}{c.option === result.cheapest && " (cheapest)"}<div className="text-xs text-slate-500">{c.detail}</div></td>
              {[c.compute, c.storage, c.transfer, c.total].map((v, i) => <td key={i} className="p-2">{inr(v)}</td>)}</tr>)}</tbody>
          </table></div>
          <ResponsiveContainer height={280}><BarChart data={result.costs}><CartesianGrid vertical={false} /><XAxis dataKey="option" fontSize={11} /><YAxis width={60} fontSize={11} /><Tooltip formatter={(v) => inr(Number(v))} /><Legend />
            <Bar dataKey="compute" stackId="a" fill="#2563eb" /><Bar dataKey="storage" stackId="a" fill="#1e293b" /><Bar dataKey="transfer" stackId="a" fill="#94a3b8" /></BarChart></ResponsiveContainer>
        </section>
        <section className={`${panel} space-y-3`}>
          <h2 className="font-semibold">Elasticity ({s.vmSize} VM)</h2>
          <p>Fixed peak: {s.fixed} instances. Waste: {s.wastePct.toFixed(1)}%. Saved by scaling: {inr(s.savings)}/month.</p>
          <p className={s.breachHours.length ? "text-red-700" : ""}>SLA breach hours: {s.breachHours.map((h) => `${h}:00`).join(", ") || "none"}</p>
          <ResponsiveContainer height={280}><LineChart data={s.required.map((r, h) => ({ hour: h, Required: r, "Auto-scaled": s.serving[h], Fixed: s.fixed }))}><CartesianGrid vertical={false} /><XAxis dataKey="hour" fontSize={11} /><YAxis width={30} fontSize={11} allowDecimals={false} /><Tooltip /><Legend />
            <Line type="stepAfter" dataKey="Required" stroke="#1e293b" dot={false} /><Line type="stepAfter" dataKey="Auto-scaled" stroke="#2563eb" strokeDasharray="6 3" dot={false} /><Line dataKey="Fixed" stroke="#dc2626" dot={false} /></LineChart></ResponsiveContainer>
        </section>
      </>}
    </main>
  );
}
