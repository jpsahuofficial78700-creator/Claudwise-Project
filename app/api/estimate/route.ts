import { estimate, validate } from "../../../lib/engine";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ errors: ["Body must be valid JSON"] }, { status: 400 });
  const errors = validate(body);
  return errors.length ? Response.json({ errors }, { status: 400 }) : Response.json(estimate(body));
}
