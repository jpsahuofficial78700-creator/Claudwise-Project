import { CONFIG as C, RATES as R } from "./config";

// traffic = 24 hourly values in requests per second
export type Input = { name: string; users: number; traffic: number[]; storageGb: number; transferGb: number; osControl: boolean; onCampus: boolean; sharedWithPeers?: boolean };

export function validate(b: any): string[] {
  const e: string[] = [];
  const num = (v: any) => typeof v === "number" && Number.isFinite(v) && v >= 0;
  if (typeof b?.name !== "string" || !b.name.trim()) e.push("name is required");
  if (!Number.isInteger(b?.users) || b.users < 1) e.push("users must be a positive whole number");
  if (!Array.isArray(b?.traffic) || b.traffic.length !== 24 || !b.traffic.every(num)) e.push("traffic must be 24 non-negative numbers");
  for (const k of ["storageGb", "transferGb"]) if (!num(b?.[k])) e.push(`${k} must be 0 or more`);
  for (const k of ["osControl", "onCampus"]) if (typeof b?.[k] !== "boolean") e.push(`${k} must be true or false`);
  return e;
}

export const needed = (rps: number, cap: number) => Math.max(C.MIN_INSTANCES, Math.ceil((rps * 100) / (cap * C.TARGET_PCT)));

/** Scale-up waits one hour; scale-down is immediate; the day repeats. maxStep limits instances added per hour. */
export function simulate(traffic: number[], cap: number, maxStep = Infinity) {
  const required = traffic.map((t) => needed(t, cap));
  const serving = new Array<number>(24);
  let prev = required[23];
  for (let pass = 0; pass < 3; pass++)
    for (let h = 0; h < 24; h++) {
      const wanted = required[(h + 23) % 24];
      serving[h] = prev = Math.min(required[h], wanted, maxStep === Infinity ? Infinity : prev + maxStep);
    }
  const fixed = Math.max(...required);
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  return {
    required, serving, fixed,
    wastePct: (100 * (fixed * 24 - sum(required))) / (fixed * 24),
    breachHours: required.flatMap((r, h) => (serving[h] < r ? [h] : [])),
    servedHoursPerMonth: sum(serving) * C.DAYS,
  };
}

export function recommend(i: Input) {
  const peak = Math.max(...i.traffic), avg = i.traffic.reduce((a, b) => a + b, 0) / 24;
  const service = i.osControl ? { model: "IaaS", why: "You need OS-level control, which only IaaS gives." }
    : i.onCampus ? { model: "IaaS", why: "Data must stay on campus, so you must run your own infrastructure, not a vendor's service." }
    : i.users <= 50 ? { model: "SaaS", why: "With 50 or fewer users, a ready-made subscription avoids running anything." }
    : { model: "PaaS", why: "No OS control is needed, so the platform can manage servers for you." };
  const deployment = i.onCampus
    ? avg > 0 && peak / avg >= 3 ? { model: "Hybrid", why: "Data stays on campus and short peaks (3x average or more) burst to public cloud." }
      : { model: "Private", why: "Data must stay on campus and traffic is fairly steady." }
    : i.sharedWithPeers ? { model: "Community", why: "Several organisations with common needs share it." }
    : { model: "Public", why: "No residency or sharing constraint, so pay-as-you-go is simplest." };
  return { service, deployment };
}

export function estimate(i: Input) {
  const storage = i.storageGb * R.storageGb, transfer = i.transferGb * R.transferGb;
  const row = (option: string, compute: number, detail: string) => ({ option, compute, storage, transfer, total: compute + storage + transfer, detail });
  const vms = R.vm.map((v) => ({ v, sim: simulate(i.traffic, v.cap) }));
  const pick = (cost: (x: (typeof vms)[number]) => number) => vms.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  const od = (x: (typeof vms)[number]) => x.sim.servedHoursPerMonth * x.v.price;
  const rs = (x: (typeof vms)[number]) => x.sim.fixed * x.v.price * C.HOURS * (1 - R.reservedDiscount);
  const d = pick(od), r = pick(rs);
  const paas = simulate(i.traffic, R.paas.cap, 1);
  const servers = needed(Math.max(...i.traffic), R.onPrem.cap);
  const costs = [
    row("On-demand IaaS", od(d), `${d.v.name} VM, auto-scaled`),
    row("Reserved IaaS", rs(r), `${r.sim.fixed} x ${r.v.name} VM, all ${C.HOURS} h`),
    row("PaaS", paas.servedHoursPerMonth * R.paas.price, "auto-scaled, +1 instance per hour at most"),
    row("SaaS", i.users * R.saasPerUser, `${i.users} users`),
    row("On-premise", servers * (R.onPrem.capex / R.onPrem.months + R.onPrem.upkeep), `${servers} server(s)`),
  ];
  return {
    recommendation: recommend(i), costs,
    cheapest: costs.reduce((a, b) => (b.total < a.total ? b : a)).option,
    scaling: { vmSize: d.v.name, ...d.sim, savings: d.sim.fixed * d.v.price * C.HOURS - od(d) },
    paasScaling: paas,
  };
}
