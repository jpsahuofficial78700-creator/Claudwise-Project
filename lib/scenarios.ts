import { neon } from "@neondatabase/serverless";
import { estimate, validate, type Input } from "./engine";

type Query = (text: string, params?: unknown[]) => Promise<any[]>;
let query: Query = (t, p) => neon(process.env.DATABASE_URL!).query(t, p) as Promise<any[]>;
export const setQuery = (q: Query) => { query = q; };

const COLS = "name,users,traffic,storage_gb,transfer_gb,os_control,on_campus,shared_with_peers,recommendation,costs,scaling";
const marks = COLS.split(",").map((_, i) => `$${i + 1}`).join(",");
const values = (i: Input) => {
  const r = estimate(i), j = JSON.stringify;
  return [i.name.trim(), i.users, j(i.traffic), i.storageGb, i.transferGb, i.osControl, i.onCampus, !!i.sharedWithPeers, j(r.recommendation), j(r.costs), j(r.scaling)];
};
const toInput = (r: any) => ({ id: r.id, name: r.name, users: r.users, traffic: r.traffic, storageGb: Number(r.storage_gb), transferGb: Number(r.transfer_gb), osControl: r.os_control, onCampus: r.on_campus, sharedWithPeers: r.shared_with_peers, service: r.recommendation.model ?? r.recommendation.service.model, updatedAt: r.updated_at, recommendation: r.recommendation, costs: r.costs, scaling: r.scaling });
const reply = (body: unknown, status = 200) => Response.json(body, { status });
const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

async function safe(run: () => Promise<Response>) {
  try { return await run(); } catch (e) { console.error(e); return reply({ errors: ["Database error. Try again."] }, 500); }
}
export const list = () => safe(async () => reply((await query("select * from scenarios order by updated_at desc")).map(toInput)));
export const one = (id: string, method: "GET" | "DELETE") => safe(async () => {
  const rows = isId(id) ? await query(method === "GET" ? "select * from scenarios where id=$1" : "delete from scenarios where id=$1 returning *", [id]) : [];
  return rows.length ? reply(toInput(rows[0])) : reply({ errors: ["Scenario not found"] }, 404);
});
export const save = (req: Request, id?: string) => safe(async () => {
  const body = await req.json().catch(() => null);
  const errors = validate(body);
  if (errors.length) return reply({ errors }, 400);
  if (id !== undefined && !isId(id)) return reply({ errors: ["Scenario not found"] }, 404);
  const rows = id
    ? await query(`update scenarios set (${COLS},updated_at)=(${marks},now()) where id=$12 returning *`, [...values(body), id])
    : await query(`insert into scenarios (${COLS}) values (${marks}) returning *`, values(body));
  return rows.length ? reply(toInput(rows[0]), id ? 200 : 201) : reply({ errors: ["Scenario not found"] }, 404);
});
