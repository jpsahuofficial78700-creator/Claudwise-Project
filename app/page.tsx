"use client";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useScenarios } from "../components/useScenarios";
import { planned } from "../lib/summary";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const panel = "rounded-lg border border-slate-200 bg-white p-4";

export default function Dashboard() {
  const { rows, error } = useScenarios();
  if (error) return <p role="alert" className="p-4 text-red-700">{error}</p>;
  if (!rows) return <p className="p-4">Loading…</p>;
  if (!rows.length) return <main className="space-y-3 p-4"><h1 className="text-xl font-semibold">Dashboard</h1><p>No scenarios yet.</p><a href="/estimate" className="text-blue-700 underline">Create your first estimate</a></main>;
  const plans = rows.map(planned);
  const sum = (k: "total" | "saving") => inr(plans.reduce((a, p) => a + p[k], 0));
  const models = ["IaaS", "PaaS", "SaaS"].map((m) => `${m} ${rows.filter((r) => r.service === m).length}`).join(", ");
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4">
      <div className="flex justify-between gap-3"><h1 className="text-xl font-semibold">Dashboard</h1><a href="/estimate" className="rounded bg-blue-600 px-3 py-2 text-white">Create new estimate</a></div>
      <dl className={`${panel} grid gap-4 sm:grid-cols-4`}>
        {[["Saved scenarios", rows.length], ["Monthly spend (recommended plans)", sum("total")], ["Potential monthly savings", sum("saving")], ["Recommended models", models]].map(([k, v]) => <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>)}
      </dl>
      <section className={panel}><h2 className="font-semibold">Recent scenarios</h2>
        {rows.slice(0, 5).map((r, i) => <p key={r.id} className="flex justify-between gap-3 border-t border-slate-100 py-2"><a className="text-blue-700" href={`/scenario/${r.id}`}>{r.name}</a><span>{plans[i].option}, {inr(plans[i].total)}</span></p>)}
      </section>
      <section className={panel}><h2 className="font-semibold">24-hour traffic: {rows[0].name} (requests/s)</h2>
        <ResponsiveContainer height={200}><LineChart data={rows[0].traffic.map((v: number, hour: number) => ({ hour, v }))}><XAxis dataKey="hour" fontSize={11} /><YAxis width={40} fontSize={11} /><Tooltip /><Line dataKey="v" name="Requests/s" stroke="#2563eb" dot={false} /></LineChart></ResponsiveContainer>
      </section>
    </main>
  );
}
