type Cost = { option: string; total: number };
type S = { osControl: boolean; onCampus: boolean; service: string; costs: Cost[] };
/** Monthly cost of the recommended plan, and what a cheaper option that still meets the constraints would save. */
export function planned(s: S) {
  const cost = (o: string) => s.costs.find((c) => c.option === o)!.total;
  const option = s.onCampus ? "On-premise" : s.service === "IaaS" ? "On-demand IaaS" : s.service;
  const allowed = s.onCampus ? ["On-premise"] : s.osControl ? ["On-demand IaaS", "Reserved IaaS", "On-premise"] : s.costs.map((c) => c.option);
  return { option, total: cost(option), saving: cost(option) - Math.min(...allowed.map(cost)) };
}
