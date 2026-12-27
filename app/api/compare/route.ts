import { one } from "../../../lib/scenarios";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const res = await Promise.all([q.get("a"), q.get("b")].map((id) => one(id ?? "", "GET")));
  const bad = res.find((r) => !r.ok);
  return bad ?? Response.json(await Promise.all(res.map((r) => r.json())));
}
