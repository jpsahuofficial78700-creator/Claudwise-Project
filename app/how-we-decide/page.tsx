const SECTIONS: [string, string[]][] = [
  ["Service model (first match wins)", ["OS-level control needed: IaaS.", "Data must stay on campus: IaaS.", "50 users or fewer: SaaS.", "Otherwise: PaaS."]],
  ["Deployment model (first match wins)", ["On campus and peak is at least 3 times the average: Hybrid.", "On campus otherwise: Private.", "Shared with peer organisations: Community.", "Otherwise: Public."]],
  ["Cost (30 days, 720 hours)", ["On-demand IaaS and PaaS: serving instance-hours per day × 30 × hourly price.", "Reserved IaaS: peak instances × price × 720 × 0.6.", "SaaS: users × ₹150.", "On-premise: servers × (₹2,40,000 / 36 + ₹3,000).", "Storage ₹2/GB and transfer ₹5/GB are added to every option.", "The cheapest VM size is chosen for each IaaS plan."]],
  ["Elasticity", ["Instances = CEILING(requests per second / (capacity × 0.70)), minimum 1.", "Scale-up takes 1 hour; scale-down is immediate; the day repeats.", "PaaS adds at most one instance per hour.", "An SLA breach is an hour where serving instances are fewer than required.", "Waste is the unused share of fixed peak capacity."]],
];
export default function Page() {
  return <main className="mx-auto max-w-3xl space-y-4 p-4"><h1 className="font-semibold">How we decide</h1>
    {SECTIONS.map(([title, items]) => <section key={title} className="rounded-lg border border-slate-200 bg-white p-4"><h2 className="mb-2 font-semibold">{title}</h2><ul className="list-disc space-y-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
  </main>;
}
